import { pgTable, text, serial, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const galleryTable = pgTable("gallery", {
  id: serial("id").primaryKey(),
  type: text("type").notNull().default("image"), // "image" | "video"
  url: text("url").notNull(),
  prompt: text("prompt").notNull(),
  provider: text("provider").notNull(),
  characterId: integer("character_id"),
  isFavorite: boolean("is_favorite").notNull().default(false),
  caption: text("caption"),
  hashtags: text("hashtags"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertGallerySchema = createInsertSchema(galleryTable).omit({ id: true, createdAt: true });
export type InsertGallery = z.infer<typeof insertGallerySchema>;
export type Gallery = typeof galleryTable.$inferSelect;
