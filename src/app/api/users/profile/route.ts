import { NextRequest, NextResponse } from "next/server";
import { userService } from "@/backend/services/userService";
import {
  isValidName,
  isValidStudentId,
  isValidBatch,
  VALIDATION_ERRORS,
} from "@/lib/validation";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, name, studentId, batch, department, deletionRequested, deletionReason, ...rest } = body;

    if (!id) {
      return NextResponse.json({ error: "Missing user ID" }, { status: 400 });
    }

    // Check if user exists
    const existing = await userService.getUserById(id);
    if (!existing) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Validate name (no numbers allowed)
    if (name !== undefined && name !== null && String(name).trim() !== "") {
      if (!isValidName(String(name))) {
        return NextResponse.json(
          { error: VALIDATION_ERRORS.NAME_NO_NUMBERS, field: "name" },
          { status: 400 }
        );
      }
    }

    // Validate studentId format & uniqueness
    if (studentId !== undefined && studentId !== null && String(studentId).trim() !== "") {
      const cleanStudentId = String(studentId).trim();
      if (!isValidStudentId(cleanStudentId)) {
        return NextResponse.json(
          { error: VALIDATION_ERRORS.STUDENT_ID_DIGITS, field: "studentId" },
          { status: 400 }
        );
      }
      if (cleanStudentId !== existing.studentId) {
        const duplicateStudent = await userService.getUserByStudentId(cleanStudentId);
        if (duplicateStudent && duplicateStudent.id !== id) {
          return NextResponse.json(
            { error: "This Student ID is already linked to another account.", field: "studentId" },
            { status: 400 }
          );
        }
      }
    }

    // Validate batch format & range (1–100)
    if (batch !== undefined && batch !== null && String(batch).trim() !== "") {
      if (!isValidBatch(String(batch))) {
        return NextResponse.json(
          { error: VALIDATION_ERRORS.BATCH_RANGE, field: "batch" },
          { status: 400 }
        );
      }
    }

    const payload: any = { ...rest };
    if (name !== undefined && String(name).trim() !== "") payload.name = String(name).trim();
    if (studentId !== undefined && String(studentId).trim() !== "") payload.studentId = String(studentId).trim();
    if (batch !== undefined && String(batch).trim() !== "") payload.batch = String(batch).trim();
    if (department) payload.department = department;
    if (deletionRequested !== undefined) payload.deletionRequested = Boolean(deletionRequested);
    if (deletionReason !== undefined) payload.deletionReason = deletionReason;

    const updated = await userService.updateUser(id, payload);
    return NextResponse.json({ success: true, user: updated }, { status: 200 });
  } catch (error: any) {
    console.error("POST /api/users/profile error:", error);
    return NextResponse.json({ error: error.message || "Failed to update profile" }, { status: 500 });
  }
}
