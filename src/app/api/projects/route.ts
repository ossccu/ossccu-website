import { NextRequest, NextResponse } from "next/server";
import { projectService } from "@/backend/services/projectService";
import { validateProjectInput } from "@/backend/lib/validations";
import { getSessionAuth } from "@/backend/lib/authGuard";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const showAll = searchParams.get("all") === "true";
    const userId = searchParams.get("userId");
    const auth = await getSessionAuth(request);

    if (userId) {
      const userProjects = await projectService.getUserProjects(userId);
      const canSeePrivate = auth && (auth.isAdmin || auth.userId === userId);
      return NextResponse.json(
        canSeePrivate ? userProjects : userProjects.filter((p) => p.status === "approved")
      );
    }

    if (showAll) {
      const all = await projectService.getProjects();
      if (auth?.isAdmin) {
        return NextResponse.json(all);
      }
      if (auth) {
        return NextResponse.json(
          all.filter(
            (p) =>
              p.status === "approved" ||
              p.userId === auth.userId ||
              (p.userEmail && p.userEmail.toLowerCase() === auth.email)
          )
        );
      }
      return NextResponse.json(all.filter((p) => p.status === "approved"));
    }

    const approved = await projectService.getApprovedProjects();
    return NextResponse.json(approved);
  } catch (error) {
    console.error("GET /api/projects error:", error);
    return NextResponse.json({ error: "Failed to fetch projects" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await getSessionAuth(request);
    const body = await request.json();
    const validation = validateProjectInput(body);

    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    // Non-admins can only create 'pending', non-featured submissions bound to their own account
    const sanitized = auth?.isAdmin
      ? body
      : {
          ...body,
          status: "pending",
          featured: false,
          moderatorFeedback: undefined,
          ...(auth ? { userId: auth.userId, userEmail: auth.email } : {}),
        };

    const created = await projectService.createProject(sanitized);
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("POST /api/projects error:", error);
    return NextResponse.json({ error: "Failed to create project" }, { status: 500 });
  }
}
