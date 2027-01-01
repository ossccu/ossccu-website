import { NextRequest, NextResponse } from "next/server";
import { committeeService } from "@/backend/services/committeeService";
import { requireAdmin } from "@/backend/lib/authGuard";
import { isValidName, isValidBatch, VALIDATION_ERRORS } from "@/lib/validation";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const member = await committeeService.getMemberById(id);
    if (!member) {
      return NextResponse.json({ error: "Committee member not found" }, { status: 404 });
    }
    return NextResponse.json(member, { status: 200 });
  } catch (error) {
    console.error("GET /api/committee/[id] error:", error);
    return NextResponse.json({ error: "Failed to fetch committee member" }, { status: 500 });
  }
}

async function handleUpdate(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const guard = await requireAdmin(request);
    if (guard.response) return guard.response;

    const { id } = await params;
    const body = await request.json();

    if (body.name !== undefined && !isValidName(String(body.name))) {
      return NextResponse.json({ error: VALIDATION_ERRORS.NAME_NO_NUMBERS }, { status: 400 });
    }
    if (body.group !== undefined && body.group !== "core" && body.group !== "assistant") {
      return NextResponse.json({ error: "Invalid committee group." }, { status: 400 });
    }
    if (body.batch !== undefined && !isValidBatch(String(body.batch))) {
      return NextResponse.json({ error: VALIDATION_ERRORS.BATCH_RANGE }, { status: 400 });
    }

    const updated = await committeeService.updateMember(id, {
      ...(body.name !== undefined ? { name: String(body.name) } : {}),
      ...(body.role !== undefined ? { role: String(body.role) } : {}),
      ...(body.group !== undefined ? { group: body.group } : {}),
      ...(body.batch !== undefined ? { batch: String(body.batch).trim() } : {}),
      ...(body.department !== undefined ? { department: String(body.department) } : {}),
      ...(body.focus !== undefined ? { focus: body.focus ? String(body.focus) : "" } : {}),
      ...(body.image !== undefined ? { image: body.image ? String(body.image) : "" } : {}),
      ...(body.githubUrl !== undefined ? { githubUrl: body.githubUrl ? String(body.githubUrl) : "" } : {}),
      ...(body.linkedinUrl !== undefined ? { linkedinUrl: body.linkedinUrl ? String(body.linkedinUrl) : "" } : {}),
      ...(body.sortOrder !== undefined && Number.isFinite(Number(body.sortOrder))
        ? { sortOrder: Number(body.sortOrder) }
        : {}),
    });

    if (!updated) {
      return NextResponse.json({ error: "Committee member not found" }, { status: 404 });
    }
    return NextResponse.json(updated, { status: 200 });
  } catch (error) {
    console.error("UPDATE /api/committee/[id] error:", error);
    return NextResponse.json({ error: "Failed to update committee member" }, { status: 500 });
  }
}

export const PUT = handleUpdate;
export const PATCH = handleUpdate;

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const guard = await requireAdmin(request);
    if (guard.response) return guard.response;

    const { id } = await params;
    const removed = await committeeService.deleteMember(id);
    if (!removed) {
      return NextResponse.json({ error: "Committee member not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, id }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/committee/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete committee member" }, { status: 500 });
  }
}
