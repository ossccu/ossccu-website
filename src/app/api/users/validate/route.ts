import { NextRequest, NextResponse } from "next/server";
import { userService } from "@/backend/services/userService";
import {
  isValidName,
  isValidStudentId,
  isValidBatch,
  VALIDATION_ERRORS,
} from "@/lib/validation";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const field = searchParams.get("field");
    const value = searchParams.get("value");
    const currentUserId = searchParams.get("currentUserId");

    if (!field || !value) {
      return NextResponse.json({ valid: true }, { status: 200 });
    }

    if (field === "student_id" || field === "studentId") {
      if (!isValidStudentId(value)) {
        return NextResponse.json({
          valid: false,
          field: "studentId",
          error: VALIDATION_ERRORS.STUDENT_ID_DIGITS,
        });
      }
      const existing = await userService.getUserByStudentId(value);
      if (existing && existing.id !== currentUserId) {
        return NextResponse.json({
          valid: false,
          field: "studentId",
          error: "This Student ID is already linked to an existing account.",
        });
      }
    }

    if (field === "name") {
      if (!isValidName(value)) {
        return NextResponse.json({
          valid: false,
          field: "name",
          error: VALIDATION_ERRORS.NAME_NO_NUMBERS,
        });
      }
    }

    if (field === "batch") {
      if (!isValidBatch(value)) {
        return NextResponse.json({
          valid: false,
          field: "batch",
          error: VALIDATION_ERRORS.BATCH_RANGE,
        });
      }
    }

    if (field === "email") {
      const existing = await userService.getUserByEmail(value);
      if (existing && existing.id !== currentUserId) {
        return NextResponse.json({
          valid: false,
          field: "email",
          error: "This email address is already linked to an existing account.",
        });
      }
    }

    return NextResponse.json({ valid: true });
  } catch {
    return NextResponse.json({ valid: true });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, name, studentId, batch, githubHandle, currentUserId } = body;

    // 0. Validate Name (no numbers allowed)
    if (name !== undefined && name !== null && String(name).trim() !== "") {
      if (!isValidName(String(name))) {
        return NextResponse.json(
          { valid: false, field: "name", error: VALIDATION_ERRORS.NAME_NO_NUMBERS },
          { status: 400 }
        );
      }
    }

    // 1. Validate Email Uniqueness
    if (email) {
      const existingEmail = await userService.getUserByEmail(email);
      if (existingEmail && existingEmail.id !== currentUserId) {
        return NextResponse.json(
          { valid: false, field: "email", error: "This email address is already linked to an existing account." },
          { status: 400 }
        );
      }
    }

    // 2. Validate Student ID Format & Uniqueness
    if (studentId !== undefined && studentId !== null && String(studentId).trim() !== "") {
      if (!isValidStudentId(String(studentId))) {
        return NextResponse.json(
          { valid: false, field: "studentId", error: VALIDATION_ERRORS.STUDENT_ID_DIGITS },
          { status: 400 }
        );
      }
      const existingStudentId = await userService.getUserByStudentId(String(studentId));
      if (existingStudentId && existingStudentId.id !== currentUserId) {
        return NextResponse.json(
          { valid: false, field: "studentId", error: "This Student ID is already linked to an existing account." },
          { status: 400 }
        );
      }
    }

    // 2b. Validate Batch Format & Range (1–100)
    if (batch !== undefined && batch !== null && String(batch).trim() !== "") {
      if (!isValidBatch(String(batch))) {
        return NextResponse.json(
          { valid: false, field: "batch", error: VALIDATION_ERRORS.BATCH_RANGE },
          { status: 400 }
        );
      }
    }

    // 3. Validate GitHub Username Uniqueness
    if (githubHandle) {
      const cleanHandle = githubHandle.trim().replace(/^@/, "");
      const existingGithub = await userService.getUserByGithubHandle(cleanHandle);
      if (existingGithub && existingGithub.id !== currentUserId) {
        return NextResponse.json(
          { valid: false, field: "githubHandle", error: "This GitHub Username is already linked to an existing account." },
          { status: 400 }
        );
      }

      // 4. Verify GitHub Account Existence via GitHub REST API
      try {
        const ghRes = await fetch(`https://api.github.com/users/${encodeURIComponent(cleanHandle)}`, {
          headers: {
            Accept: "application/vnd.github.v3+json",
            "User-Agent": "OSSCCU-Platform/1.0",
          },
        });

        if (ghRes.status === 404) {
          return NextResponse.json(
            { valid: false, field: "githubHandle", error: "Invalid GitHub account. Please provide a verified GitHub username." },
            { status: 400 }
          );
        }
      } catch (ghErr) {
        console.warn("GitHub API check error:", ghErr);
      }
    }

    return NextResponse.json({ valid: true }, { status: 200 });
  } catch (error) {
    console.error("POST /api/users/validate error:", error);
    return NextResponse.json({ valid: false, error: "Validation failed" }, { status: 500 });
  }
}
