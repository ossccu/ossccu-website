import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { userService, UserProfile } from "@/backend/services/userService";

export interface AuthenticatedContext {
  userId: string;
  email: string;
  isAdmin: boolean;
  dbUser: UserProfile | null;
}

function getSupabaseServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export async function getSessionAuth(req: NextRequest): Promise<AuthenticatedContext | null> {
  const authHeader = req.headers.get("authorization") || req.headers.get("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }

  const token = authHeader.slice("Bearer ".length).trim();
  if (!token) return null;

  const supabase = getSupabaseServerClient();
  if (!supabase) return null;

  try {
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data?.user) {
      return null;
    }

    const userId = data.user.id;
    const email = (data.user.email || "").toLowerCase().trim();
    const dbUser = await userService.getUserById(userId);
    const isAdmin = dbUser?.role === "admin";

    return { userId, email, isAdmin, dbUser };
  } catch {
    return null;
  }
}

export async function requireAuth(
  req: NextRequest
): Promise<{ auth: AuthenticatedContext; response?: never } | { auth?: never; response: NextResponse }> {
  const auth = await getSessionAuth(req);
  if (!auth) {
    return {
      response: NextResponse.json(
        { error: "Authentication required. Please sign in and try again." },
        { status: 401 }
      ),
    };
  }
  return { auth };
}

export async function requireAdmin(
  req: NextRequest
): Promise<{ auth: AuthenticatedContext; response?: never } | { auth?: never; response: NextResponse }> {
  const result = await requireAuth(req);
  if (result.response) return result;

  if (!result.auth.isAdmin) {
    return {
      response: NextResponse.json(
        { error: "Forbidden: administrator privileges required." },
        { status: 403 }
      ),
    };
  }
  return result;
}
