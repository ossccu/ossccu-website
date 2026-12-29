"use client";

import { useEffect, useState } from "react";

export function useVisitorCount() {
  const [totalVisitors, setTotalVisitors] = useState<number>(1200);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let mounted = true;

    async function recordVisit() {
      try {
        const res = await fetch("/api/analytics/visit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        });

        if (res.ok) {
          const data = await res.json();
          if (mounted && typeof data.totalVisitors === "number") {
            setTotalVisitors(data.totalVisitors);
          }
        }
      } catch (err) {
        console.debug("Failed to record visitor count:", err);
      } finally {
        if (mounted) setIsLoading(false);
      }
    }

    recordVisit();

    return () => {
      mounted = false;
    };
  }, []);

  return { totalVisitors, isLoading };
}
