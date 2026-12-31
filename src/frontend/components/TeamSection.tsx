"use client";

import { useEffect, useMemo, useState } from "react";
import { ShieldCheck, Code2, Users, Award, Github, Linkedin, User } from "lucide-react";
import { Badge } from "@/frontend/components/ui/badge";
import { CommitteeMember } from "@/frontend/types/committee";
import { formatBatch } from "@/lib/validation";

const FALLBACK_COMMITTEE: CommitteeMember[] = [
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

function CommitteeMemberCard({
  member,
  highlight = false,
}: {
  member: CommitteeMember;
  highlight?: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const githubUrl = member.githubUrl?.trim();
  const linkedinUrl = member.linkedinUrl?.trim();
  const hasLinks = Boolean(githubUrl || linkedinUrl);

  return (
    <div
      className={`group bg-card/80 border rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between ${
        highlight
          ? "border-secondary/60 bg-gradient-to-b from-card to-secondary/5 shadow-[0_0_30px_rgba(57,255,20,0.15)] md:col-span-2 lg:col-span-1"
          : "border-primary/25 hover:border-primary/70 hover:shadow-[0_0_25px_rgba(0,217,255,0.18)]"
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="relative w-16 h-16 rounded-2xl overflow-hidden border-2 border-primary/40 group-hover:border-primary transition-colors shrink-0 shadow-md bg-slate-900 flex items-center justify-center">
            {member.image && !imgFailed ? (
              <img
                src={member.image}
                alt={member.name}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                onError={() => setImgFailed(true)}
              />
            ) : (
              <User
                size={32}
                strokeWidth={1.75}
                className="text-white"
                aria-label={`${member.name} default avatar`}
              />
            )}
          </div>
          <Badge
            className={`text-[11px] font-mono uppercase tracking-wider font-bold ${
              highlight
                ? "bg-secondary text-slate-950 hover:bg-secondary"
                : "bg-primary/20 text-primary border border-primary/40"
            }`}
          >
            {formatBatch(member.batch)}
          </Badge>
        </div>

        <h4 className="text-lg font-bold text-white group-hover:text-primary transition-colors">
          {member.name}
        </h4>
        <div className="inline-block text-xs font-semibold text-secondary mb-2">
          {member.role}
        </div>
        <p className="text-xs text-foreground/70 mb-3">{member.department}</p>

        {member.focus && (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-primary/10 border border-primary/20 text-[11px] font-mono text-cyan-300 max-w-full">
            <Code2 size={12} className="text-primary shrink-0" />
            <span className="truncate">{member.focus}</span>
          </div>
        )}
      </div>

      <div className="pt-4 mt-5 border-t border-primary/15 flex items-center justify-between text-xs text-muted-foreground min-h-[48px]">
        <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400">
          City University
        </span>
        {hasLinks && (
          <div className="flex items-center gap-2">
            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-lg bg-background/80 hover:bg-primary/20 border border-primary/30 flex items-center justify-center text-foreground hover:text-primary transition-colors"
                title="GitHub Profile"
              >
                <Github size={14} />
              </a>
            )}
            {linkedinUrl && (
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-lg bg-background/80 hover:bg-secondary/20 border border-secondary/30 flex items-center justify-center text-foreground hover:text-secondary transition-colors"
                title="LinkedIn Profile"
              >
                <Linkedin size={14} />
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function TeamSection() {
  const [members, setMembers] = useState<CommitteeMember[]>(FALLBACK_COMMITTEE);

  useEffect(() => {
    let active = true;
    async function loadCommittee() {
      try {
        const res = await fetch("/api/committee");
        if (res.ok) {
          const data: CommitteeMember[] = await res.json();
          if (active && Array.isArray(data)) {
            setMembers(data);
          }
        }
      } catch (err) {
        console.debug("Failed to load committee from API, using fallback:", err);
      }
    }
    loadCommittee();
    return () => {
      active = false;
    };
  }, []);

  const coreMembers = useMemo(
    () => members.filter((m) => m.group === "core"),
    [members]
  );

  const assistantMembers = useMemo(
    () => members.filter((m) => m.group === "assistant"),
    [members]
  );

  const batchRangeLabel = useMemo(() => {
    const nums = assistantMembers
      .map((m) => Number(String(m.batch).replace(/\D/g, "")))
      .filter((n) => Number.isFinite(n) && n > 0);
    if (nums.length === 0) return "Batch Representatives";
    const min = Math.min(...nums);
    const max = Math.max(...nums);
    return min === max
      ? `Batch Representative (Batch ${min})`
      : `Batch Representatives (Batch ${min} – ${max})`;
  }, [assistantMembers]);

  return (
    <div className="py-12">
      {/* Header */}
      <div className="max-w-3xl mx-auto text-center mb-16">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-secondary/15 border border-secondary/35 rounded-full text-secondary text-xs font-bold tracking-wider mb-3">
          <ShieldCheck size={14} />
          <span>OFFICIAL COMMITTEE</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-4">
          Convenor <span className="text-secondary">Committee</span>
        </h2>
        <p className="text-foreground/75 text-sm sm:text-base leading-relaxed">
          The official leadership body and batch representatives steering the Open Source
          Software Community at City University (OSSCCU).
        </p>
      </div>

      {/* Part 1: Core Leadership (Convenor Committee) */}
      <div className="mb-16">
        <div className="flex items-center gap-2 mb-8">
          <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center text-primary">
            <Award size={18} />
          </div>
          <div>
            <h3 className="text-xl sm:text-2xl font-bold text-white">Core Leadership</h3>
            <p className="text-xs text-muted-foreground">Executive Convenors and Member Secretaries</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {coreMembers.map((leader, index) => (
            <CommitteeMemberCard
              key={leader.id}
              member={leader}
              highlight={index === 0 || leader.role.toLowerCase() === "convenor"}
            />
          ))}
        </div>
      </div>

      {/* Part 2: Assistant Organizing Secretaries (identical card layout to Convenor Committee) */}
      <div>
        <div className="flex items-center gap-2 mb-8">
          <div className="w-8 h-8 rounded-lg bg-secondary/10 border border-secondary/30 flex items-center justify-center text-secondary">
            <Users size={18} />
          </div>
          <div>
            <h3 className="text-xl sm:text-2xl font-bold text-white">
              Assistant Organizing Secretaries
            </h3>
            <p className="text-xs text-muted-foreground">{batchRangeLabel}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {assistantMembers.map((rep) => (
            <CommitteeMemberCard key={rep.id} member={rep} />
          ))}
        </div>
      </div>
    </div>
  );
}
