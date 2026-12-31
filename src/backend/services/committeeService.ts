import { db, isDbConnected } from "@/database";
import { committeeMembers } from "@/database/schema";
import { asc, eq } from "drizzle-orm";
import { CommitteeGroup, CommitteeMember, CommitteeMemberInput } from "@/frontend/types/committee";

export const DEFAULT_COMMITTEE_MEMBERS: CommitteeMember[] = [
  // Core Leadership (Convenor Committee)
  {
    id: "core-1",
    name: "Md Shoriful Islam Ashiq",
    role: "Convenor",
    group: "core",
    batch: "60",
    department: "Computer Science and Engineering",
    focus: "MERN, Systems & Community Strategy",
    image: "https://avatars.githubusercontent.com/u/22385106?v=4",
    githubUrl: "https://github.com/mdsiaofficial",
    linkedinUrl: "https://linkedin.com/in/mdsiaofficial",
    sortOrder: 1,
  },
  {
    id: "core-2",
    name: "Md. Anisur Rahman Anik",
    role: "Joint Convenor",
    group: "core",
    batch: "61",
    department: "Computer Science and Engineering",
    focus: "Operations, Sprints & Mentorship",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
    sortOrder: 2,
  },
  {
    id: "core-3",
    name: "MD. Tahsin Ferdous",
    role: "Member Secretary",
    group: "core",
    batch: "61",
    department: "Computer Science and Engineering",
    focus: "Documentation, Governance & Workflows",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
    sortOrder: 3,
  },
  {
    id: "core-4",
    name: "Foysal Ahammed Sami",
    role: "Joint Member Secretary",
    group: "core",
    batch: "62",
    department: "Computer Science and Engineering",
    focus: "Technical Events & Workshops",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
    sortOrder: 4,
  },
  {
    id: "core-5",
    name: "Rahul Roy Nipon",
    role: "Organizing Secretary",
    group: "core",
    batch: "63",
    department: "Computer Science and Engineering",
    focus: "Community Outreach & Workshop Logistics",
    image: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80",
    sortOrder: 5,
  },
  // Assistant Organizing Secretaries (Batch 60–68)
  {
    id: "asst-60",
    name: "Roudra Mondal",
    role: "Assistant Organizing Secretary",
    group: "assistant",
    batch: "60",
    department: "Computer Science and Engineering",
    focus: "Batch 60 Representative",
    sortOrder: 10,
  },
  {
    id: "asst-61",
    name: "Mohammad Easin Arafat Emon",
    role: "Assistant Organizing Secretary",
    group: "assistant",
    batch: "61",
    department: "Computer Science and Engineering",
    focus: "Batch 61 Representative",
    sortOrder: 11,
  },
  {
    id: "asst-62",
    name: "Md. Atif Hassan Saumik",
    role: "Assistant Organizing Secretary",
    group: "assistant",
    batch: "62",
    department: "Computer Science and Engineering",
    focus: "Batch 62 Representative",
    sortOrder: 12,
  },
  {
    id: "asst-63",
    name: "Md. Masum Hossain",
    role: "Assistant Organizing Secretary",
    group: "assistant",
    batch: "63",
    department: "Computer Science and Engineering",
    focus: "Batch 63 Representative",
    sortOrder: 13,
  },
  {
    id: "asst-64",
    name: "Sizan Molla",
    role: "Assistant Organizing Secretary",
    group: "assistant",
    batch: "64",
    department: "Computer Science and Engineering",
    focus: "Batch 64 Representative",
    sortOrder: 14,
  },
  {
    id: "asst-65",
    name: "Ebne Talha Bin Faruk",
    role: "Assistant Organizing Secretary",
    group: "assistant",
    batch: "65",
    department: "Computer Science and Engineering",
    focus: "Batch 65 Representative",
    sortOrder: 15,
  },
  {
    id: "asst-66",
    name: "MD Maruf",
    role: "Assistant Organizing Secretary",
    group: "assistant",
    batch: "66",
    department: "Computer Science and Engineering",
    focus: "Batch 66 Representative",
    sortOrder: 16,
  },
  {
    id: "asst-67",
    name: "Rifat Shahariar",
    role: "Assistant Organizing Secretary",
    group: "assistant",
    batch: "67",
    department: "Computer Science and Engineering",
    focus: "Batch 67 Representative",
    sortOrder: 17,
  },
  {
    id: "asst-68",
    name: "Md Mehedi Hasan Khan",
    role: "Assistant Organizing Secretary",
    group: "assistant",
    batch: "68",
    department: "Computer Science and Engineering",
    focus: "Batch 68 Representative",
    sortOrder: 18,
  },
];

const memoryMembers: CommitteeMember[] = [...DEFAULT_COMMITTEE_MEMBERS];

function mapRow(r: typeof committeeMembers.$inferSelect): CommitteeMember {
  return {
    id: r.id,
    name: r.name,
    role: r.role,
    group: (r.group === "assistant" ? "assistant" : "core") as CommitteeGroup,
    batch: r.batch,
    department: r.department,
    focus: r.focus || undefined,
    image: r.image || undefined,
    githubUrl: r.githubUrl || undefined,
    linkedinUrl: r.linkedinUrl || undefined,
    sortOrder: r.sortOrder ?? 0,
    createdAt: r.createdAt ? r.createdAt.toISOString() : undefined,
    updatedAt: r.updatedAt ? r.updatedAt.toISOString() : undefined,
  };
}

function sortMembers(list: CommitteeMember[]): CommitteeMember[] {
  return [...list].sort((a, b) => {
    if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
    return a.name.localeCompare(b.name);
  });
}

export const committeeService = {
  async getMembers(): Promise<CommitteeMember[]> {
    if (isDbConnected && db) {
      try {
        const rows = await db
          .select()
          .from(committeeMembers)
          .orderBy(asc(committeeMembers.sortOrder), asc(committeeMembers.createdAt));
        return rows.map(mapRow);
      } catch (err) {
        console.warn("Drizzle getMembers failed, using fallback committee list:", err);
      }
    }
    return sortMembers(memoryMembers);
  },

  async getMemberById(id: string): Promise<CommitteeMember | null> {
    if (isDbConnected && db) {
      try {
        const [row] = await db
          .select()
          .from(committeeMembers)
          .where(eq(committeeMembers.id, id));
        return row ? mapRow(row) : null;
      } catch (err) {
        console.warn("Drizzle getMemberById failed:", err);
      }
    }
    return memoryMembers.find((m) => m.id === id) || null;
  },

  async createMember(input: CommitteeMemberInput): Promise<CommitteeMember> {
    const id = `cm-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const now = new Date();
    const record: CommitteeMember = {
      id,
      name: input.name.trim(),
      role: input.role.trim(),
      group: input.group,
      batch: input.batch.trim(),
      department: input.department.trim(),
      focus: input.focus?.trim() || undefined,
      image: input.image?.trim() || undefined,
      githubUrl: input.githubUrl?.trim() || undefined,
      linkedinUrl: input.linkedinUrl?.trim() || undefined,
      sortOrder: Number.isFinite(input.sortOrder) ? input.sortOrder : 0,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    };

    if (isDbConnected && db) {
      try {
        const [inserted] = await db
          .insert(committeeMembers)
          .values({
            id: record.id,
            name: record.name,
            role: record.role,
            group: record.group,
            batch: record.batch,
            department: record.department,
            focus: record.focus || null,
            image: record.image || null,
            githubUrl: record.githubUrl || null,
            linkedinUrl: record.linkedinUrl || null,
            sortOrder: record.sortOrder,
          })
          .returning();
        if (inserted) return mapRow(inserted);
      } catch (err) {
        console.warn("Drizzle createMember failed, saving in-memory:", err);
      }
    }

    memoryMembers.push(record);
    return record;
  },

  async updateMember(
    id: string,
    updates: Partial<CommitteeMemberInput>
  ): Promise<CommitteeMember | null> {
    if (isDbConnected && db) {
      try {
        const payload: Partial<typeof committeeMembers.$inferInsert> = {
          updatedAt: new Date(),
        };
        if (updates.name !== undefined) payload.name = updates.name.trim();
        if (updates.role !== undefined) payload.role = updates.role.trim();
        if (updates.group !== undefined) payload.group = updates.group;
        if (updates.batch !== undefined) payload.batch = updates.batch.trim();
        if (updates.department !== undefined) payload.department = updates.department.trim();
        if (updates.focus !== undefined) payload.focus = updates.focus?.trim() || null;
        if (updates.image !== undefined) payload.image = updates.image?.trim() || null;
        if (updates.githubUrl !== undefined) payload.githubUrl = updates.githubUrl?.trim() || null;
        if (updates.linkedinUrl !== undefined) payload.linkedinUrl = updates.linkedinUrl?.trim() || null;
        if (updates.sortOrder !== undefined && Number.isFinite(updates.sortOrder)) {
          payload.sortOrder = updates.sortOrder;
        }

        const [updated] = await db
          .update(committeeMembers)
          .set(payload)
          .where(eq(committeeMembers.id, id))
          .returning();
        return updated ? mapRow(updated) : null;
      } catch (err) {
        console.warn("Drizzle updateMember failed, updating in-memory:", err);
      }
    }

    const idx = memoryMembers.findIndex((m) => m.id === id);
    if (idx === -1) return null;
    memoryMembers[idx] = {
      ...memoryMembers[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    return memoryMembers[idx];
  },

  async deleteMember(id: string): Promise<boolean> {
    if (isDbConnected && db) {
      try {
        const deleted = await db
          .delete(committeeMembers)
          .where(eq(committeeMembers.id, id))
          .returning();
        return deleted.length > 0;
      } catch (err) {
        console.warn("Drizzle deleteMember failed, deleting in-memory:", err);
      }
    }

    const idx = memoryMembers.findIndex((m) => m.id === id);
    if (idx === -1) return false;
    memoryMembers.splice(idx, 1);
    return true;
  },
};
