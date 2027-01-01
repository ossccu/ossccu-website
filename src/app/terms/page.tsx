import Link from "next/link";
import { Navbar } from "@/frontend/components/Navbar";
import { Footer } from "@/frontend/components/Footer";
import { FileText, CheckCircle2, AlertTriangle, Scale } from "lucide-react";

export const metadata = {
  title: "Terms of Use",
  description:
    "Community guidelines and terms of use for the Open Source Software Community at City University (OSSCCU) platform.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary selection:text-primary-foreground">
      <Navbar />

      <main className="flex-1 container py-14 sm:py-20 max-w-4xl">
        <div className="mb-10 text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-secondary/15 border border-secondary/35 rounded-full text-secondary text-xs font-bold tracking-wider mb-4">
            <FileText size={14} />
            <span>COMMUNITY GUIDELINES</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-3">
            Terms of <span className="text-secondary">Use</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground font-mono">
            Last updated: January 2027
          </p>
        </div>

        <div className="space-y-6 text-sm text-foreground/80 leading-relaxed">
          <section className="bg-card/70 border border-primary/20 rounded-2xl p-6 sm:p-7">
            <h2 className="text-lg font-bold text-white mb-2">1. Eligibility &amp; Accounts</h2>
            <p>
              By creating an account on OSSCCU, you agree to provide accurate registration
              information (including your real name, valid City University Student ID, batch number,
              department, and GitHub username). One account is permitted per student.
            </p>
          </section>

          <section className="bg-card/70 border border-primary/20 rounded-2xl p-6 sm:p-7">
            <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
              <CheckCircle2 size={17} className="text-emerald-400" />
              <span>2. Project Submissions</span>
            </h2>
            <ul className="list-disc pl-5 space-y-1.5 text-foreground/75">
              <li>Submit only open-source projects you authored, maintain, or meaningfully contributed to with proper attribution.</li>
              <li>Ensure linked repositories and live demos are safe, functional, and free of malicious code or copyrighted assets you lack permission to share.</li>
              <li>Include clear descriptions and relevant tech stack tags to help fellow students learn from your work.</li>
              <li>All submissions go through moderator review before appearing on the public showcase.</li>
            </ul>
          </section>

          <section className="bg-card/70 border border-primary/20 rounded-2xl p-6 sm:p-7">
            <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
              <AlertTriangle size={17} className="text-amber-400" />
              <span>3. Prohibited Conduct</span>
            </h2>
            <ul className="list-disc pl-5 space-y-1.5 text-foreground/75">
              <li>Plagiarism, impersonating other students or committee members, or submitting fake credentials.</li>
              <li>Spam, abusive language, harassment, or offensive media/content.</li>
              <li>Attempting to probe, exploit, or bypass authentication, privacy, or moderation controls.</li>
            </ul>
          </section>

          <section className="bg-card/70 border border-primary/20 rounded-2xl p-6 sm:p-7">
            <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
              <Scale size={17} className="text-primary" />
              <span>4. Moderation &amp; Enforcement</span>
            </h2>
            <p>
              OSSCCU administrators and the Convenor Committee reserve the right to approve, reject
              (with feedback), edit metadata, or remove any project or account that violates these
              Terms or our community standards.
            </p>
          </section>

          <section className="bg-card/70 border border-primary/20 rounded-2xl p-6 sm:p-7">
            <h2 className="text-lg font-bold text-white mb-2">5. Related Policies &amp; Contact</h2>
            <p>
              Please also review our{" "}
              <Link href="/privacy" className="text-primary hover:underline font-medium">
                Privacy Policy
              </Link>
              . Questions or appeals can be submitted via our{" "}
              <Link href="/contact" className="text-primary hover:underline font-medium">
                Contact page
              </Link>
              .
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
