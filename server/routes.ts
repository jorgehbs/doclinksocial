import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertPostSchema,
  insertCommentSchema,
  authorDataSchema,
  type AuthorData
} from "@shared/schema";
import { fromError } from "zod-validation-error";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // ===== POST ENDPOINTS =====
  
  // Create a new post
  app.post("/api/posts", async (req, res) => {
    try {
      const postData = insertPostSchema.parse(req.body);
      
      // Ensure externalUserId matches authorData.externalId
      if (postData.externalUserId !== postData.authorData.externalId) {
        return res.status(400).json({ 
          error: "externalUserId must match authorData.externalId" 
        });
      }
      
      const post = await storage.createPost(postData);
      res.json(post);
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ error: fromError(error).toString() });
      }
      console.error("Create post error:", error);
      res.status(500).json({ error: "Failed to create post" });
    }
  });

  // Get feed (paginated)
  app.get("/api/feed", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;
      const externalUserId = req.query.externalUserId as string | undefined;
      
      const feedPosts = await storage.getFeed(limit, offset);
      
      // Enrich posts with like/comment counts
      const enrichedPosts = await Promise.all(
        feedPosts.map(async (post) => {
          const [likesCount, commentsCount, isLiked, postComments] = await Promise.all([
            storage.getPostLikesCount(post.id),
            storage.getPostCommentsCount(post.id),
            externalUserId ? storage.isPostLikedByUser(externalUserId, post.id) : false,
            storage.getPostComments(post.id),
          ]);
          
          // For polls, get vote counts
          let voteCountsByOption = {};
          let userVote = undefined;
          if (post.type === 'poll') {
            voteCountsByOption = await storage.getVoteCountsByOption(post.id);
            if (externalUserId) {
              const vote = await storage.getUserVoteForPost(externalUserId, post.id);
              userVote = vote?.optionId;
            }
          }
          
          return {
            ...post,
            likes: likesCount,
            commentsCount,
            isLiked,
            comments: postComments,
            voteCountsByOption: Object.keys(voteCountsByOption).length > 0 ? voteCountsByOption : undefined,
            userVote,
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
      const externalUserId = req.query.externalUserId as string | undefined;
      
      const post = await storage.getPost(postId);
      if (!post) {
        return res.status(404).json({ error: "Post not found" });
      }
      
      // Enrich with metadata
      const [likesCount, commentsCount, isLiked, postComments] = await Promise.all([
        storage.getPostLikesCount(post.id),
        storage.getPostCommentsCount(post.id),
        externalUserId ? storage.isPostLikedByUser(externalUserId, post.id) : false,
        storage.getPostComments(post.id),
      ]);
      
      let voteCountsByOption = {};
      let userVote = undefined;
      if (post.type === 'poll') {
        voteCountsByOption = await storage.getVoteCountsByOption(post.id);
        if (externalUserId) {
          const vote = await storage.getUserVoteForPost(externalUserId, post.id);
          userVote = vote?.optionId;
        }
      }
      
      res.json({
        ...post,
        likes: likesCount,
        commentsCount,
        isLiked,
        comments: postComments,
        voteCountsByOption: Object.keys(voteCountsByOption).length > 0 ? voteCountsByOption : undefined,
        userVote,
      });
    } catch (error) {
      console.error("Get post error:", error);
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
      const { authorData } = req.body;
      
      // Validate authorData
      const validatedAuthor = authorDataSchema.parse(authorData);
      
      const like = await storage.likePost({ 
        externalUserId: validatedAuthor.externalId,
        authorData: validatedAuthor,
        postId 
      });
      const likesCount = await storage.getPostLikesCount(postId);
      res.json({ like, likesCount });
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ error: fromError(error).toString() });
      }
      // Handle duplicate like (unique constraint violation)
      if (error.code === '23505') {
        return res.status(409).json({ error: "Already liked" });
      }
      console.error("Like error:", error);
      res.status(500).json({ error: "Failed to like post" });
    }
  });

  // Unlike a post
  app.delete("/api/posts/:id/like", async (req, res) => {
    try {
      const postId = parseInt(req.params.id);
      const externalUserId = req.query.externalUserId as string | undefined;
      
      if (!externalUserId) {
        return res.status(400).json({ error: "externalUserId is required" });
      }
      
      await storage.unlikePost(externalUserId, postId);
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
      const { authorData, content } = req.body;
      
      // Validate authorData
      const validatedAuthor = authorDataSchema.parse(authorData);
      
      // Validate content
      if (!content || typeof content !== 'string' || content.trim().length === 0) {
        return res.status(400).json({ error: "content is required and must be a non-empty string" });
      }
      
      const commentData = {
        externalUserId: validatedAuthor.externalId,
        authorData: validatedAuthor,
        postId,
        content: content.trim(),
      };
      
      const comment = await storage.addComment(commentData);
      res.json(comment);
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ error: fromError(error).toString() });
      }
      console.error("Comment error:", error);
      res.status(500).json({ error: "Failed to add comment" });
    }
  });

  // Get comments for a post
  app.get("/api/posts/:id/comments", async (req, res) => {
    try {
      const postId = parseInt(req.params.id);
      const postComments = await storage.getPostComments(postId);
      res.json(postComments);
    } catch (error) {
      res.status(500).json({ error: "Failed to get comments" });
    }
  });

  // ===== POLL VOTE ENDPOINTS =====
  
  // Vote on a poll
  app.post("/api/posts/:id/vote", async (req, res) => {
    try {
      const postId = parseInt(req.params.id);
      const { authorData, optionId } = req.body;
      
      if (!optionId || typeof optionId !== 'string') {
        return res.status(400).json({ error: "optionId is required and must be a string" });
      }
      
      // Validate authorData
      const validatedAuthor = authorDataSchema.parse(authorData);
      
      // Verify the post exists and is a poll
      const post = await storage.getPost(postId);
      if (!post) {
        return res.status(404).json({ error: "Post not found" });
      }
      if (post.type !== 'poll') {
        return res.status(400).json({ error: "This post is not a poll" });
      }
      
      const vote = await storage.votePoll({ 
        externalUserId: validatedAuthor.externalId,
        authorData: validatedAuthor,
        postId, 
        optionId 
      });
      const voteCountsByOption = await storage.getVoteCountsByOption(postId);
      
      res.json({ vote, voteCountsByOption });
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ error: fromError(error).toString() });
      }
      // Handle duplicate vote (unique constraint violation)
      if (error.code === '23505') {
        return res.status(409).json({ error: "Already voted" });
      }
      console.error("Vote error:", error);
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
