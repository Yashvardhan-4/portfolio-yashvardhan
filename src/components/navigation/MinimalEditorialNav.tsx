"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowUpRight, Menu, X, Volume2, VolumeX, Search } from "lucide-react";
import { AnimatedSVGUnderline } from "@/components/ui/AnimatedSVGUnderline";
import { useTheme } from "@/context/ThemeContext";
import { isSoundEnabled, toggleSound, playSoftClick } from "@/lib/tactileSound";

export function MinimalEditorialNav() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    setSoundOn(isSoundEnabled());
    const onSoundChange = (e: Event) => {
      const detail = (e as CustomEvent<{ enabled: boolean }>).detail;
      setSoundOn(Boolean(detail?.enabled));
    };
    window.addEventListener("tactile-sound-change", onSoundChange);
    return () => window.removeEventListener("tactile-sound-change", onSoundChange);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 25);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const accentColor = theme === "light" ? "#2A5741" : "#A855F7";

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? "backdrop-blur-xl border-b border-[var(--border)] shadow-[0_4px_30px_rgba(0,0,0,0.08)]"
          : "bg-transparent border-b border-transparent"
      }`}
      style={{
        backgroundColor: scrolled
          ? "color-mix(in srgb, var(--bg) 92%, transparent)"
          : "transparent",
      }}
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-16 h-16 sm:h-20 flex items-center justify-between gap-3">
        {/* Left: Clean, Small Cool Typography for Name */}
        <Link
          href="/"
          className="group flex flex-col focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent)] rounded py-1 shrink-0"
          aria-label="Yashvardhan Borude - Home"
        >
          <span className="font-display text-sm sm:text-base font-semibold tracking-[-0.02em] text-[var(--fg)] group-hover:text-[var(--accent)] transition-colors whitespace-nowrap">
            Yashvardhan Borude
          </span>
          <span className="font-mono text-[10px] text-[var(--fg-subtle)] tracking-wider uppercase whitespace-nowrap">
            Software &amp; Systems
          </span>
        </Link>

        {/* Center / Desktop Links with Animated SVG Underlines */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-4 lg:gap-8 text-xs font-mono tracking-wider text-[var(--fg-muted)] whitespace-nowrap"
        >
          <a
            href="/#work"
            className="hover:text-[var(--fg)] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent)]"
          >
            <AnimatedSVGUnderline strokeColor={accentColor}>Work</AnimatedSVGUnderline>
          </a>
          <a
            href="/#about"
            className="hover:text-[var(--fg)] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent)]"
          >
            <AnimatedSVGUnderline strokeColor={accentColor}>Milestones</AnimatedSVGUnderline>
          </a>
          <a
            href="/#contact"
            className="hover:text-[var(--fg)] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent)]"
          >
            <AnimatedSVGUnderline strokeColor={accentColor}>Contact</AnimatedSVGUnderline>
          </a>
          <button
            type="button"
            onClick={() => {
              if (typeof window !== "undefined") {
                window.dispatchEvent(new CustomEvent("open-resume-modal"));
              }
            }}
            className="hover:text-[var(--fg)] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent)] cursor-pointer text-xs font-mono tracking-wider"
          >
            <AnimatedSVGUnderline strokeColor={accentColor}>Resume</AnimatedSVGUnderline>
          </button>
          <button
            type="button"
            onClick={() => {
              if (typeof window !== "undefined") {
                window.dispatchEvent(new CustomEvent("open-sprout-ai"));
              }
            }}
            className="hover:text-[var(--fg)] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent)] flex items-center gap-1.5 cursor-pointer text-xs font-mono tracking-wider"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <AnimatedSVGUnderline strokeColor={accentColor}>Sprout AI</AnimatedSVGUnderline>
          </button>
        </nav>

        {/* Right: Quick Search (xl), Tactile Audio (xl), Theme Switcher & Direct Let's Talk CTA */}
        <div className="hidden md:flex items-center gap-2 lg:gap-2.5 shrink-0 whitespace-nowrap">
          {/* Quick Command Palette Trigger (xl+ to keep tablet 768px uncrowded) */}
          <button
            type="button"
            onClick={() => {
              playSoftClick();
              window.dispatchEvent(new CustomEvent("open-command-palette"));
            }}
            data-cursor-label="QUICK JUMP"
            aria-label="Open quick navigation palette"
            className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)]/70 text-[var(--fg-muted)] hover:text-[var(--fg)] hover:border-[var(--accent)] font-mono text-[10px] transition-colors cursor-pointer"
          >
            <Search className="h-3 w-3" />
            <span>⌘K</span>
          </button>

          {/* Opt-In Tactile Soundscape Toggle (xl+ on desktop) */}
          <button
            type="button"
            onClick={() => toggleSound()}
            data-cursor-label={soundOn ? "MUTE AUDIO" : "SOUND ON"}
            aria-label={soundOn ? "Mute tactile sound effects" : "Enable tactile sound effects"}
            title={soundOn ? "Sound On" : "Sound Off"}
            className="hidden xl:inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)]/70 text-[var(--fg-muted)] hover:text-[var(--fg)] hover:border-[var(--accent)] transition-colors cursor-pointer"
          >
            {soundOn ? <Volume2 className="h-3.5 w-3.5 text-[var(--accent)]" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>

          {/* Tactile Ghibli Petrichor Theme Switcher */}
          <button
            type="button"
            onClick={(e) => toggleTheme({ x: e.clientX, y: e.clientY })}
            data-cursor-label={theme === "dark" ? "LIGHT REALM" : "DARK REALM"}
            className={`group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-mono font-medium transition-all duration-300 active:scale-95 ${
              theme === "light"
                ? "border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] hover:border-[var(--accent)] shadow-sm"
                : "border-[#1E2430] bg-[#0E1015]/80 text-[#8E95A5] hover:border-[#A855F7] hover:text-[#EDEDEF]"
            }`}
            aria-label={`Switch to ${theme === "dark" ? "Petrichor Light Mode" : "Obsidian Dark Mode"}`}
          >
            <span className="text-xs transition-transform duration-300 group-hover:rotate-12">
              {theme === "light" ? "🌿" : "✦"}
            </span>
            <span className="tracking-wider text-[11px]">
              {theme === "light" ? "Petrichor" : "Obsidian"}
            </span>
          </button>

          <a
            href="#contact"
            className={`group hidden lg:inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-mono font-medium tracking-wider transition-all duration-300 active:scale-[0.98] ${
              theme === "light"
                ? "border-[var(--border)] bg-[var(--surface-card)] text-[var(--fg)] hover:border-[var(--accent)] hover:bg-[var(--surface-hover)] shadow-sm"
                : "border-[#1E2430] bg-[#0E1015]/80 text-[#EDEDEF] hover:border-[#A855F7]/80 hover:bg-[#A855F7]/10 shadow-[0_2px_12px_rgba(0,0,0,0.5)]"
            }`}
            aria-label="Navigate to contact section"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-nature)] animate-pulse" aria-hidden="true" />
            <span>LET&apos;S TALK</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[var(--fg-muted)] group-hover:text-[var(--accent)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>

        {/* Mobile Controls: Theme Toggle & Hamburger */}
        <div className="flex md:hidden items-center gap-2">
          <button
            type="button"
            onClick={(e) => toggleTheme({ x: e.clientX, y: e.clientY })}
            className={`flex h-10 px-3 items-center gap-1.5 rounded-xl border text-xs font-mono font-medium transition-all ${
              theme === "light"
                ? "border-[var(--border)] bg-[var(--surface)] text-[var(--fg)]"
                : "border-[#1E2430] bg-[#0E1015] text-[#EDEDEF]"
            }`}
            aria-label="Toggle theme"
          >
            <span>{theme === "light" ? "🌿" : "✦"}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-all ${
              theme === "light"
                ? "border-[#D2DBC9] bg-[#FFFFFF] text-[#17231C]"
                : "border-[#1E2430] bg-[#0E1015] text-[#EDEDEF]"
            }`}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-[var(--border)] bg-[var(--bg)]/98 px-5 py-6 backdrop-blur-2xl">
          <div className="flex flex-col gap-4 font-mono text-sm">
            <a
              href="/#work"
              onClick={() => setMobileMenuOpen(false)}
              className="text-[var(--fg-muted)] hover:text-[var(--fg)] py-1 flex items-center justify-between"
            >
              <span>Work</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[var(--fg-subtle)]" />
            </a>
            <a
              href="/#about"
              onClick={() => setMobileMenuOpen(false)}
              className="text-[var(--fg-muted)] hover:text-[var(--fg)] py-1 flex items-center justify-between"
            >
              <span>Milestones</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[var(--fg-subtle)]" />
            </a>
            <a
              href="/#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="text-[var(--fg-muted)] hover:text-[var(--fg)] py-1 flex items-center justify-between"
            >
              <span>Contact</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[var(--fg-subtle)]" />
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                if (typeof window !== "undefined") {
                  window.dispatchEvent(new CustomEvent("open-resume-modal"));
                }
              }}
              className="text-[var(--fg-muted)] hover:text-[var(--fg)] py-1 flex items-center justify-between text-left cursor-pointer"
            >
              <span>Resume / CV</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-[var(--border)]">PDF</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                if (typeof window !== "undefined") {
                  window.dispatchEvent(new CustomEvent("open-sprout-ai"));
                }
              }}
              className="text-[var(--fg-muted)] hover:text-[var(--fg)] py-1 flex items-center justify-between text-left cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Sprout AI Companion</span>
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-[var(--border)]">AI</span>
            </button>
            <a
              href="mailto:yashvardhanborude7@gmail.com"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-3 flex items-center justify-center gap-2 py-3 rounded-xl bg-[var(--fg)] text-[var(--bg)] text-xs font-semibold"
            >
              <span>Let&apos;s Talk</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

export default MinimalEditorialNav;
