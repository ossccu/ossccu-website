import { NextRequest, NextResponse } from "next/server";
import { userService } from "@/backend/services/userService";
import { requireAuth } from "@/backend/lib/authGuard";
import {
  isValidName,
  isValidStudentId,
  isValidBatch,
  VALIDATION_ERRORS,
} from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const guard = await requireAuth(request);
    if (guard.response) return guard.response;

    const body = await request.json();
    if (!body.id || !body.email) {
      return NextResponse.json({ error: "Missing required user fields" }, { status: 400 });
    }

    if (body.id !== guard.auth.userId && !guard.auth.isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (body.name !== undefined && body.name !== null && String(body.name).trim() !== "") {
      if (!isValidName(String(body.name))) {
        return NextResponse.json(
          { error: VALIDATION_ERRORS.NAME_NO_NUMBERS, field: "name" },
          { status: 400 }
        );
      }
    }

    if (body.student_id !== undefined && body.student_id !== null && String(body.student_id).trim() !== "") {
      if (!isValidStudentId(String(body.student_id))) {
        return NextResponse.json(
          { error: VALIDATION_ERRORS.STUDENT_ID_DIGITS, field: "studentId" },
          { status: 400 }
        );
      }
    }

    if (body.batch !== undefined && body.batch !== null && String(body.batch).trim() !== "") {
      if (!isValidBatch(String(body.batch))) {
        return NextResponse.json(
          { error: VALIDATION_ERRORS.BATCH_RANGE, field: "batch" },
          { status: 400 }
        );
      }
    }

    const cleanStudentId =
      body.student_id !== undefined && body.student_id !== null && String(body.student_id).trim() !== ""
        ? String(body.student_id).trim()
        : undefined;
    const cleanBatch =
      body.batch !== undefined && body.batch !== null && String(body.batch).trim() !== ""
        ? String(body.batch).trim()
        : undefined;
    const cleanName =
      body.name !== undefined && body.name !== null && String(body.name).trim() !== ""
        ? String(body.name).trim()
        : body.email.split("@")[0].replace(/[0-9]/g, "") || "Member";

    // Always force 'member' on sync so clients cannot self-assign admin
    const synced = await userService.syncUser({
      id: body.id,
      email: guard.auth.isAdmin ? body.email : guard.auth.email || body.email,
      name: cleanName,
      student_id: cleanStudentId,
      avatar_url: body.avatar_url,
      github_handle: body.github_handle,
      gitlab_handle: body.gitlab_handle,
      role: "member",
      department: body.department,
      batch: cleanBatch,
    });

    return NextResponse.json(synced, { status: 200 });
  } catch (error) {
    console.error("POST /api/users/sync error:", error);
    return NextResponse.json({ error: "Failed to sync user" }, { status: 500 });
  }
}
