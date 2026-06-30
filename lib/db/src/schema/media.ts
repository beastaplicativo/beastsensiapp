import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const mediaTable = pgTable("media", {
  id:        serial("id").primaryKey(),
  filename:  text("filename").notNull(),
  mimeType:  text("mime_type").notNull(),
  data:      text("data").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type Media = typeof mediaTable.$inferSelect;
