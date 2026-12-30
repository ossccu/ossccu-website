import { NextRequest, NextResponse } from "next/server";
import { metricsService } from "@/backend/services/metricsService";

const VISITOR_COOKIE_NAME = "ossccu_visitor_session";
const THIRTY_MINUTES_SECONDS = 1800; // 30-minute deduplication window

export async function GET() {
  try {
    const totalVisitors = await metricsService.getMetric("total_visitors", 1200);
    return NextResponse.json({ totalVisitors }, { status: 200 });
  } catch (error) {
    console.error("GET /api/analytics/visit error:", error);
    return NextResponse.json({ totalVisitors: 1200 }, { status: 200 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const existingCookie = req.cookies.get(VISITOR_COOKIE_NAME);

    // If cookie is present, do not increment (already visited in this 1-hour window)
    if (existingCookie) {
      const totalVisitors = await metricsService.getMetric("total_visitors", 1200);
      return NextResponse.json({ totalVisitors, incremented: false }, { status: 200 });
    }

    // Cookie missing: increment total_visitors
    const newCount = await metricsService.incrementMetric("total_visitors", 1200);

    const response = NextResponse.json(
      { totalVisitors: newCount, incremented: true },
      { status: 200 }
    );

    // Set 30-minute rate limiting cookie
    response.cookies.set({
      name: VISITOR_COOKIE_NAME,
      value: "active",
      maxAge: THIRTY_MINUTES_SECONDS,
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("POST /api/analytics/visit error:", error);
    return NextResponse.json({ totalVisitors: 1200, incremented: false }, { status: 200 });
  }
}
