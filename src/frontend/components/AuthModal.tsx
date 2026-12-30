"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/frontend/contexts/AuthContext";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/frontend/components/ui/dialog";
import { Button } from "@/frontend/components/ui/button";
import { Input } from "@/frontend/components/ui/input";
import { Label } from "@/frontend/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/frontend/components/ui/tabs";
import { Spinner } from "@/frontend/components/ui/spinner";
import {
  Github,
  Sparkles,
  Mail,
  MailCheck,
  Lock,
  User,
  ShieldCheck,
  ArrowLeft,
  IdCard,
  GraduationCap,
  Building2,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import {
  isValidName,
  isValidStudentId,
  isValidBatch,
  VALIDATION_ERRORS,
} from "@/lib/validation";

export const UNIVERSITY_DEPARTMENTS = [
  "Computer Science and Engineering",
  "Electrical and Electronic Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Textile Engineering",
  "Pharmacy",
  "Business Administration",
  "English",
  "Law",
  "Agriculture",
] as const;

interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AuthModal({ open, onOpenChange }: AuthModalProps) {
  const {
    signInWithOAuth,
    signInWithEmail,
    signUpWithEmail,
    resendVerificationEmail,
    signInWithDemo,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<"signin" | "signup">("signin");
  const [step, setStep] = useState<"credentials" | "verify_email">("credentials");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [batch, setBatch] = useState("");
  const [department, setDepartment] = useState<string>(UNIVERSITY_DEPARTMENTS[0]);
  const [githubUsername, setGithubUsername] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const [studentIdError, setStudentIdError] = useState<string | null>(null);
  const [batchError, setBatchError] = useState<string | null>(null);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const handleOAuth = async (provider: "github" | "gitlab") => {
    try {
      setIsSubmitting(true);
      await signInWithOAuth(provider);
      onOpenChange(false);
    } catch {
      // Handled in context
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!email.trim()) {
      toast.error("Please enter a valid email address.");
      return;
    }

    try {
      setIsSubmitting(true);
      if (activeTab === "signin") {
        await signInWithEmail(email, password);
        onOpenChange(false);
      } else {
        // Validate required signup fields
        if (!name.trim()) {
          setNameError(VALIDATION_ERRORS.NAME_REQUIRED);
          setValidationError(VALIDATION_ERRORS.NAME_REQUIRED);
          setIsSubmitting(false);
          return;
        }
        if (!isValidName(name)) {
          setNameError(VALIDATION_ERRORS.NAME_NO_NUMBERS);
          setValidationError(VALIDATION_ERRORS.NAME_NO_NUMBERS);
          setIsSubmitting(false);
          return;
        }
        if (!studentId.trim()) {
          setStudentIdError(VALIDATION_ERRORS.STUDENT_ID_REQUIRED);
          setValidationError("Student ID is mandatory for member registration.");
          setIsSubmitting(false);
          return;
        }
        if (!isValidStudentId(studentId)) {
          setStudentIdError(VALIDATION_ERRORS.STUDENT_ID_DIGITS);
          setValidationError(VALIDATION_ERRORS.STUDENT_ID_DIGITS);
          setIsSubmitting(false);
          return;
        }
        if (!batch.trim() || !isValidBatch(batch)) {
          setBatchError(VALIDATION_ERRORS.BATCH_RANGE);
          setValidationError(VALIDATION_ERRORS.BATCH_RANGE);
          setIsSubmitting(false);
          return;
        }
        if (!department.trim()) {
          setValidationError("Please select your academic department.");
          setIsSubmitting(false);
          return;
        }
        if (!githubUsername.trim()) {
          setValidationError("GitHub Username is required for open-source sync.");
          setIsSubmitting(false);
          return;
        }
        if (!password || password.length < 6) {
          setValidationError("Password must be at least 6 characters.");
          setIsSubmitting(false);
          return;
        }

        // Strict Uniqueness & GitHub existence verification via API
        const valRes = await fetch("/api/users/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: email.trim(),
            name: name.trim(),
            studentId: studentId.trim(),
            batch: batch.trim(),
            githubHandle: githubUsername.trim().replace(/^@/, ""),
          }),
        });

        const valData = await valRes.json();
        if (!valRes.ok || !valData.valid) {
          const errMsg = valData.error || "Registration validation failed.";
          setValidationError(errMsg);
          toast.error(errMsg);
          setIsSubmitting(false);
          return;
        }

        // Proceed with account creation
        const res = await signUpWithEmail(email, {
          name: name.trim(),
          studentId: studentId.trim(),
          batch: batch.trim(),
          department: department.trim(),
          githubUsername: githubUsername.trim().replace(/^@/, ""),
          password,
        });

        if (res.needsOtp) {
          setStep("verify_email");
          setResendCooldown(30);
        } else {
          onOpenChange(false);
        }
      }
    } catch (err: any) {
      setValidationError(err.message || "Failed to process request.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendEmail = async () => {
    if (resendCooldown > 0 || isResending) return;
    try {
      setIsResending(true);
      const sent = await resendVerificationEmail(email);
      if (sent) {
        setResendCooldown(30);
      }
    } finally {
      setIsResending(false);
    }
  };

  const handleDemoLogin = (role: "contributor" | "admin") => {
    signInWithDemo(role);
    onOpenChange(false);
  };

  const resetModal = (openState: boolean) => {
    if (!openState) {
      setStep("credentials");
      setValidationError(null);
      setNameError(null);
      setStudentIdError(null);
      setBatchError(null);
    }
    onOpenChange(openState);
  };

  return (
    <Dialog open={open} onOpenChange={resetModal}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto w-full p-6 sm:p-7 bg-card/95 border-primary/30 text-foreground backdrop-blur-xl shadow-2xl rounded-2xl">
        <DialogHeader className="text-center sm:text-center">
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-2 ${
              step === "verify_email"
                ? "bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 shadow-[0_0_24px_rgba(16,185,129,0.25)]"
                : "bg-primary/10 border border-primary/30 text-primary shadow-[0_0_20px_rgba(0,217,255,0.2)]"
            }`}
          >
            {step === "verify_email" ? <MailCheck size={24} /> : <Sparkles size={22} />}
          </div>
          <DialogTitle className="text-2xl font-bold text-white tracking-tight">
            {step === "verify_email" ? "Check Your Email" : "Member Access Portal"}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {step === "verify_email"
              ? "Your account has been created! Please confirm your email address to activate it."
              : "Sign in to submit repositories, manage your contributor portfolio, and track review status."}
          </DialogDescription>
        </DialogHeader>

        {validationError && (
          <div className="p-3 rounded-lg bg-rose-500/15 border border-rose-500/40 text-xs text-rose-300 flex items-start gap-2 animate-in fade-in">
            <AlertCircle size={15} className="text-rose-400 shrink-0 mt-0.5" />
            <span>{validationError}</span>
          </div>
        )}

        {step === "verify_email" ? (
          <div className="space-y-4 mt-2">
            {/* Recipient Email Callout */}
            <div className="p-3.5 rounded-xl bg-background/80 border border-emerald-500/25 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                <Mail size={16} />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-mono">
                  Verification link sent to
                </p>
                <p className="text-sm font-semibold text-white truncate">{email}</p>
              </div>
            </div>

            {/* Next Steps */}
            <div className="p-4 rounded-xl bg-background/60 border border-primary/15 space-y-2.5 text-xs text-slate-300">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                <span>Open the confirmation email in your inbox.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                <span>Click the verification link inside to activate your account.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                <span>Return to OSSCCU and sign in with your email and password.</span>
              </div>
            </div>

            <p className="text-[11px] text-muted-foreground text-center leading-relaxed">
              Didn&apos;t receive the email? Please check your <span className="text-slate-300 font-medium">Spam</span> or <span className="text-slate-300 font-medium">Junk</span> folder, or resend it below.
            </p>

            {/* Primary CTA */}
            <Button
              type="button"
              onClick={() => {
                setActiveTab("signin");
                setStep("credentials");
                setValidationError(null);
              }}
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold h-10 text-xs tracking-wider neon-button gap-2"
            >
              <ArrowLeft size={14} />
              <span>Back to Sign In</span>
            </Button>

            {/* Secondary Actions */}
            <div className="grid grid-cols-2 gap-2.5">
              <Button
                type="button"
                variant="outline"
                onClick={handleResendEmail}
                disabled={isResending || resendCooldown > 0}
                className="h-9 border-primary/30 text-xs gap-1.5"
              >
                {isResending ? (
                  <Spinner className="size-3.5" />
                ) : (
                  <RefreshCw size={13} />
                )}
                <span>
                  {resendCooldown > 0 ? `Resend (${resendCooldown}s)` : "Resend Email"}
                </span>
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => resetModal(false)}
                className="h-9 text-xs text-muted-foreground hover:text-white"
              >
                Close
              </Button>
            </div>
          </div>
        ) : (
          <>
            {/* OAuth Buttons: GitHub & GitLab */}
            <div className="grid grid-cols-2 gap-2.5 mt-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOAuth("github")}
                disabled={isSubmitting}
                className="w-full h-10 border-primary/30 bg-card hover:bg-primary/10 text-white font-medium text-xs gap-2 transition-all shadow-sm"
              >
                <Github size={16} />
                <span>GitHub</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={() => handleOAuth("gitlab")}
                disabled={isSubmitting}
                className="w-full h-10 border-primary/30 bg-card hover:bg-primary/10 text-white font-medium text-xs gap-2 transition-all shadow-sm"
              >
                <svg className="w-4 h-4 fill-[#FC6D26]" viewBox="0 0 24 24">
                  <path d="m23.6 9.57-1.12-3.45a1.1 1.1 0 0 0-2.1 0L19.26 9.6H4.74L3.62 6.12a1.1 1.1 0 0 0-2.1 0L.4 9.57a1.32 1.32 0 0 0 .48 1.48L12 19.38l11.12-8.33a1.32 1.32 0 0 0 .48-1.48Z" />
                </svg>
                <span>GitLab</span>
              </Button>
            </div>

            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-primary/20" />
              </div>
              <div className="relative flex justify-center text-[10px] uppercase tracking-widest font-mono text-muted-foreground">
                <span className="bg-card px-2">or with email</span>
              </div>
            </div>

            {/* Email Tabs */}
            <Tabs value={activeTab} onValueChange={(v) => {
              setActiveTab(v as "signin" | "signup");
              setValidationError(null);
              setNameError(null);
              setStudentIdError(null);
              setBatchError(null);
            }}>
              <TabsList className="grid grid-cols-2 bg-background/80 border border-primary/20 p-1 mb-4">
                <TabsTrigger value="signin" className="text-xs font-semibold data-[state=active]:bg-primary/20 data-[state=active]:text-primary">
                  Sign In
                </TabsTrigger>
                <TabsTrigger value="signup" className="text-xs font-semibold data-[state=active]:bg-primary/20 data-[state=active]:text-primary">
                  Register Account
                </TabsTrigger>
              </TabsList>

              <form onSubmit={handleEmailSubmit} className="space-y-3">
                {activeTab === "signup" && (
                  <>
                    <div className="space-y-1">
                      <Label htmlFor="auth-name" className="text-xs text-slate-300 flex items-center gap-1.5">
                        <User size={13} className="text-primary" /> Full Name <span className="text-rose-400">*</span>
                      </Label>
                      <Input
                        id="auth-name"
                        type="text"
                        placeholder="e.g. Tanvir Ahmed"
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
                        className={`bg-background/80 border-primary/30 text-xs h-9 ${
                          nameError ? "border-rose-500 focus-visible:border-rose-500" : ""
                        }`}
                        required
                      />
                      {nameError && (
                        <p className="text-[11px] text-rose-400 flex items-center gap-1">
                          <AlertCircle size={11} />
                          <span>{nameError}</span>
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label htmlFor="auth-student-id" className="text-xs text-slate-300 flex items-center gap-1.5">
                          <IdCard size={13} className="text-primary" /> Student ID <span className="text-rose-400">*</span>
                        </Label>
                        <Input
                          id="auth-student-id"
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          placeholder="e.g. 02725205101112"
                          value={studentId}
                          onChange={(e) => {
                            const raw = e.target.value;
                            const digits = raw.replace(/\D/g, "");
                            setStudentId(digits);
                            if (raw !== digits) {
                              setStudentIdError(VALIDATION_ERRORS.STUDENT_ID_DIGITS);
                            } else {
                              setStudentIdError(null);
                            }
                          }}
                          className={`bg-background/80 border-primary/30 text-xs h-9 font-mono ${
                            studentIdError ? "border-rose-500 focus-visible:border-rose-500" : ""
                          }`}
                          required
                        />
                        {studentIdError && (
                          <p className="text-[11px] text-rose-400 flex items-center gap-1">
                            <AlertCircle size={11} />
                            <span>{studentIdError}</span>
                          </p>
                        )}
                      </div>

                      <div className="space-y-1">
                        <Label htmlFor="auth-batch" className="text-xs text-slate-300 flex items-center gap-1.5">
                          <GraduationCap size={13} className="text-primary" /> Batch <span className="text-rose-400">*</span>
                        </Label>
                        <Input
                          id="auth-batch"
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          maxLength={3}
                          placeholder="e.g. 60"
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
                          className={`bg-background/80 border-primary/30 text-xs h-9 font-mono ${
                            batchError ? "border-rose-500 focus-visible:border-rose-500" : ""
                          }`}
                          required
                        />
                        {batchError && (
                          <p className="text-[11px] text-rose-400 flex items-center gap-1">
                            <AlertCircle size={11} />
                            <span>{batchError}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="auth-dept" className="text-xs text-slate-300 flex items-center gap-1.5">
                        <Building2 size={13} className="text-primary" /> Academic Department <span className="text-rose-400">*</span>
                      </Label>
                      <select
                        id="auth-dept"
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="w-full h-9 bg-background/80 border border-primary/30 rounded-lg px-2.5 text-xs text-foreground outline-none focus:border-primary"
                        required
                      >
                        {UNIVERSITY_DEPARTMENTS.map((dept) => (
                          <option key={dept} value={dept} className="bg-card text-foreground">
                            {dept}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="auth-github" className="text-xs text-slate-300 flex items-center gap-1.5">
                        <Github size={13} className="text-primary" /> GitHub Username <span className="text-rose-400">*</span>
                      </Label>
                      <Input
                        id="auth-github"
                        type="text"
                        placeholder="e.g. mdsiaofficial"
                        value={githubUsername}
                        onChange={(e) => setGithubUsername(e.target.value)}
                        className="bg-background/80 border-primary/30 text-xs h-9 font-mono"
                        required
                      />
                    </div>
                  </>
                )}

                <div className="space-y-1">
                  <Label htmlFor="auth-email" className="text-xs text-slate-300 flex items-center gap-1.5">
                    <Mail size={13} className="text-primary" /> Email Address <span className="text-rose-400">*</span>
                  </Label>
                  <Input
                    id="auth-email"
                    type="email"
                    placeholder="you@cityuniversity.edu.bd"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bg-background/80 border-primary/30 text-xs h-9"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="auth-pwd" className="text-xs text-slate-300 flex items-center gap-1.5">
                    <Lock size={13} className="text-primary" /> Password <span className="text-rose-400">*</span>
                  </Label>
                  <Input
                    id="auth-pwd"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-background/80 border-primary/30 text-xs h-9"
                    required
                  />
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold h-10 text-xs tracking-wider neon-button mt-3"
                >
                  {isSubmitting ? (
                    <>
                      <Spinner className="size-4 mr-2" />
                      <span>Validating & Processing...</span>
                    </>
                  ) : activeTab === "signin" ? (
                    "Sign In"
                  ) : (
                    "Complete Registration"
                  )}
                </Button>
              </form>
            </Tabs>

            {/* Quick Demo Logins for Fast Local Testing (Development Only) */}
            {process.env.NODE_ENV === "development" && (
              <div className="mt-4 pt-3 border-t border-primary/20 text-center">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono mb-2">
                  Instant Test Profiles (Local Dev)
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleDemoLogin("contributor")}
                    className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 transition-all flex items-center justify-center gap-1.5"
                  >
                    <User size={13} /> Demo Contributor
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDemoLogin("admin")}
                    className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary border border-primary/30 transition-all flex items-center justify-center gap-1.5"
                  >
                    <ShieldCheck size={13} /> Demo Admin
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
