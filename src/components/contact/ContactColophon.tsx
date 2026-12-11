"use client";

import React, { useState, useEffect } from "react";
import {
  Github,
  Linkedin,
  Terminal,
  Code2,
  ArrowUp,
  MapPin,
  Clock,
  Mail,
  Sparkles,
  FileText,
} from "lucide-react";
import { profile } from "@/data/profile";
import { PaperPlaneGlobe } from "./PaperPlaneGlobe";
import { MagneticDock, DockActionItem } from "@/components/ui/MagneticDock";
import { ScrollVelocity } from "@/components/ui/ScrollVelocity";
import { ElasticDivider } from "@/components/ui/ElasticDivider";
import { useTheme } from "@/context/ThemeContext";

export function ContactColophon() {
  const { theme } = useTheme();
  const isLight = theme === "light";
  const [currentTime, setCurrentTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString("en-US", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const dockItems: DockActionItem[] = [
    {
      id: "dock-resume",
      label: "Resume / CV PDF",
      icon: <FileText className="h-4 w-4" />,
      onClick: () => window.dispatchEvent(new CustomEvent("open-resume-modal")),
    },
    {
      id: "dock-linkedin",
      label: "LinkedIn",
      icon: <Linkedin className="h-4 w-4" />,
      href: profile.linkedin,
      external: true,
    },
    {
      id: "dock-github",
      label: "GitHub",
      icon: <Github className="h-4 w-4" />,
      href: profile.github,
      external: true,
    },
    {
      id: "dock-leetcode",
      label: "LeetCode (600+ Solved)",
      icon: <Code2 className="h-4 w-4" />,
      href: profile.leetcode,
      external: true,
    },
    {
      id: "dock-codeforces",
      label: "Codeforces",
      icon: <Terminal className="h-4 w-4" />,
      href: profile.codeforces,
      external: true,
    },
    {
      id: "dock-email",
      label: "Email Yashvardhan",
      icon: <Mail className="h-4 w-4" />,
      href: `mailto:${profile.email}`,
    },
    {
      id: "dock-replay",
      label: "Replay Intro (Shift+I)",
      icon: <Sparkles className="h-4 w-4" />,
      onClick: () => window.dispatchEvent(new CustomEvent("replay-preloader")),
    },
    {
      id: "dock-top",
      label: "Back to Top",
      icon: <ArrowUp className="h-4 w-4" />,
      onClick: scrollToTop,
    },
  ];

  return (
    <footer
      id="contact"
      aria-label="Contact Globe and Channels"
      className="relative w-full bg-[var(--bg)] overflow-x-clip min-h-[100dvh] flex flex-col justify-between pb-6 sm:pb-8 transition-colors duration-300"
    >
      {/* Elastic Silk Arch Boundary overlapping bottom of Milestones seamlessly */}
      <ElasticDivider fill="var(--bg)" className="-mt-10 sm:-mt-16 relative z-20" />

      {/* Studio Ghibli Animated Rain Puddle Backdrop (Strictly Light Mode) */}
      {isLight && (
        <div
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
          aria-hidden="true"
        >
          <div
            className="absolute inset-0 w-full h-full bg-cover bg-bottom opacity-20 mix-blend-multiply contrast-[1.12] brightness-[1.02]"
            style={{
              backgroundImage: `url('/images/ghibli-rain-puddle-ripples.gif')`,
              imageRendering: "-webkit-optimize-contrast",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to bottom, var(--bg) 0%, var(--bg) 9%, color-mix(in srgb, var(--bg) 68%, transparent) 24%, transparent 48%, transparent 74%, var(--bg) 100%)",
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[var(--bg)]/80 via-transparent to-[var(--bg)]/80" />
        </div>
      )}

      {/* Subtle Giant Velocity Wordmark Marquee Behind Footer Content */}
      <div
        className="pointer-events-none select-none absolute inset-x-0 bottom-14 z-0 overflow-hidden opacity-[0.06]"
        aria-hidden="true"
      >
        <ScrollVelocity
          texts={["YASHVARDHAN BORUDE  ·  OPEN FOR INTERNSHIPS  ·  SAY HELLO  · "]}
          velocity={36}
          skewWithVelocity={4}
          numCopies={4}
          className="font-display font-black text-[9vw] tracking-tight uppercase text-[var(--fg)] leading-none"
        />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-12 flex flex-col justify-between flex-grow pt-4 sm:pt-8">
        {/* Main Centerpiece: Paper Plane 3D Globe Composer */}
        <div className="my-auto py-4 sm:py-8">
          <PaperPlaneGlobe />
        </div>

        {/* Bottom Status Bar + Magnetic Magic-UI Style Footer Dock */}
        <div className="mt-6 space-y-5">
          <div className="max-w-5xl mx-auto pb-3 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] text-[var(--fg-muted)] border-b border-[var(--border)]/70">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)] animate-pulse" />
              <span className="text-[var(--fg)]">
                Open to Software Engineering &amp; AI-ML Internships
              </span>
            </div>

            <div className="flex items-center gap-5">
              <div className="flex items-center gap-1.5">
                <Clock className="h-3 w-3 text-[var(--accent)]" />
                <span className="text-[var(--fg)] tabular-nums">
                  {currentTime || "Live IST"}
                </span>
                <span>IST</span>
              </div>

              <div className="flex items-center gap-1.5">
                <MapPin className="h-3 w-3 text-[var(--accent)]" />
                <span>Pune, India</span>
              </div>
            </div>
          </div>

          <div className="max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-4">
            <p className="order-2 lg:order-1 font-mono text-[11px] text-[var(--fg)] font-medium whitespace-nowrap">
              &copy; {new Date().getFullYear()} Yashvardhan Borude
            </p>

            <div className="order-1 lg:order-2">
              <MagneticDock items={dockItems} />
            </div>

            <div className="order-3 font-mono text-[10px] uppercase tracking-wider text-[var(--fg-subtle)] whitespace-nowrap">
              PCCOE Pune · 8.86 CGPA
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default ContactColophon;
