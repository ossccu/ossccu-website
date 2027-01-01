import { NextRequest, NextResponse } from "next/server";
import { projectService } from "@/backend/services/projectService";
import { getSessionAuth, requireAuth } from "@/backend/lib/authGuard";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const project = await projectService.getProjectById(id);
    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    if (project.status !== "approved") {
      const auth = await getSessionAuth(req);
      const isOwner =
        auth &&
        (project.userId === auth.userId ||
          (project.userEmail && project.userEmail.toLowerCase() === auth.email));
      if (!auth?.isAdmin && !isOwner) {
        return NextResponse.json({ error: "Project not found" }, { status: 404 });
      }
    }

    return NextResponse.json(project);
  } catch (error) {
    console.error("GET /api/projects/[id] error:", error);
    return NextResponse.json({ error: "Failed to fetch project" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: RouteParams) {
  try {
    const guard = await requireAuth(req);
    if (guard.response) return guard.response;

    const { id } = await params;
    const existing = await projectService.getProjectById(id);
    if (!existing) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const isOwner =
      existing.userId === guard.auth.userId ||
      (existing.userEmail && existing.userEmail.toLowerCase() === guard.auth.email);

    if (!guard.auth.isAdmin && !isOwner) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const updates = { ...body };

    // Non-admins cannot self-approve, feature, reassign ownership, or edit moderator feedback
    if (!guard.auth.isAdmin) {
      delete updates.featured;
      delete updates.moderatorFeedback;
      delete updates.userId;
      delete updates.userEmail;
      if (updates.status === "approved") {
        updates.status = "pending";
      }
    }

    const updated = await projectService.updateProject(id, updates);
    return NextResponse.json(updated);
  } catch (error) {
    console.error("PUT /api/projects/[id] error:", error);
    return NextResponse.json({ error: "Failed to update project" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: RouteParams) {
  try {
    const guard = await requireAuth(req);
    if (guard.response) return guard.response;

    const { id } = await params;
    const existing = await projectService.getProjectById(id);
    if (!existing) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const isOwner =
      existing.userId === guard.auth.userId ||
      (existing.userEmail && existing.userEmail.toLowerCase() === guard.auth.email);

    if (!guard.auth.isAdmin && !isOwner) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const deleted = await projectService.deleteProject(id);
    return NextResponse.json({ success: deleted });
  } catch (error) {
    console.error("DELETE /api/projects/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete project" }, { status: 500 });
  }
}
