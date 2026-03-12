import { pgTable, text, serial, integer, timestamp, jsonb, unique, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Schema for author data coming from MedHub
export const authorDataSchema = z.object({
  externalId: z.string(), // ID do médico no MedHub
  name: z.string(),
  specialty: z.string(),
  crm: z.string().nullish(), // Aceita string, null ou undefined
  avatar: z.string().nullish(), // Aceita string, null ou undefined
});

export type AuthorData = z.infer<typeof authorDataSchema>;

// Posts table - flexible content with JSONB
export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  externalUserId: text("external_user_id").notNull(), // ID do médico no MedHub
  authorData: jsonb("author_data").notNull().$type<AuthorData>(), // Dados do médico (snapshot)
  type: text("type", { enum: ["text", "image", "poll", "article"] }).notNull(),
  content: text("content").notNull(),
  contentPayload: jsonb("content_payload"), // Flexible JSON for type-specific data
  tags: text("tags").array(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertPostSchema = createInsertSchema(posts, {
  externalUserId: z.string().optional(), // Será derivado de authorData.externalId
  authorData: authorDataSchema,
  contentPayload: z.any().optional(),
  tags: z.array(z.string()).optional(),
}).omit({
  id: true,
  createdAt: true,
});
export type InsertPost = z.infer<typeof insertPostSchema>;
export type Post = typeof posts.$inferSelect;

// Likes table
export const likes = pgTable("likes", {
  id: serial("id").primaryKey(),
  externalUserId: text("external_user_id").notNull(), // ID do médico no MedHub
  authorData: jsonb("author_data").notNull().$type<AuthorData>(), // Dados do médico
  postId: integer("post_id").notNull().references(() => posts.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  uniqueUserPost: unique().on(table.externalUserId, table.postId),
  postIdIdx: index("idx_likes_post_id").on(table.postId),
}));

export const insertLikeSchema = createInsertSchema(likes, {
  authorData: authorDataSchema,
}).omit({
  id: true,
  createdAt: true,
});
export type InsertLike = z.infer<typeof insertLikeSchema>;
export type Like = typeof likes.$inferSelect;

// Comments table
export const comments = pgTable("comments", {
  id: serial("id").primaryKey(),
  externalUserId: text("external_user_id").notNull(), // ID do médico no MedHub
  authorData: jsonb("author_data").notNull().$type<AuthorData>(), // Dados do médico
  postId: integer("post_id").notNull().references(() => posts.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  postIdIdx: index("idx_comments_post_id").on(table.postId),
}));

export const insertCommentSchema = createInsertSchema(comments, {
  authorData: authorDataSchema,
}).omit({
  id: true,
  createdAt: true,
});
export type InsertComment = z.infer<typeof insertCommentSchema>;
export type Comment = typeof comments.$inferSelect;

// Poll Votes table
export const pollVotes = pgTable("poll_votes", {
  id: serial("id").primaryKey(),
  externalUserId: text("external_user_id").notNull(), // ID do médico no MedHub
  authorData: jsonb("author_data").notNull().$type<AuthorData>(), // Dados do médico
  postId: integer("post_id").notNull().references(() => posts.id, { onDelete: "cascade" }),
  optionId: text("option_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  uniqueUserPostVote: unique().on(table.externalUserId, table.postId),
  postIdIdx: index("idx_poll_votes_post_id").on(table.postId),
}));

export const insertPollVoteSchema = createInsertSchema(pollVotes, {
  authorData: authorDataSchema,
}).omit({
  id: true,
  createdAt: true,
});
export type InsertPollVote = z.infer<typeof insertPollVoteSchema>;
export type PollVote = typeof pollVotes.$inferSelect;
