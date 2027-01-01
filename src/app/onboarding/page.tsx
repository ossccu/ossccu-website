"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/frontend/contexts/AuthContext";
import { UNIVERSITY_DEPARTMENTS } from "@/frontend/types/auth";
import { Button } from "@/frontend/components/ui/button";
import { Input } from "@/frontend/components/ui/input";
import {
  GraduationCap,
  Sparkles,
  ArrowRight,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Building2,
  Hash,
  User,
  Mail,
} from "lucide-react";
import { toast } from "sonner";
import {
  isValidName,
  isValidStudentId,
  isValidBatch,
  extractNumericBatch,
  VALIDATION_ERRORS,
} from "@/lib/validation";
import { authFetch } from "@/frontend/lib/authFetch";

export default function OnboardingPage() {
  const router = useRouter();
  const { user, isLoading, refreshProfile } = useAuth();

  const [name, setName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [batch, setBatch] = useState("");
  const [department, setDepartment] = useState<string>(UNIVERSITY_DEPARTMENTS[0]);
  const [nameError, setNameError] = useState<string | null>(null);
  const [studentIdError, setStudentIdError] = useState<string | null>(null);
  const [batchError, setBatchError] = useState<string | null>(null);
  const [isValidatingId, setIsValidatingId] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.replace("/");
        return;
      }

      // If user already completed onboarding, redirect to dashboard
      const hasOnboarded =
        user.studentId &&
        user.batch &&
        user.batch !== "City University Student" &&
        user.department &&
        user.department !== "City University";

      if (hasOnboarded) {
        router.replace("/dashboard");
        return;
      }

      setName(user.name || "");
      if (user.studentId) setStudentId(user.studentId.replace(/\D/g, ""));
      const numericBatch = extractNumericBatch(user.batch);
      if (numericBatch) setBatch(numericBatch);
      if (user.department && UNIVERSITY_DEPARTMENTS.includes(user.department as any)) {
        setDepartment(user.department);
      }
    }
  }, [user, isLoading, router]);

  const validateStudentId = async (idVal: string) => {
    const clean = idVal.trim();
    if (!clean) {
      setStudentIdError(VALIDATION_ERRORS.STUDENT_ID_REQUIRED);
      return false;
    }
    if (!isValidStudentId(clean)) {
      setStudentIdError(VALIDATION_ERRORS.STUDENT_ID_DIGITS);
      return false;
    }
    setIsValidatingId(true);
    try {
      const res = await fetch(
        `/api/users/validate?field=student_id&value=${encodeURIComponent(clean)}&currentUserId=${user?.id || ""}`
      );
      const data = await res.json();
      if (!data.valid) {
        setStudentIdError(data.error || "This Student ID is already linked to an account.");
        return false;
      }
      setStudentIdError(null);
      return true;
    } catch {
      setStudentIdError(null);
      return true;
    } finally {
      setIsValidatingId(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!name.trim()) {
      setNameError(VALIDATION_ERRORS.NAME_REQUIRED);
      toast.error(VALIDATION_ERRORS.NAME_REQUIRED);
      return;
    }
    if (!isValidName(name)) {
      setNameError(VALIDATION_ERRORS.NAME_NO_NUMBERS);
      toast.error(VALIDATION_ERRORS.NAME_NO_NUMBERS);
      return;
    }
    if (!studentId.trim()) {
      setStudentIdError(VALIDATION_ERRORS.STUDENT_ID_REQUIRED);
      toast.error("Please provide your City University Student ID.");
      return;
    }
    if (!isValidStudentId(studentId)) {
      setStudentIdError(VALIDATION_ERRORS.STUDENT_ID_DIGITS);
      toast.error(VALIDATION_ERRORS.STUDENT_ID_DIGITS);
      return;
    }
    if (!batch.trim() || !isValidBatch(batch)) {
      setBatchError(VALIDATION_ERRORS.BATCH_RANGE);
      toast.error(VALIDATION_ERRORS.BATCH_RANGE);
      return;
    }
    if (!department) {
      toast.error("Please select your academic department.");
      return;
    }

    const isIdValid = await validateStudentId(studentId);
    if (!isIdValid) return;

    setIsSubmitting(true);
    try {
      const res = await authFetch("/api/users/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: user.id,
          name: name.trim(),
          studentId: studentId.trim(),
          batch: batch.trim(),
          department,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to save student profile");
      }

      await refreshProfile();
      toast.success("Welcome aboard! Your university credentials are confirmed.");
      router.push("/dashboard");
    } catch (err: any) {
      toast.error(err.message || "Failed to complete onboarding.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 relative flex items-center justify-center p-4 py-16 overflow-hidden">
      {/* Glow backgrounds */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/15 rounded-full blur-[140px] pointer-events-none" />

      <div className="relative z-10 w-full max-w-lg bg-slate-900/90 border border-primary/30 rounded-2xl p-6 sm:p-8 backdrop-blur-xl shadow-[0_0_50px_rgba(0,0,0,0.6)]">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/30 text-primary text-xs font-semibold uppercase tracking-wider mb-3">
            <Sparkles size={14} />
            <span>One Last Step</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Complete Your Profile
          </h1>
          <p className="text-sm text-foreground/70 mt-2">
            Please fill in these details to complete your profile and unlock project publishing, bookmarks, and the developer showcase.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email (Read-Only) */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Mail size={13} className="text-primary" />
              <span>Verified Account Email</span>
            </label>
            <Input
              type="email"
              value={user.email}
              disabled
              className="bg-slate-950/60 border-slate-800 text-slate-400 cursor-not-allowed text-sm"
            />
          </div>

          {/* Full Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <User size={13} className="text-primary" />
              <span>Full Name <span className="text-red-400">*</span></span>
            </label>
            <Input
              type="text"
              value={name}
              onChange={(e) => {
                const val = e.target.value;
                setName(val);
                if (/[0-9]/.test(val)) {
                  setNameError(VALIDATION_ERRORS.NAME_NO_NUMBERS);
                } else {
                  setNameError(null);
                }
              }}
              placeholder="Your full name"
              required
              className={`bg-slate-950/80 border-slate-800 focus:border-primary text-sm ${
                nameError ? "border-red-500 focus:border-red-500" : ""
              }`}
            />
            {nameError && (
              <p className="text-xs text-red-400 mt-1 flex items-center gap-1">
                <AlertCircle size={12} />
                <span>{nameError}</span>
              </p>
            )}
          </div>

          {/* Student ID */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <GraduationCap size={13} className="text-primary" />
              <span>City University Student ID <span className="text-red-400">*</span></span>
            </label>
            <div className="relative">
              <Input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                value={studentId}
                onChange={(e) => {
                  const raw = e.target.value;
                  const digits = raw.replace(/\D/g, "");
                  setStudentId(digits);
                  if (raw !== digits) {
                    setStudentIdError(VALIDATION_ERRORS.STUDENT_ID_DIGITS);
                  } else if (studentIdError) {
                    setStudentIdError(null);
                  }
                }}
                onBlur={(e) => validateStudentId(e.target.value)}
                placeholder="e.g. 02725205101112"
                required
                className={`bg-slate-950/80 border-slate-800 focus:border-primary pr-9 text-sm font-mono ${
                  studentIdError ? "border-red-500 focus:border-red-500" : ""
                }`}
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                {isValidatingId ? (
                  <Loader2 size={16} className="text-primary animate-spin" />
                ) : studentId && !studentIdError ? (
                  <CheckCircle2 size={16} className="text-emerald-400" />
                ) : studentIdError ? (
                  <AlertCircle size={16} className="text-red-400" />
                ) : null}
              </div>
            </div>
            {studentIdError && (
              <p className="text-xs text-red-400 mt-1 flex items-center gap-1">
                <AlertCircle size={12} />
                <span>{studentIdError}</span>
              </p>
            )}
          </div>

          {/* Batch */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Hash size={13} className="text-primary" />
              <span>Batch Number <span className="text-red-400">*</span></span>
            </label>
            <Input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={3}
              value={batch}
              onChange={(e) => {
                const raw = e.target.value;
                const digits = raw.replace(/\D/g, "");
                setBatch(digits);
                if (raw !== digits) {
                  setBatchError(VALIDATION_ERRORS.BATCH_RANGE);
                } else if (digits && !isValidBatch(digits)) {
                  setBatchError(VALIDATION_ERRORS.BATCH_RANGE);
                } else {
                  setBatchError(null);
                }
              }}
              placeholder="e.g. 60"
              required
              className={`bg-slate-950/80 border-slate-800 focus:border-primary text-sm font-mono ${
                batchError ? "border-red-500 focus:border-red-500" : ""
              }`}
            />
            {batchError && (
              <p className="text-xs text-red-400 mt-1 flex items-center gap-1">
                <AlertCircle size={12} />
                <span>{batchError}</span>
              </p>
            )}
          </div>

          {/* Department */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Building2 size={13} className="text-primary" />
              <span>Department <span className="text-red-400">*</span></span>
            </label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              required
              className="w-full h-10 px-3 rounded-md bg-slate-950/80 border border-slate-800 text-sm text-slate-200 focus:outline-none focus:border-primary"
            >
              {UNIVERSITY_DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept} className="bg-slate-900 text-white">
                  {dept}
                </option>
              ))}
            </select>
          </div>

          <div className="pt-4">
            <Button
              type="submit"
              disabled={isSubmitting || isValidatingId}
              className="w-full bg-primary text-primary-foreground hover:opacity-90 font-semibold py-2.5 rounded-xl flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,217,255,0.3)]"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Saving Credentials...</span>
                </>
              ) : (
                <>
                  <span>Save &amp; Complete Profile</span>
                  <ArrowRight size={16} />
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
