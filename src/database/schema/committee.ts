import { pgTable, text, integer, timestamp } from "drizzle-orm/pg-core";

export const committeeMembers = pgTable("committee_members", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  group: text("group").notNull(), // 'core' | 'assistant'
  batch: text("batch").notNull(),
  department: text("department").notNull(),
  focus: text("focus"),
  image: text("image"),
  githubUrl: text("github_url"),
  linkedinUrl: text("linkedin_url"),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

export type DbCommitteeMember = typeof committeeMembers.$inferSelect;
export type DbNewCommitteeMember = typeof committeeMembers.$inferInsert;
