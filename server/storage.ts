import { 
  users, posts, likes, comments, pollVotes,
  type User, type InsertUser,
  type Post, type InsertPost,
  type Like, type InsertLike,
  type Comment, type InsertComment,
  type PollVote, type InsertPollVote
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, and } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Posts
  createPost(post: InsertPost): Promise<Post>;
  getPost(id: number): Promise<Post | undefined>;
  getFeed(limit?: number, offset?: number): Promise<Post[]>;
  deletePost(id: number): Promise<void>;
  
  // Likes
  likePost(like: InsertLike): Promise<Like>;
  unlikePost(userId: number, postId: number): Promise<void>;
  isPostLikedByUser(userId: number, postId: number): Promise<boolean>;
  getPostLikesCount(postId: number): Promise<number>;
  
  // Comments
  addComment(comment: InsertComment): Promise<Comment>;
  getPostComments(postId: number): Promise<Array<Comment & { user: User }>>;
  getPostCommentsCount(postId: number): Promise<number>;
  
  // Poll Votes
  votePoll(vote: InsertPollVote): Promise<PollVote>;
  getUserVoteForPost(userId: number, postId: number): Promise<PollVote | undefined>;
  getVoteCountsByOption(postId: number): Promise<Record<string, number>>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  // Posts
  async createPost(insertPost: InsertPost): Promise<Post> {
    const [post] = await db
      .insert(posts)
      .values(insertPost)
      .returning();
    return post;
  }

  async getPost(id: number): Promise<Post | undefined> {
    const [post] = await db.select().from(posts).where(eq(posts.id, id));
    return post || undefined;
  }

  async getFeed(limit: number = 20, offset: number = 0): Promise<Post[]> {
    return await db
      .select()
      .from(posts)
      .orderBy(desc(posts.createdAt))
      .limit(limit)
      .offset(offset);
  }

  async deletePost(id: number): Promise<void> {
    await db.delete(posts).where(eq(posts.id, id));
  }

  // Likes
  async likePost(insertLike: InsertLike): Promise<Like> {
    const [like] = await db
      .insert(likes)
      .values(insertLike)
      .returning();
    return like;
  }

  async unlikePost(userId: number, postId: number): Promise<void> {
    await db
      .delete(likes)
      .where(and(eq(likes.userId, userId), eq(likes.postId, postId)));
  }

  async isPostLikedByUser(userId: number, postId: number): Promise<boolean> {
    const [like] = await db
      .select()
      .from(likes)
      .where(and(eq(likes.userId, userId), eq(likes.postId, postId)));
    return !!like;
  }

  async getPostLikesCount(postId: number): Promise<number> {
    const [result] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(likes)
      .where(eq(likes.postId, postId));
    return result?.count || 0;
  }

  // Comments
  async addComment(insertComment: InsertComment): Promise<Comment> {
    const [comment] = await db
      .insert(comments)
      .values(insertComment)
      .returning();
    return comment;
  }

  async getPostComments(postId: number): Promise<Array<Comment & { user: User }>> {
    const results = await db
      .select({
        comment: comments,
        user: users,
      })
      .from(comments)
      .innerJoin(users, eq(comments.userId, users.id))
      .where(eq(comments.postId, postId))
      .orderBy(desc(comments.createdAt));
    
    return results.map(r => ({ ...r.comment, user: r.user }));
  }

  async getPostCommentsCount(postId: number): Promise<number> {
    const [result] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(comments)
      .where(eq(comments.postId, postId));
    return result?.count || 0;
  }

  // Poll Votes
  async votePoll(insertVote: InsertPollVote): Promise<PollVote> {
    const [vote] = await db
      .insert(pollVotes)
      .values(insertVote)
      .returning();
    return vote;
  }

  async getUserVoteForPost(userId: number, postId: number): Promise<PollVote | undefined> {
    const [vote] = await db
      .select()
      .from(pollVotes)
      .where(and(eq(pollVotes.userId, userId), eq(pollVotes.postId, postId)));
    return vote || undefined;
  }

  async getVoteCountsByOption(postId: number): Promise<Record<string, number>> {
    const results = await db
      .select({
        optionId: pollVotes.optionId,
        count: sql<number>`count(*)::int`,
      })
      .from(pollVotes)
      .where(eq(pollVotes.postId, postId))
      .groupBy(pollVotes.optionId);
    
    const counts: Record<string, number> = {};
    for (const result of results) {
      counts[result.optionId] = result.count;
    }
    return counts;
  }
}

export const storage = new DatabaseStorage();
