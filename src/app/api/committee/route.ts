import { NextRequest, NextResponse } from "next/server";
import { committeeService } from "@/backend/services/committeeService";
import { requireAdmin } from "@/backend/lib/authGuard";
import { isValidName, isValidBatch, VALIDATION_ERRORS } from "@/lib/validation";

export async function GET() {
  try {
    const list = await committeeService.getMembers();
    return NextResponse.json(list, { status: 200 });
  } catch (error) {
    console.error("GET /api/committee error:", error);
    return NextResponse.json({ error: "Failed to fetch committee members" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const guard = await requireAdmin(request);
    if (guard.response) return guard.response;

    const body = await request.json();
    const { name, role, group, batch, department, focus, image, githubUrl, linkedinUrl, sortOrder } = body;

    if (!name || !isValidName(String(name))) {
      return NextResponse.json({ error: VALIDATION_ERRORS.NAME_NO_NUMBERS }, { status: 400 });
    }
    if (!role || !String(role).trim()) {
      return NextResponse.json({ error: "Committee role is required." }, { status: 400 });
    }
    if (group !== "core" && group !== "assistant") {
      return NextResponse.json({ error: "Invalid committee group." }, { status: 400 });
    }
    if (!batch || !isValidBatch(String(batch))) {
      return NextResponse.json({ error: VALIDATION_ERRORS.BATCH_RANGE }, { status: 400 });
    }
    if (!department || !String(department).trim()) {
      return NextResponse.json({ error: "Department is required." }, { status: 400 });
    }

    const created = await committeeService.createMember({
      name: String(name),
      role: String(role),
      group,
      batch: String(batch).trim(),
      department: String(department),
      focus: focus ? String(focus) : undefined,
      image: image ? String(image) : undefined,
      githubUrl: githubUrl ? String(githubUrl) : undefined,
      linkedinUrl: linkedinUrl ? String(linkedinUrl) : undefined,
      sortOrder: Number.isFinite(Number(sortOrder)) ? Number(sortOrder) : 0,
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("POST /api/committee error:", error);
    return NextResponse.json({ error: "Failed to create committee member" }, { status: 500 });
  }
}
