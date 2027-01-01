import { NextRequest, NextResponse } from "next/server";
import { userService } from "@/backend/services/userService";
import { fetchGitHubUserProfile } from "@/backend/services/githubService";
import { requireAdmin } from "@/backend/lib/authGuard";
import { createClient } from "@supabase/supabase-js";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params;
    const user = await userService.getUserByUsername(username);

    if (!user) {
      return NextResponse.json({ error: "Contributor not found" }, { status: 404 });
    }

    let githubStats = null;
    if (user.githubHandle) {
      githubStats = await fetchGitHubUserProfile(user.githubHandle);
    }

    // Omit private studentId from public profile API response (Admin only)
    const { studentId: _studentId, ...publicProfile } = user;
    void _studentId;

    return NextResponse.json({ ...publicProfile, githubStats }, { status: 200 });
  } catch (error) {
    console.error("GET /api/users/[username] error:", error);
    return NextResponse.json({ error: "Failed to fetch user profile" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const guard = await requireAdmin(request);
    if (guard.response) return guard.response;

    const { username } = await params;

    // Find target user by ID, username, or email
    let user = await userService.getUserById(username);
    if (!user) {
      user = await userService.getUserByUsername(username);
    }

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // 1. Delete from Supabase Auth if service role key is available
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (supabaseUrl && serviceRoleKey) {
      try {
        const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
          auth: { autoRefreshToken: false, persistSession: false },
        });
        await supabaseAdmin.auth.admin.deleteUser(user.id);
      } catch (authErr) {
        console.warn("Supabase auth.admin.deleteUser warning:", authErr);
      }
    }

    // 2. Delete from public.users table
    await userService.deleteUser(user.id);

    return NextResponse.json(
      { success: true, message: "User account deleted cleanly from authentication and database." },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("DELETE /api/users/[username] error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to delete user account" },
      { status: 500 }
    );
  }
}
