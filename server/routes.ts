import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertUserSchema, 
  insertPostSchema,
  insertLikeSchema,
  insertCommentSchema,
  insertPollVoteSchema,
  type Post,
  type User
} from "@shared/schema";
import { fromError } from "zod-validation-error";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // ===== USER ENDPOINTS =====
  
  // Create a new user
  app.post("/api/users", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const user = await storage.createUser(userData);
      res.json(user);
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ error: fromError(error).toString() });
      }
      res.status(500).json({ error: "Failed to create user" });
    }
  });

  // Get user by ID
  app.get("/api/users/:id", async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: "Failed to get user" });
    }
  });

  // ===== POST ENDPOINTS =====
  
  // Create a new post
  app.post("/api/posts", async (req, res) => {
    try {
      const postData = insertPostSchema.parse(req.body);
      const post = await storage.createPost(postData);
      res.json(post);
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ error: fromError(error).toString() });
      }
      res.status(500).json({ error: "Failed to create post" });
    }
  });

  // Get feed (paginated)
  app.get("/api/feed", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;
      const userId = req.query.userId ? parseInt(req.query.userId as string) : undefined;
      
      const feedPosts = await storage.getFeed(limit, offset);
      
      // Enrich posts with like/comment counts and user data
      const enrichedPosts = await Promise.all(
        feedPosts.map(async (post) => {
          const [user, likesCount, commentsCount, isLiked, comments] = await Promise.all([
            storage.getUser(post.userId),
            storage.getPostLikesCount(post.id),
            storage.getPostCommentsCount(post.id),
            userId ? storage.isPostLikedByUser(userId, post.id) : false,
            storage.getPostComments(post.id),
          ]);
          
          // For polls, get vote counts
          let voteCountsByOption = {};
          if (post.type === 'poll') {
            voteCountsByOption = await storage.getVoteCountsByOption(post.id);
          }
          
          return {
            ...post,
            user,
            likes: likesCount,
            commentsCount,
            isLiked,
            comments,
            voteCountsByOption: Object.keys(voteCountsByOption).length > 0 ? voteCountsByOption : undefined,
          };
        })
      );
      
      res.json(enrichedPosts);
    } catch (error) {
      console.error("Feed error:", error);
      res.status(500).json({ error: "Failed to get feed" });
    }
  });

  // Get single post by ID
  app.get("/api/posts/:id", async (req, res) => {
    try {
      const postId = parseInt(req.params.id);
      const userId = req.query.userId ? parseInt(req.query.userId as string) : undefined;
      
      const post = await storage.getPost(postId);
      if (!post) {
        return res.status(404).json({ error: "Post not found" });
      }
      
      // Enrich with metadata
      const [user, likesCount, commentsCount, isLiked, comments] = await Promise.all([
        storage.getUser(post.userId),
        storage.getPostLikesCount(post.id),
        storage.getPostCommentsCount(post.id),
        userId ? storage.isPostLikedByUser(userId, post.id) : false,
        storage.getPostComments(post.id),
      ]);
      
      let voteCountsByOption = {};
      if (post.type === 'poll') {
        voteCountsByOption = await storage.getVoteCountsByOption(post.id);
      }
      
      res.json({
        ...post,
        user,
        likes: likesCount,
        commentsCount,
        isLiked,
        comments,
        voteCountsByOption: Object.keys(voteCountsByOption).length > 0 ? voteCountsByOption : undefined,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to get post" });
    }
  });

  // Delete a post
  app.delete("/api/posts/:id", async (req, res) => {
    try {
      const postId = parseInt(req.params.id);
      await storage.deletePost(postId);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete post" });
    }
  });

  // ===== LIKE ENDPOINTS =====
  
  // Like a post
  app.post("/api/posts/:id/like", async (req, res) => {
    try {
      const postId = parseInt(req.params.id);
      const { userId } = req.body;
      
      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }
      
      const like = await storage.likePost({ userId, postId });
      const likesCount = await storage.getPostLikesCount(postId);
      res.json({ like, likesCount });
    } catch (error: any) {
      // Handle duplicate like (unique constraint violation)
      if (error.code === '23505') {
        return res.status(409).json({ error: "Already liked" });
      }
      res.status(500).json({ error: "Failed to like post" });
    }
  });

  // Unlike a post
  app.delete("/api/posts/:id/like", async (req, res) => {
    try {
      const postId = parseInt(req.params.id);
      const userId = req.query.userId ? parseInt(req.query.userId as string) : undefined;
      
      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }
      
      await storage.unlikePost(userId, postId);
      const likesCount = await storage.getPostLikesCount(postId);
      res.json({ success: true, likesCount });
    } catch (error) {
      res.status(500).json({ error: "Failed to unlike post" });
    }
  });

  // ===== COMMENT ENDPOINTS =====
  
  // Add a comment to a post
  app.post("/api/posts/:id/comments", async (req, res) => {
    try {
      const postId = parseInt(req.params.id);
      const commentData = insertCommentSchema.parse({ ...req.body, postId });
      
      const comment = await storage.addComment(commentData);
      const user = await storage.getUser(comment.userId);
      
      res.json({ ...comment, user });
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ error: fromError(error).toString() });
      }
      res.status(500).json({ error: "Failed to add comment" });
    }
  });

  // Get comments for a post
  app.get("/api/posts/:id/comments", async (req, res) => {
    try {
      const postId = parseInt(req.params.id);
      const comments = await storage.getPostComments(postId);
      res.json(comments);
    } catch (error) {
      res.status(500).json({ error: "Failed to get comments" });
    }
  });

  // ===== POLL VOTE ENDPOINTS =====
  
  // Vote on a poll
  app.post("/api/posts/:id/vote", async (req, res) => {
    try {
      const postId = parseInt(req.params.id);
      const { userId, optionId } = req.body;
      
      if (!userId || !optionId) {
        return res.status(400).json({ error: "userId and optionId are required" });
      }
      
      const vote = await storage.votePoll({ userId, postId, optionId });
      const voteCountsByOption = await storage.getVoteCountsByOption(postId);
      
      res.json({ vote, voteCountsByOption });
    } catch (error: any) {
      // Handle duplicate vote (unique constraint violation)
      if (error.code === '23505') {
        return res.status(409).json({ error: "Already voted" });
      }
      res.status(500).json({ error: "Failed to vote" });
    }
  });

  // Get vote results for a poll
  app.get("/api/posts/:id/votes", async (req, res) => {
    try {
      const postId = parseInt(req.params.id);
      const voteCountsByOption = await storage.getVoteCountsByOption(postId);
      res.json(voteCountsByOption);
    } catch (error) {
      res.status(500).json({ error: "Failed to get vote results" });
    }
  });

  return httpServer;
}
