import { 
  posts, likes, comments, pollVotes,
  type Post, type InsertPost,
  type Like, type InsertLike,
  type Comment, type InsertComment,
  type PollVote, type InsertPollVote
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, and, inArray } from "drizzle-orm";

export interface IStorage {
  // Posts
  createPost(post: InsertPost): Promise<Post>;
  getPost(id: number): Promise<Post | undefined>;
  getFeed(limit?: number, offset?: number): Promise<Post[]>;
  deletePost(id: number): Promise<void>;
  
  // Likes
  likePost(like: InsertLike): Promise<Like>;
  unlikePost(externalUserId: string, postId: number): Promise<void>;
  isPostLikedByUser(externalUserId: string, postId: number): Promise<boolean>;
  getPostLikesCount(postId: number): Promise<number>;
  getPostLikes(postId: number): Promise<Like[]>;
  
  // Comments
  addComment(comment: InsertComment): Promise<Comment>;
  getPostComments(postId: number): Promise<Comment[]>;
  getPostCommentsCount(postId: number): Promise<number>;
  
  // Poll Votes
  votePoll(vote: InsertPollVote): Promise<PollVote>;
  getUserVoteForPost(externalUserId: string, postId: number): Promise<PollVote | undefined>;
  getVoteCountsByOption(postId: number): Promise<Record<string, number>>;

  // Optimized feed
  getEnrichedFeed(externalUserId: string | null, limit?: number, offset?: number): Promise<any[]>;
  getVoteCountsForPosts(postIds: number[]): Promise<Record<number, Record<string, number>>>;
}

export class DatabaseStorage implements IStorage {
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

  async unlikePost(externalUserId: string, postId: number): Promise<void> {
    await db
      .delete(likes)
      .where(and(eq(likes.externalUserId, externalUserId), eq(likes.postId, postId)));
  }

  async isPostLikedByUser(externalUserId: string, postId: number): Promise<boolean> {
    const [like] = await db
      .select()
      .from(likes)
      .where(and(eq(likes.externalUserId, externalUserId), eq(likes.postId, postId)));
    return !!like;
  }

  async getPostLikesCount(postId: number): Promise<number> {
    const [result] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(likes)
      .where(eq(likes.postId, postId));
    return result?.count || 0;
  }

  async getPostLikes(postId: number): Promise<Like[]> {
    return await db
      .select()
      .from(likes)
      .where(eq(likes.postId, postId))
      .orderBy(desc(likes.createdAt));
  }

  // Comments
  async addComment(insertComment: InsertComment): Promise<Comment> {
    const [comment] = await db
      .insert(comments)
      .values(insertComment)
      .returning();
    return comment;
  }

  async getPostComments(postId: number): Promise<Comment[]> {
    return await db
      .select()
      .from(comments)
      .where(eq(comments.postId, postId))
      .orderBy(desc(comments.createdAt));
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

  async getUserVoteForPost(externalUserId: string, postId: number): Promise<PollVote | undefined> {
    const [vote] = await db
      .select()
      .from(pollVotes)
      .where(and(eq(pollVotes.externalUserId, externalUserId), eq(pollVotes.postId, postId)));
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
  // Optimized feed: single query with subqueries for all metadata
  async getEnrichedFeed(externalUserId: string | null, limit: number = 20, offset: number = 0): Promise<any[]> {
    const result = await db.select({
      id: posts.id,
      externalUserId: posts.externalUserId,
      authorData: posts.authorData,
      type: posts.type,
      content: posts.content,
      contentPayload: posts.contentPayload,
      tags: posts.tags,
      createdAt: posts.createdAt,
      likesCount: sql<number>`(SELECT count(*)::int FROM likes WHERE likes.post_id = ${posts.id})`,
      commentsCount: sql<number>`(SELECT count(*)::int FROM comments WHERE comments.post_id = ${posts.id})`,
      isLiked: externalUserId
        ? sql<boolean>`EXISTS(SELECT 1 FROM likes WHERE likes.post_id = ${posts.id} AND likes.external_user_id = ${externalUserId})`
        : sql<boolean>`false`,
      userVote: externalUserId
        ? sql<string | null>`(SELECT option_id FROM poll_votes WHERE poll_votes.post_id = ${posts.id} AND poll_votes.external_user_id = ${externalUserId})`
        : sql<string | null>`null`,
    })
    .from(posts)
    .orderBy(desc(posts.createdAt))
    .limit(limit)
    .offset(offset);

    return result;
  }

  // Batch fetch vote counts for multiple poll posts in a single query
  async getVoteCountsForPosts(postIds: number[]): Promise<Record<number, Record<string, number>>> {
    if (postIds.length === 0) return {};

    const results = await db
      .select({
        postId: pollVotes.postId,
        optionId: pollVotes.optionId,
        count: sql<number>`count(*)::int`,
      })
      .from(pollVotes)
      .where(inArray(pollVotes.postId, postIds))
      .groupBy(pollVotes.postId, pollVotes.optionId);

    const counts: Record<number, Record<string, number>> = {};
    for (const row of results) {
      if (!counts[row.postId]) counts[row.postId] = {};
      counts[row.postId][row.optionId] = row.count;
    }
    return counts;
  }
}

export const storage = new DatabaseStorage();
