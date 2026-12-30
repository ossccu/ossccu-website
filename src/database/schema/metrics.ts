import { pgTable, text, integer, timestamp } from "drizzle-orm/pg-core";

export const siteMetrics = pgTable("site_metrics", {
  id: text("id").primaryKey().$defaultFn(() => `metric-${Date.now().toString(36)}`),
  key: text("key").notNull().unique(),
  value: integer("value").notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});
