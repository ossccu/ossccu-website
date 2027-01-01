import Link from "next/link";
import { Navbar } from "@/frontend/components/Navbar";
import { Footer } from "@/frontend/components/Footer";
import { ShieldCheck, Lock, Cookie, Trash2, Mail } from "lucide-react";

export const metadata = {
  title: "Privacy Policy",
  description:
    "How the Open Source Software Community at City University (OSSCCU) collects, protects, and uses member data.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary selection:text-primary-foreground">
      <Navbar />

      <main className="flex-1 container py-14 sm:py-20 max-w-4xl">
        <div className="mb-10 text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary/10 border border-primary/30 rounded-full text-primary text-xs font-bold tracking-wider mb-4">
            <ShieldCheck size={14} />
            <span>PRIVACY &amp; DATA PROTECTION</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-3">
            Privacy <span className="text-primary">Policy</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground font-mono">
            Last updated: January 2027
          </p>
        </div>

        <div className="space-y-6 text-sm text-foreground/80 leading-relaxed">
          <section className="bg-card/70 border border-primary/20 rounded-2xl p-6 sm:p-7">
            <h2 className="text-lg font-bold text-white mb-2">1. Information We Collect</h2>
            <p className="mb-3">
              When you register on the OSSCCU platform (via Email or GitHub/GitLab OAuth), we collect:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-foreground/75">
              <li>Account information: full name, email address, and profile avatar.</li>
              <li>University information: Student ID, batch number, and academic department.</li>
              <li>Developer handles you choose to provide: GitHub, GitLab, LinkedIn, Codeforces, LeetCode, HackerRank, CodeChef, and portfolio URL.</li>
              <li>Community submissions: project titles, descriptions, repository/demo links, and optional cover images.</li>
            </ul>
          </section>

          <section className="bg-card/70 border border-primary/20 rounded-2xl p-6 sm:p-7">
            <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
              <Lock size={17} className="text-primary" />
              <span>2. Student ID Privacy</span>
            </h2>
            <p>
              Your <strong>Student ID is strictly private</strong>. It is collected solely to verify
              City University affiliation and prevent duplicate accounts. Student IDs are{" "}
              <strong>never displayed</strong> on public contributor profiles, project cards, or the
              member dashboard — they are accessible only to authorized platform administrators inside
              the Admin Console.
            </p>
          </section>

          <section className="bg-card/70 border border-primary/20 rounded-2xl p-6 sm:p-7">
            <h2 className="text-lg font-bold text-white mb-2">3. How We Use Your Information</h2>
            <ul className="list-disc pl-5 space-y-1.5 text-foreground/75">
              <li>To authenticate your account and send email verification notices.</li>
              <li>To display your public developer profile (<code className="px-1 py-0.5 rounded bg-background/80 border border-primary/20 text-primary text-xs font-mono">/[username]</code>) and approved projects.</li>
              <li>To moderate project submissions and provide constructive review feedback.</li>
              <li>To manage club events, workshops, bootcamps, and committee records.</li>
            </ul>
            <p className="mt-3">
              We do <strong>not</strong> sell, rent, or trade your personal data with third parties.
            </p>
          </section>

          <section className="bg-card/70 border border-primary/20 rounded-2xl p-6 sm:p-7">
            <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
              <Cookie size={17} className="text-primary" />
              <span>4. Cookies &amp; Analytics</span>
            </h2>
            <p>
              We use an HTTP-only session cookie named{" "}
              <code className="px-1.5 py-0.5 rounded bg-background/80 border border-primary/20 text-primary text-xs font-mono">
                ossccu_visitor_session
              </code>{" "}
              with a 30-minute expiration to prevent counting the same device repeatedly in our
              community visitor counter. We do not use third-party advertising trackers.
            </p>
          </section>

          <section className="bg-card/70 border border-primary/20 rounded-2xl p-6 sm:p-7">
            <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
              <Trash2 size={17} className="text-rose-400" />
              <span>5. Account Deletion &amp; Data Rights</span>
            </h2>
            <p>
              You can request permanent removal of your account at any time from{" "}
              <Link href="/dashboard" className="text-primary hover:underline font-medium">
                Dashboard → Account Security → Danger Zone
              </Link>
              . Once approved by an administrator, your authentication identity and profile record are
              permanently removed, releasing your email, Student ID, and GitHub handle.
            </p>
          </section>

          <section className="bg-card/70 border border-primary/20 rounded-2xl p-6 sm:p-7">
            <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
              <Mail size={17} className="text-primary" />
              <span>6. Contact</span>
            </h2>
            <p>
              If you have privacy questions or need corrections to locked university details, please
              reach out through our{" "}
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
