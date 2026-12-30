import { db, isDbConnected } from "@/database";
import { siteMetrics } from "@/database/schema";
import { eq, sql } from "drizzle-orm";

const memoryMetrics: Record<string, number> = {
  total_visitors: 1200,
};

export const metricsService = {
  async getMetric(key: string, defaultValue = 1200): Promise<number> {
    if (isDbConnected && db) {
      try {
        const [row] = await db
          .select()
          .from(siteMetrics)
          .where(eq(siteMetrics.key, key))
          .limit(1);

        if (row) {
          memoryMetrics[key] = row.value;
          return row.value;
        }

        // Initialize if not present
        await db
          .insert(siteMetrics)
          .values({ key, value: defaultValue })
          .onConflictDoNothing();

        return defaultValue;
      } catch (err) {
        console.warn(`Drizzle getMetric for ${key} failed, using fallback:`, err);
      }
    }

    return memoryMetrics[key] ?? defaultValue;
  },

  async incrementMetric(key: string, defaultValue = 1200): Promise<number> {
    if (isDbConnected && db) {
      try {
        const [updated] = await db
          .insert(siteMetrics)
          .values({ key, value: defaultValue + 1 })
          .onConflictDoUpdate({
            target: siteMetrics.key,
            set: {
              value: sql`${siteMetrics.value} + 1`,
              updatedAt: new Date(),
            },
          })
          .returning();

        if (updated) {
          memoryMetrics[key] = updated.value;
          return updated.value;
        }
      } catch (err) {
        console.warn(`Drizzle incrementMetric for ${key} failed, using fallback:`, err);
      }
    }

    const current = memoryMetrics[key] ?? defaultValue;
    const next = current + 1;
    memoryMetrics[key] = next;
    return next;
  },
};
