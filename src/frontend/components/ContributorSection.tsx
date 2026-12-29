"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import Link from "next/link";
import { ExternalLink, ChevronLeft, ChevronRight, Users } from "lucide-react";
import { Button } from "@/frontend/components/ui/button";

interface Contributor {
  id: string;
  name: string;
  githubHandle: string;
  avatarUrl: string;
  batch: string;
  department: string;
  profileUrl: string;
  contributions?: number;
}

const DEFAULT_CONTRIBUTORS: Contributor[] = [
  {
    id: "c-1",
    name: "Md Shoriful Islam Ashiq",
    githubHandle: "mdsiaofficial",
    avatarUrl: "https://avatars.githubusercontent.com/u/22385106?v=4",
    batch: "Batch 60",
    department: "Computer Science and Engineering",
    profileUrl: "/mdsiaofficial",
    contributions: 52,
  },
  {
    id: "c-2",
    name: "Md. Anisur Rahman Anik",
    githubHandle: "anik-oss",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
    batch: "Batch 61",
    department: "Computer Science and Engineering",
    profileUrl: "/anik-oss",
    contributions: 24,
  },
  {
    id: "c-3",
    name: "MD. Tahsin Ferdous",
    githubHandle: "tahsin-ferdous",
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
    batch: "Batch 61",
    department: "Computer Science and Engineering",
    profileUrl: "/tahsin-ferdous",
    contributions: 19,
  },
  {
    id: "c-4",
    name: "Rifat Mahmud",
    githubHandle: "rifat-oss",
    avatarUrl: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=200&q=80",
    batch: "Batch 56",
    department: "Computer Science and Engineering",
    profileUrl: "/rifat-oss",
    contributions: 18,
  },
  {
    id: "c-5",
    name: "Tanvir Ahmed",
    githubHandle: "tanvir-dev",
    avatarUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80",
    batch: "Batch 54",
    department: "Computer Science and Engineering",
    profileUrl: "/tanvir-dev",
    contributions: 15,
  },
  {
    id: "c-6",
    name: "Foysal Ahammed Sami",
    githubHandle: "sami-oss",
    avatarUrl: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=200&q=80",
    batch: "Batch 62",
    department: "Computer Science and Engineering",
    profileUrl: "/sami-oss",
    contributions: 12,
  },
  {
    id: "c-7",
    name: "Rahul Roy Nipon",
    githubHandle: "rahul-roy",
    avatarUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&q=80",
    batch: "Batch 63",
    department: "Computer Science and Engineering",
    profileUrl: "/rahul-roy",
    contributions: 10,
  },
];

export function ContributorSection() {
  const [contributors, setContributors] = useState<Contributor[]>(DEFAULT_CONTRIBUTORS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/contributors");
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            setContributors(data);
          }
        }
      } catch (err) {
        console.debug("Failed to fetch contributors from API, using defaults:", err);
      }
    }
    load();
  }, []);

  const total = contributors.length;

  const handleNext = useCallback(() => {
    if (total === 0) return;
    setCurrentIndex((prev) => (prev + 1) % total);
  }, [total]);

  const handlePrev = useCallback(() => {
    if (total === 0) return;
    setCurrentIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  // Auto-rotation every 3.5 seconds
  useEffect(() => {
    if (isPaused || total <= 1) return;

    timerRef.current = setInterval(() => {
      handleNext();
    }, 3500);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPaused, total, handleNext]);

  return (
    <section className="py-24 bg-background/60 relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-primary/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="container relative z-10">
        {/* Section Header: Title must be an external link directing to official repository */}
        <div className="max-w-3xl mx-auto text-center mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary/10 border border-primary/30 rounded-full text-primary text-xs font-bold tracking-wider mb-4">
            <Users size={14} />
            <span>OPEN SOURCE BUILDERS</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-4">
            <span>The Builders of </span>
            <span className="text-primary">OSSCCU</span>
          </h2>

          <p className="text-foreground/75 text-sm sm:text-base leading-relaxed">
            The community engineers driving open innovation across City University by committing code,
            authoring tools, and reviewing platform contributions.
          </p>
        </div>

        {/* 3D Focused Carousel Viewport */}
        <div
          className="relative max-w-4xl mx-auto h-[340px] flex items-center justify-center [perspective:1200px]"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {contributors.map((c, i) => {
            // Normalized circular distance from currentIndex
            let dist = (i - currentIndex + total) % total;
            if (dist > total / 2) dist -= total;

            const isCenter = dist === 0;
            const isLeft = dist === -1;
            const isRight = dist === 1;
            const isFarLeft = dist === -2;
            const isFarRight = dist === 2;
            const isVisible = Math.abs(dist) <= 2;

            if (!isVisible) return null;

            // Compute 3D transformation properties
            let translateX = 0;
            let rotateY = 0;
            let scale = 1;
            let opacity = 0;
            let zIndex = 1;

            if (isCenter) {
              translateX = 0;
              rotateY = 0;
              scale = 1.15;
              opacity = 1;
              zIndex = 30;
            } else if (isLeft) {
              translateX = -170;
              rotateY = 25;
              scale = 0.88;
              opacity = 0.4;
              zIndex = 15;
            } else if (isRight) {
              translateX = 170;
              rotateY = -25;
              scale = 0.88;
              opacity = 0.4;
              zIndex = 15;
            } else if (isFarLeft) {
              translateX = -280;
              rotateY = 35;
              scale = 0.7;
              opacity = 0.15;
              zIndex = 5;
            } else if (isFarRight) {
              translateX = 280;
              rotateY = -35;
              scale = 0.7;
              opacity = 0.15;
              zIndex = 5;
            }

            return (
              <div
                key={c.id}
                onClick={() => !isCenter && setCurrentIndex(i)}
                style={{
                  transform: `translateX(${translateX}px) scale(${scale}) rotateY(${rotateY}deg)`,
                  opacity,
                  zIndex,
                  transition: "transform 0.5s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.5s ease",
                }}
                className={`absolute flex flex-col items-center justify-center cursor-pointer select-none ${
                  isCenter ? "cursor-default pointer-events-auto" : "hover:opacity-60"
                }`}
              >
                {/* Zero Box Container: Pure round avatar circle with cyber glow */}
                <div className="relative">
                  <div
                    className={`rounded-full overflow-hidden transition-all duration-5 bg-slate-900 ${
                      isCenter
                        ? "w-28 h-28 sm:w-36 sm:h-36 border-2 border-primary shadow-[0_0_35px_rgba(0,217,255,0.4)]"
                        : "w-24 h-24 sm:w-28 sm:h-28 border border-primary/30 shadow-[0_0_15px_rgba(0,217,255,0.15)]"
                    }`}
                  >
                    <img
                      src={c.avatarUrl}
                      alt={c.name}
                      className="w-full h-full object-cover pointer-events-none"
                    />
                  </div>
                </div>

                {/* Focused Details: Name, Batch, and Profile Link fade DOWN smoothly from behind avatar */}
                <div
                  style={{
                    transition: "all 0.45s cubic-bezier(0.16, 1, 0.3, 1)",
                    opacity: isCenter ? 1 : 0,
                    transform: isCenter ? "translateY(0)" : "translateY(-12px)",
                    pointerEvents: isCenter ? "auto" : "none",
                  }}
                  className="mt-3.5 text-center flex flex-col items-center max-w-[220px]"
                >
                  <h4 className="text-base sm:text-lg font-bold text-white tracking-wide truncate w-full">
                    {c.name}
                  </h4>
                  <p className="text-xs text-muted-foreground font-mono mt-0.5 truncate w-full">
                    {c.batch}
                  </p>
                  <Link
                    href={c.profileUrl}
                    className="inline-flex items-center gap-1.5 text-xs text-primary hover:text-white font-semibold mt-2 px-3 py-1 rounded-full bg-primary/10 hover:bg-primary/20 border border-primary/30 transition-all font-mono shadow-sm"
                  >
                    <span>View Profile</span>
                    <ExternalLink size={11} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Carousel Navigation & Indicators */}
        <div className="flex items-center justify-center gap-4 mt-8">
          <Button
            variant="outline"
            size="icon"
            onClick={handlePrev}
            className="rounded-full w-9 h-9 border-primary/30 hover:bg-primary/15 text-primary"
            title="Previous contributor"
          >
            <ChevronLeft size={18} />
          </Button>

          {/* Dots Indicator */}
          <div className="flex items-center gap-1.5">
            {contributors.map((_, dotIdx) => (
              <button
                key={dotIdx}
                type="button"
                onClick={() => setCurrentIndex(dotIdx)}
                className={`transition-all rounded-full ${
                  dotIdx === currentIndex
                    ? "w-6 h-2 bg-primary shadow-[0_0_10px_rgba(0,217,255,0.5)]"
                    : "w-2 h-2 bg-slate-700 hover:bg-slate-500"
                }`}
                title={`Go to slide ${dotIdx + 1}`}
              />
            ))}
          </div>

          <Button
            variant="outline"
            size="icon"
            onClick={handleNext}
            className="rounded-full w-9 h-9 border-primary/30 hover:bg-primary/15 text-primary"
            title="Next contributor"
          >
            <ChevronRight size={18} />
          </Button>
        </div>

        {/* Callout Block: Dedicated Contribute CTA */}
        <div className="max-w-3xl mx-auto mt-14 p-6 sm:p-7 rounded-2xl bg-slate-900/80 border border-primary/20 backdrop-blur-md flex flex-col sm:flex-row items-center justify-between gap-5 shadow-[0_4px_25px_rgba(0,0,0,0.3)]">
          <p className="text-sm sm:text-base text-foreground/85 font-medium text-center sm:text-left leading-relaxed">
            Want to contribute to OSSCCU? We welcome open-source builders of all experience levels.
          </p>
          <a
            href="https://github.com/ossccu/ossccu-website"
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 shadow-[0_0_20px_rgba(0,217,255,0.3)] transition-all cursor-pointer"
          >
            <span>Contribute Here</span>
            <ExternalLink size={15} />
          </a>
        </div>
      </div>
    </section>
  );
}
