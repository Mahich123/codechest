import { integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const snippets = pgTable("snippets", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  language: text("language").notNull().default("plaintext"),
  content: text("content").notNull(),
  views: integer("views").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
});

export type Snippet = typeof snippets.$inferSelect;
export type NewSnippet = typeof snippets.$inferInsert;
