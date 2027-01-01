"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  CommitteeGroup,
  CommitteeMember,
  CORE_COMMITTEE_ROLES,
  ASSISTANT_COMMITTEE_ROLES,
} from "@/frontend/types/committee";
import { UNIVERSITY_DEPARTMENTS } from "@/frontend/types/auth";
import { storageService } from "@/backend/services/storageService";
import {
  extractNumericBatch,
  formatBatch,
  isValidBatch,
  isValidName,
  VALIDATION_ERRORS,
} from "@/lib/validation";
import { Button } from "@/frontend/components/ui/button";
import { Input } from "@/frontend/components/ui/input";
import { Label } from "@/frontend/components/ui/label";
import { Badge } from "@/frontend/components/ui/badge";
import { Spinner } from "@/frontend/components/ui/spinner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/frontend/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/frontend/components/ui/alert-dialog";
import {
  Award,
  Code2,
  Edit2,
  Github,
  Linkedin,
  Plus,
  Trash2,
  Upload,
  User,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { authFetch } from "@/frontend/lib/authFetch";

interface FormState {
  name: string;
  role: string;
  group: CommitteeGroup;
  batch: string;
  department: string;
  focus: string;
  image: string;
  githubUrl: string;
  linkedinUrl: string;
  sortOrder: number;
}

const EMPTY_FORM = (group: CommitteeGroup): FormState => ({
  name: "",
  role: group === "core" ? CORE_COMMITTEE_ROLES[0] : ASSISTANT_COMMITTEE_ROLES[0],
  group,
  batch: "",
  department: UNIVERSITY_DEPARTMENTS[0],
  focus: "",
  image: "",
  githubUrl: "",
  linkedinUrl: "",
  sortOrder: group === "core" ? 1 : 20,
});

export function CommitteeManager() {
  const [members, setMembers] = useState<CommitteeMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<CommitteeMember | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM("core"));
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [memberToDelete, setMemberToDelete] = useState<CommitteeMember | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadMembers = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/committee");
      if (res.ok) {
        const data: CommitteeMember[] = await res.json();
        setMembers(Array.isArray(data) ? data : []);
      }
    } catch {
      toast.error("Failed to load committee members.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadMembers();
  }, []);

  const coreMembers = useMemo(
    () => members.filter((m) => m.group === "core"),
    [members]
  );

  const assistantMembers = useMemo(
    () => members.filter((m) => m.group === "assistant"),
    [members]
  );

  const openAdd = (group: CommitteeGroup) => {
    setEditingMember(null);
    const list = group === "core" ? coreMembers : assistantMembers;
    const nextOrder =
      list.length > 0 ? Math.max(...list.map((m) => m.sortOrder)) + 1 : group === "core" ? 1 : 10;
    setForm({ ...EMPTY_FORM(group), sortOrder: nextOrder });
    setDialogOpen(true);
  };

  const openEdit = (member: CommitteeMember) => {
    setEditingMember(member);
    setForm({
      name: member.name,
      role: member.role,
      group: member.group,
      batch: extractNumericBatch(member.batch) || member.batch,
      department: member.department,
      focus: member.focus || "",
      image: member.image || "",
      githubUrl: member.githubUrl || "",
      linkedinUrl: member.linkedinUrl || "",
      sortOrder: member.sortOrder ?? 0,
    });
    setDialogOpen(true);
  };

  const handleGroupChange = (group: CommitteeGroup) => {
    setForm((prev) => ({
      ...prev,
      group,
      role:
        group === "core"
          ? CORE_COMMITTEE_ROLES.includes(prev.role as (typeof CORE_COMMITTEE_ROLES)[number])
            ? prev.role
            : CORE_COMMITTEE_ROLES[0]
          : ASSISTANT_COMMITTEE_ROLES[0],
    }));
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingPhoto(true);
    try {
      const res = await storageService.uploadCoverImage(file, "committee");
      if (res.success && res.url) {
        setForm((prev) => ({ ...prev, image: res.url || "" }));
        toast.success("Photo uploaded successfully!");
      } else {
        toast.error(res.error || "Failed to upload photo.");
      }
    } catch {
      toast.error("Failed to upload photo.");
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isValidName(form.name)) {
      toast.error(VALIDATION_ERRORS.NAME_NO_NUMBERS);
      return;
    }
    if (!isValidBatch(form.batch)) {
      toast.error(VALIDATION_ERRORS.BATCH_RANGE);
      return;
    }
    if (!form.role.trim()) {
      toast.error("Please select or enter a role.");
      return;
    }

    setIsSaving(true);
    try {
      const url = editingMember ? `/api/committee/${editingMember.id}` : "/api/committee";
      const method = editingMember ? "PUT" : "POST";

      const res = await authFetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          name: form.name.trim(),
          role: form.role.trim(),
          batch: form.batch.trim(),
          department: form.department.trim(),
          focus: form.focus.trim(),
          image: form.image.trim(),
          githubUrl: form.githubUrl.trim(),
          linkedinUrl: form.linkedinUrl.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to save committee member.");
      }

      toast.success(
        editingMember
          ? `Updated "${form.name.trim()}"!`
          : `Added "${form.name.trim()}" to the committee!`
      );
      setDialogOpen(false);
      await loadMembers();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save committee member.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!memberToDelete) return;
    setIsDeleting(true);
    try {
      const res = await authFetch(`/api/committee/${memberToDelete.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        throw new Error("Failed to remove committee member.");
      }
      toast.success(`Removed "${memberToDelete.name}" from the committee.`);
      setMemberToDelete(null);
      await loadMembers();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to remove member.");
    } finally {
      setIsDeleting(false);
    }
  };

  const renderCard = (member: CommitteeMember) => {
    const githubUrl = member.githubUrl?.trim();
    const linkedinUrl = member.linkedinUrl?.trim();
    return (
      <div
        key={member.id}
        className="bg-card/80 border border-primary/25 hover:border-primary/60 rounded-2xl p-5 flex flex-col justify-between transition-all"
      >
        <div>
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-primary/40 bg-slate-900 shrink-0 flex items-center justify-center">
              {member.image ? (
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User
                  size={28}
                  strokeWidth={1.75}
                  className="text-white"
                  aria-label={`${member.name} default avatar`}
                />
              )}
            </div>
            <Badge className="bg-primary/20 text-primary border border-primary/40 text-[10px] font-mono">
              {formatBatch(member.batch)}
            </Badge>
          </div>

          <h4 className="text-base font-bold text-white leading-snug">{member.name}</h4>
          <p className="text-xs font-semibold text-secondary mt-0.5 mb-1.5">{member.role}</p>
          <p className="text-xs text-foreground/70 mb-2">{member.department}</p>

          {member.focus && (
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-primary/10 border border-primary/20 text-[10px] font-mono text-cyan-300 max-w-full">
              <Code2 size={11} className="text-primary shrink-0" />
              <span className="truncate">{member.focus}</span>
            </div>
          )}
        </div>

        <div className="pt-3 mt-4 border-t border-primary/15 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-7 h-7 rounded-md bg-background/80 border border-primary/25 flex items-center justify-center text-muted-foreground hover:text-primary"
                title="GitHub"
              >
                <Github size={13} />
              </a>
            )}
            {linkedinUrl && (
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-7 h-7 rounded-md bg-background/80 border border-secondary/25 flex items-center justify-center text-muted-foreground hover:text-secondary"
                title="LinkedIn"
              >
                <Linkedin size={13} />
              </a>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => openEdit(member)}
              className="h-7 px-2.5 text-xs border-primary/35 text-primary hover:bg-primary/15 gap-1"
            >
              <Edit2 size={12} />
              <span>Edit</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setMemberToDelete(member)}
              className="h-7 px-2 text-xs border-destructive/40 text-destructive hover:bg-destructive/15"
              title="Remove member"
            >
              <Trash2 size={12} />
            </Button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-2">
          Committee <span className="text-primary">Management</span>
        </h1>
        <p className="text-muted-foreground text-sm sm:text-base">
          Add, edit, or remove members of the Convenor Committee and Assistant Organizing Secretaries. Changes appear live on the About page.
        </p>
      </div>

      {isLoading ? (
        <div className="py-16 flex flex-col items-center justify-center gap-3">
          <Spinner className="size-7 text-primary" />
          <p className="text-xs font-mono text-muted-foreground">Loading committee records...</p>
        </div>
      ) : (
        <>
          {/* Section 1: Core Leadership / Convenor Committee */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center text-primary">
                  <Award size={18} />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">
                    Convenor Committee (Core Leadership)
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {coreMembers.length} {coreMembers.length === 1 ? "member" : "members"}
                  </p>
                </div>
              </div>
              <Button
                type="button"
                size="sm"
                onClick={() => openAdd("core")}
                className="bg-primary text-primary-foreground font-bold text-xs gap-1.5"
              >
                <Plus size={14} /> Add Convenor Member
              </Button>
            </div>

            {coreMembers.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {coreMembers.map(renderCard)}
              </div>
            ) : (
              <div className="p-8 text-center rounded-2xl border border-dashed border-primary/25 text-xs text-muted-foreground">
                No Convenor Committee members yet. Click &quot;Add Convenor Member&quot; to add one.
              </div>
            )}
          </section>

          {/* Section 2: Assistant Organizing Secretaries */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-secondary/10 border border-secondary/30 flex items-center justify-center text-secondary">
                  <Users size={18} />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">
                    Assistant Organizing Secretaries
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {assistantMembers.length} {assistantMembers.length === 1 ? "member" : "members"} • Shown using the same card layout as Convenor Committee
                  </p>
                </div>
              </div>
              <Button
                type="button"
                size="sm"
                onClick={() => openAdd("assistant")}
                className="bg-secondary text-slate-950 hover:bg-secondary/90 font-bold text-xs gap-1.5"
              >
                <Plus size={14} /> Add Assistant Secretary
              </Button>
            </div>

            {assistantMembers.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {assistantMembers.map(renderCard)}
              </div>
            ) : (
              <div className="p-8 text-center rounded-2xl border border-dashed border-secondary/25 text-xs text-muted-foreground">
                No Assistant Organizing Secretaries yet. Click &quot;Add Assistant Secretary&quot; to add one.
              </div>
            )}
          </section>
        </>
      )}

      {/* Add / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto bg-card/95 border-primary/30 text-foreground backdrop-blur-xl rounded-2xl p-6">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-white">
              {editingMember ? "Edit Committee Member" : "Add Committee Member"}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Changes will be reflected on the public About page immediately.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-3.5 mt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Committee Section</Label>
                <select
                  value={form.group}
                  onChange={(e) => handleGroupChange(e.target.value as CommitteeGroup)}
                  className="w-full h-9 rounded-md bg-background/80 border border-primary/30 px-2.5 text-xs text-foreground"
                >
                  <option value="core">Convenor Committee (Core)</option>
                  <option value="assistant">Assistant Organizing Secretaries</option>
                </select>
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Role / Position</Label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full h-9 rounded-md bg-background/80 border border-primary/30 px-2.5 text-xs text-foreground"
                >
                  {(form.group === "core" ? CORE_COMMITTEE_ROLES : ASSISTANT_COMMITTEE_ROLES).map(
                    (roleOption) => (
                      <option key={roleOption} value={roleOption}>
                        {roleOption}
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 space-y-1">
                <Label className="text-xs">Full Name *</Label>
                <Input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Md. Anisur Rahman"
                  className="bg-background/80 border-primary/30 text-xs h-9"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Batch (1–100) *</Label>
                <Input
                  required
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={3}
                  value={form.batch}
                  onChange={(e) =>
                    setForm({ ...form, batch: e.target.value.replace(/\D/g, "") })
                  }
                  placeholder="e.g. 60"
                  className="bg-background/80 border-primary/30 text-xs h-9 font-mono"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Department *</Label>
              <select
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="w-full h-9 rounded-md bg-background/80 border border-primary/30 px-2.5 text-xs text-foreground"
              >
                {UNIVERSITY_DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 space-y-1">
                <Label className="text-xs">Focus / Tagline (Optional)</Label>
                <Input
                  value={form.focus}
                  onChange={(e) => setForm({ ...form, focus: e.target.value })}
                  placeholder="e.g. Systems, Outreach & Mentorship"
                  className="bg-background/80 border-primary/30 text-xs h-9"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Display Order</Label>
                <Input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) =>
                    setForm({ ...form, sortOrder: Number(e.target.value) || 0 })
                  }
                  className="bg-background/80 border-primary/30 text-xs h-9 font-mono"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">Photo URL or Upload (Optional)</Label>
              <div className="flex gap-2">
                <Input
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  placeholder="https://..."
                  className="bg-background/80 border-primary/30 text-xs h-9 font-mono"
                />
                <label className="cursor-pointer shrink-0">
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={handlePhotoUpload}
                  />
                  <div className="h-9 px-3 rounded-md bg-primary/10 border border-primary/30 hover:bg-primary/20 text-primary flex items-center gap-1.5 text-xs font-medium">
                    {isUploadingPhoto ? (
                      <Spinner className="w-3.5 h-3.5" />
                    ) : (
                      <Upload size={13} />
                    )}
                    <span>Upload</span>
                  </div>
                </label>
                {form.image && (
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => setForm({ ...form, image: "" })}
                    className="h-9 w-9 shrink-0 border-destructive/30 text-destructive"
                  >
                    <X size={13} />
                  </Button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">GitHub URL (Optional)</Label>
                <Input
                  value={form.githubUrl}
                  onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                  placeholder="https://github.com/username"
                  className="bg-background/80 border-primary/30 text-xs h-9 font-mono"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs">LinkedIn URL (Optional)</Label>
                <Input
                  value={form.linkedinUrl}
                  onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
                  placeholder="https://linkedin.com/in/username"
                  className="bg-background/80 border-primary/30 text-xs h-9 font-mono"
                />
              </div>
            </div>

            <DialogFooter className="pt-3 gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                disabled={isSaving}
                className="border-primary/30 text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSaving || isUploadingPhoto}
                className="bg-primary text-primary-foreground font-bold text-xs"
              >
                {isSaving ? "Saving..." : editingMember ? "Save Changes" : "Add Member"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!memberToDelete}
        onOpenChange={(open) => !open && setMemberToDelete(null)}
      >
        <AlertDialogContent className="bg-card border-destructive/40 text-foreground">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">
              Remove &quot;{memberToDelete?.name}&quot;?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground text-xs">
              This will remove {memberToDelete?.name} ({memberToDelete?.role}) from the public committee section.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={isDeleting}
              className="border-primary/30 text-xs"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 text-xs font-bold"
            >
              {isDeleting ? "Removing..." : "Remove Member"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
