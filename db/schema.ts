import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const customPrompts = sqliteTable("custom_prompts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  category: text("category").notNull(),
  purpose: text("purpose").notNull(),
  description: text("description").notNull(),
  prompt: text("prompt").notNull(),
  tags: text("tags").notNull(),
  createdAt: text("created_at").notNull(),
});
