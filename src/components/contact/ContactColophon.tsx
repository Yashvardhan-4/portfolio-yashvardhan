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
import { FooterBloom } from "./FooterBloom";
import { useTheme } from "@/context/ThemeContext";
import { PaperPlaneGlobe } from "./PaperPlaneGlobe";
import { MagneticDock, DockActionItem } from "@/components/ui/MagneticDock";
import { useChapterJump } from "@/components/providers/SmoothScrollProvider";
import { ElasticDivider } from "@/components/ui/ElasticDivider";

const FOOTER_STARS = Array.from({ length: 28 }, (_, i) => ({
  left: `${(i * 37.13 + 7) % 96 + 2}%`,
  top: `${(i * 19.7 + 4) % 52 + 2}%`,
  size: i % 5 === 0 ? 2 : 1.5,
  opacity: i % 4 === 0 ? 0.6 : i % 2 === 0 ? 0.4 : 0.25,
}));

const FOOTER_FIREFLIES = Array.from({ length: 18 }, (_, i) => ({
  left: `${(i * 29.4 + 5) % 94 + 3}%`,
  bottom: `${6 + ((i * 17.3) % 54)}%`,
  delay: `${-(i * 0.72).toFixed(2)}s`,
  duration: `${6.5 + (i % 5) * 1.4}s`,
  warm: i % 3 !== 0,
}));

export function ContactColophon() {
  const footer = React.useRef<HTMLElement>(null);
  const { theme } = useTheme();
  const jump = useChapterJump();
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
      label: "LeetCode (371+ Solved)",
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
      onClick: () => jump("hero"),
    },
  ];

  return (
    <footer
      ref={footer}
      id="contact"
      tabIndex={-1}
      data-chapter=""
      aria-label="Contact Globe and Channels"
      className="relative w-full bg-[var(--bg)] overflow-x-clip min-h-[calc(100dvh-96px)] flex flex-col justify-between pb-8 sm:pb-12 transition-colors duration-300"
    >
      <FooterBloom target={footer} light={theme === "light"} />

      {/* Bespoke Sahyadri Footer Horizon: Watercolor Golden Hour (Light) & Moonlit Ghats (Dark) */}
      <div
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
        aria-hidden="true"
      >
        {theme === "light" ? (
          <>
            <img
              src="/images/footer-horizon-day.webp"
              alt=""
              width={1600}
              height={900}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover object-bottom opacity-[0.68]"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(to bottom, var(--bg) 0%, var(--bg) 12%, color-mix(in srgb, var(--bg) 65%, transparent) 34%, transparent 60%, transparent 88%, color-mix(in srgb, var(--bg) 55%, transparent) 100%)",
              }}
            />
            {/* Gentle drifting golden sunlit pollen motes */}
            {FOOTER_FIREFLIES.slice(0, 12).map((mote, idx) => (
              <span
                key={`mote-${idx}`}
                className="footer-firefly absolute h-[3px] w-[3px] rounded-full"
                style={{
                  left: mote.left,
                  bottom: mote.bottom,
                  backgroundColor: mote.warm ? "#d97706" : "#4f7a65",
                  boxShadow: mote.warm
                    ? "0 0 8px 2px rgba(217, 119, 6, 0.35)"
                    : "0 0 7px 1px rgba(79, 122, 101, 0.28)",
                  animationDelay: mote.delay,
                  animationDuration: mote.duration,
                }}
              />
            ))}
          </>
        ) : (
          <>
            <img
              src="/images/footer-horizon-night.webp"
              alt=""
              width={1600}
              height={900}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover object-bottom opacity-[0.78]"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(to bottom, var(--bg) 0%, var(--bg) 10%, color-mix(in srgb, var(--bg) 55%, transparent) 32%, transparent 58%, transparent 86%, color-mix(in srgb, var(--bg) 62%, transparent) 100%)",
              }}
            />
            {FOOTER_STARS.map((star, idx) => (
              <span
                key={`star-${idx}`}
                className="absolute rounded-full bg-[#e9d5ff]"
                style={{
                  left: star.left,
                  top: star.top,
                  width: `${star.size}px`,
                  height: `${star.size}px`,
                  opacity: star.opacity,
                }}
              />
            ))}
            {FOOTER_FIREFLIES.map((fly, idx) => (
              <span
                key={`fly-${idx}`}
                className="footer-firefly absolute h-[3px] w-[3px] rounded-full"
                style={{
                  left: fly.left,
                  bottom: fly.bottom,
                  backgroundColor: fly.warm ? "#fde68a" : "#d8b4fe",
                  boxShadow: fly.warm
                    ? "0 0 8px 2px rgba(251, 191, 36, 0.55)"
                    : "0 0 8px 2px rgba(192, 132, 252, 0.5)",
                  animationDelay: fly.delay,
                  animationDuration: fly.duration,
                }}
              />
            ))}
          </>
        )}

        {/* Closing Editorial Colophon Watermark */}
        <div
          className={`absolute inset-x-0 bottom-20 sm:bottom-24 flex flex-col items-center justify-end text-center ${
            theme === "light" ? "opacity-[0.075]" : "opacity-[0.055]"
          }`}
        >
          <span className="font-serif italic text-[clamp(2.75rem,9vw,7.5rem)] leading-[0.88] tracking-[-0.03em] text-[var(--fg)] whitespace-nowrap">
            Yashvardhan Borude
          </span>
          <span className="mt-2 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.28em] text-[var(--fg)]">
            18.52° N · 73.85° E · Pune
          </span>
        </div>
      </div>

      {/* Elastic Silk Arch Boundary overlapping bottom of Milestones seamlessly */}
      <ElasticDivider fill="var(--bg)" className="-mt-10 sm:-mt-16 relative z-20" />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-12 flex flex-col justify-between flex-grow pt-3">
        {/* Main Centerpiece: Paper Plane 3D Globe Composer */}
        <div className="my-auto py-4">
          <PaperPlaneGlobe />
        </div>

        {/* Bottom Status Bar + Magnetic Magic-UI Style Footer Dock */}
        <div className="mt-4 space-y-4 pb-2">
          <div className="max-w-5xl mx-auto pb-3 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] text-[var(--fg-muted)] border-b border-[var(--border)]/70">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)] animate-pulse" />
              <span className="text-[var(--fg)]">
                Open to internships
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

          <div className="max-w-5xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-4">
            <p className="order-2 lg:order-1 font-mono text-[11px] text-[var(--fg)] font-medium whitespace-nowrap">
              &copy; {new Date().getFullYear()} Yashvardhan Borude
            </p>

            <div className="order-1 lg:order-2">
              <MagneticDock items={dockItems} />
            </div>

            <div className="order-3 font-mono text-[10px] uppercase tracking-wider text-[var(--fg-subtle)] whitespace-nowrap">
              PCCOE Pune
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default ContactColophon;
