import { NextRequest, NextResponse } from "next/server";
import { userService } from "@/backend/services/userService";
import {
  isValidName,
  isValidStudentId,
  isValidBatch,
  VALIDATION_ERRORS,
} from "@/lib/validation";

export async function GET() {
  try {
    const list = await userService.getUsers();
    return NextResponse.json(list, { status: 200 });
  } catch (error) {
    console.error("GET /api/users error:", error);
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, ...updates } = body;
    if (!userId) {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    if (updates.name !== undefined && updates.name !== null && String(updates.name).trim() !== "") {
      if (!isValidName(String(updates.name))) {
        return NextResponse.json(
          { error: VALIDATION_ERRORS.NAME_NO_NUMBERS, field: "name" },
          { status: 400 }
        );
      }
      updates.name = String(updates.name).trim();
    }

    if (updates.studentId !== undefined && updates.studentId !== null && String(updates.studentId).trim() !== "") {
      if (!isValidStudentId(String(updates.studentId))) {
        return NextResponse.json(
          { error: VALIDATION_ERRORS.STUDENT_ID_DIGITS, field: "studentId" },
          { status: 400 }
        );
      }
      updates.studentId = String(updates.studentId).trim();
    }

    if (updates.batch !== undefined && updates.batch !== null && String(updates.batch).trim() !== "") {
      if (!isValidBatch(String(updates.batch))) {
        return NextResponse.json(
          { error: VALIDATION_ERRORS.BATCH_RANGE, field: "batch" },
          { status: 400 }
        );
      }
      updates.batch = String(updates.batch).trim();
    }

    const updated = await userService.updateUser(userId, updates);
    return NextResponse.json({ success: true, user: updated }, { status: 200 });
  } catch (error) {
    console.error("PATCH /api/users error:", error);
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 });
  }
}
