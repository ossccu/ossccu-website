export type CommitteeGroup = "core" | "assistant";

export const CORE_COMMITTEE_ROLES = [
  "Convenor",
  "Joint Convenor",
  "Member Secretary",
  "Joint Member Secretary",
  "Organizing Secretary",
] as const;

export const ASSISTANT_COMMITTEE_ROLES = [
  "Assistant Organizing Secretary",
] as const;

export interface CommitteeMember {
  id: string;
  name: string;
  role: string;
  group: CommitteeGroup;
  batch: string;
  department: string;
  focus?: string;
  image?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export type CommitteeMemberInput = Omit<CommitteeMember, "id" | "createdAt" | "updatedAt">;
