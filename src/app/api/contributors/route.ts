import { NextResponse } from "next/server";
import { fetchRepoContributors } from "@/backend/services/githubService";
import { userService } from "@/backend/services/userService";
import { formatBatch } from "@/lib/validation";

export interface UnifiedContributor {
  id: string;
  name: string;
  githubHandle: string;
  avatarUrl: string;
  batch: string;
  department: string;
  profileUrl: string;
  contributions: number;
}

export async function GET() {
  try {
    const [ghContributors, registeredUsers] = await Promise.all([
      fetchRepoContributors("ossccu/ossccu-website"),
      userService.getUsers(),
    ]);

    const unifiedList: UnifiedContributor[] = [];
    const seenHandles = new Set<string>();

    // 1. Process GitHub contributors and match with registered users
    for (const gh of ghContributors) {
      const cleanHandle = gh.login.toLowerCase().trim();
      seenHandles.add(cleanHandle);

      const matchedUser = registeredUsers.find(
        (u) => u.githubHandle?.toLowerCase().trim() === cleanHandle
      );

      if (matchedUser) {
        unifiedList.push({
          id: matchedUser.id,
          name: matchedUser.name,
          githubHandle: gh.login,
          avatarUrl: matchedUser.avatarUrl || gh.avatarUrl,
          batch: formatBatch(matchedUser.batch, "Community Builder"),
          department: matchedUser.department || "Computer Science and Engineering",
          profileUrl: `/${matchedUser.githubHandle || matchedUser.id}`,
          contributions: gh.contributions,
        });
      } else {
        unifiedList.push({
          id: `gh-${gh.id}`,
          name: `@${gh.login}`,
          githubHandle: gh.login,
          avatarUrl: gh.avatarUrl,
          batch: "Community Builder",
          department: "City University",
          profileUrl: `https://github.com/${gh.login}`,
          contributions: gh.contributions,
        });
      }
    }

    // 2. Add registered users with projects or executive roles who aren't in the git contributor list yet
    for (const u of registeredUsers) {
      const handle = (u.githubHandle || u.name).toLowerCase().trim();
      if (!seenHandles.has(handle) && (u.role === "admin" || (u.pinnedProjectIds && u.pinnedProjectIds.length > 0))) {
        seenHandles.add(handle);
        unifiedList.push({
          id: u.id,
          name: u.name,
          githubHandle: u.githubHandle || u.name.toLowerCase().replace(/\s+/g, "-"),
          avatarUrl: u.avatarUrl || `https://api.dicebear.com/7.x/identicon/svg?seed=${u.email}`,
          batch: formatBatch(u.batch, "City University"),
          department: u.department || "Computer Science and Engineering",
          profileUrl: `/${u.githubHandle || u.id}`,
          contributions: 5,
        });
      }
    }

    return NextResponse.json(unifiedList, { status: 200 });
  } catch (error) {
    console.error("GET /api/contributors error:", error);
    return NextResponse.json([], { status: 500 });
  }
}
