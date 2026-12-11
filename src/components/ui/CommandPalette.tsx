"use client";

import React, { useEffect, useState, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  FileText,
  Mail,
  Sun,
  Moon,
  Sparkles,
  Volume2,
  VolumeX,
  Compass,
  ArrowUpRight,
  Check,
  X,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { carouselPlaceholderProjects } from "@/data/carouselProjects";
import { profile } from "@/data/profile";
import { isSoundEnabled, toggleSound, playSoftClick } from "@/lib/tactileSound";

interface CommandAction {
  id: string;
  label: string;
  hint: string;
  group: "Navigate" | "Actions" | "Flagship Work";
  icon: React.ReactNode;
  run: () => void;
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [soundOn, setSoundOn] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const router = useRouter();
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
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && (e.key === "k" || e.key === "K")) {
        e.preventDefault();
        playSoftClick();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape" && open) {
        e.preventDefault();
        setOpen(false);
      }
    };
    const onCustomOpen = () => {
      playSoftClick();
      setOpen(true);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("open-command-palette", onCustomOpen);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("open-command-palette", onCustomOpen);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setSelectedIndex(0);
      const t = setTimeout(() => inputRef.current?.focus(), 40);
      return () => clearTimeout(t);
    }
  }, [open]);

  const jumpTo = (hash: string) => {
    setOpen(false);
    playSoftClick();
    if (window.location.pathname !== "/") {
      router.push(`/${hash}`);
      return;
    }
    const id = hash.replace("#", "");
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (!id) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const actions: CommandAction[] = useMemo(
    () => [
      {
        id: "open-resume",
        label: "Open Resume / CV Modal",
        hint: "PDF & ATS View",
        group: "Actions",
        icon: <FileText className="h-4 w-4 text-[var(--accent)]" />,
        run: () => {
          setOpen(false);
          playSoftClick();
          window.dispatchEvent(new CustomEvent("open-resume-modal"));
        },
      },
      {
        id: "copy-email",
        label: copiedEmail ? "Copied Email Address" : "Copy Direct Email",
        hint: profile.email,
        group: "Actions",
        icon: copiedEmail ? (
          <Check className="h-4 w-4 text-emerald-500" />
        ) : (
          <Mail className="h-4 w-4 text-[var(--accent)]" />
        ),
        run: () => {
          navigator.clipboard?.writeText(profile.email);
          setCopiedEmail(true);
          playSoftClick();
          setTimeout(() => {
            setCopiedEmail(false);
            setOpen(false);
          }, 650);
        },
      },
      {
        id: "toggle-theme",
        label:
          theme === "dark"
            ? "Switch to Petrichor Light Mode"
            : "Switch to Obsidian Dark Mode",
        hint: "Theme Realm",
        group: "Actions",
        icon:
          theme === "dark" ? (
            <Sun className="h-4 w-4 text-amber-400" />
          ) : (
            <Moon className="h-4 w-4 text-emerald-700" />
          ),
        run: () => {
          setOpen(false);
          toggleTheme({ x: window.innerWidth / 2, y: 40 });
        },
      },
      {
        id: "toggle-sound",
        label: soundOn ? "Mute Tactile Soundscape" : "Enable Tactile Soundscape",
        hint: soundOn ? "Audio On" : "Muted",
        group: "Actions",
        icon: soundOn ? (
          <Volume2 className="h-4 w-4 text-[var(--accent)]" />
        ) : (
          <VolumeX className="h-4 w-4 text-[var(--fg-muted)]" />
        ),
        run: () => {
          toggleSound();
        },
      },
      {
        id: "open-sprout",
        label: "Ask Sprout AI Companion",
        hint: "Portfolio Q&A",
        group: "Actions",
        icon: <Sparkles className="h-4 w-4 text-emerald-500" />,
        run: () => {
          setOpen(false);
          playSoftClick();
          window.dispatchEvent(new CustomEvent("open-sprout-ai"));
        },
      },
      {
        id: "nav-story",
        label: "Jump to Human Story",
        hint: "Act 02",
        group: "Navigate",
        icon: <Compass className="h-4 w-4 text-[var(--fg-muted)]" />,
        run: () => jumpTo("#story"),
      },
      {
        id: "nav-craft",
        label: "Jump to Zero-Gravity Tool Tray",
        hint: "Act 02B · Logos",
        group: "Navigate",
        icon: <Compass className="h-4 w-4 text-[var(--fg-muted)]" />,
        run: () => jumpTo("#craft"),
      },
      {
        id: "nav-work",
        label: "Jump to Selected Work Deck",
        hint: "Act 03",
        group: "Navigate",
        icon: <Compass className="h-4 w-4 text-[var(--fg-muted)]" />,
        run: () => jumpTo("#work"),
      },
      {
        id: "nav-about",
        label: "Jump to Milestones & Keepsakes",
        hint: "Act 04",
        group: "Navigate",
        icon: <Compass className="h-4 w-4 text-[var(--fg-muted)]" />,
        run: () => jumpTo("#about"),
      },
      {
        id: "nav-contact",
        label: "Jump to Postcard & Contact",
        hint: "Act 06",
        group: "Navigate",
        icon: <Compass className="h-4 w-4 text-[var(--fg-muted)]" />,
        run: () => jumpTo("#contact"),
      },
      ...carouselPlaceholderProjects.map((p) => ({
        id: `proj-${p.id}`,
        label: p.title,
        hint: `${p.category} · ${p.year}`,
        group: "Flagship Work" as const,
        icon: <ArrowUpRight className="h-4 w-4 text-[var(--accent)]" />,
        run: () => {
          setOpen(false);
          playSoftClick();
          router.push(`/projects/${p.slug}`);
        },
      })),
    ],
    [copiedEmail, theme, soundOn, toggleTheme, router]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.hint.toLowerCase().includes(q) ||
        a.group.toLowerCase().includes(q)
    );
  }, [actions, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!filtered.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % filtered.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      filtered[selectedIndex]?.run();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[99990] flex items-start justify-center pt-[12vh] px-4 bg-black/55 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Quick Command Palette"
          onClick={() => setOpen(false)}
        >
          <motion.div
            data-lenis-prevent
            initial={{ opacity: 0, y: -16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
          >
            {/* Search Input Header */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border)] bg-[var(--bg)]">
              <Search className="h-4 w-4 text-[var(--fg-muted)] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="Jump to project, open resume, toggle theme or audio..."
                className="w-full bg-transparent text-sm text-[var(--fg)] placeholder:text-[var(--fg-subtle)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close command palette"
                className="p-1.5 rounded-lg text-[var(--fg-muted)] hover:text-[var(--fg)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Action List */}
            <div className="max-h-[55vh] overflow-y-auto divide-y divide-[var(--border)]">
              {filtered.length === 0 ? (
                <div className="px-5 py-10 text-center font-mono text-xs text-[var(--fg-muted)]">
                  No matching commands found.
                </div>
              ) : (
                filtered.map((item, idx) => {
                  const active = idx === selectedIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={() => item.run()}
                      className={`w-full flex items-center justify-between gap-3 px-4 py-3 text-left transition-colors cursor-pointer ${
                        active ? "bg-[var(--bg)]" : "hover:bg-[var(--bg)]/60"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="shrink-0">{item.icon}</span>
                        <span className="font-sans text-sm font-medium text-[var(--fg)] truncate">
                          {item.label}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--fg-muted)] shrink-0">
                        {item.hint}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            {/* Keyboard Hint Footer */}
            <div className="px-4 py-2.5 border-t border-[var(--border)] bg-[var(--bg)] flex items-center justify-between font-mono text-[10px] text-[var(--fg-subtle)]">
              <span>↑↓ Navigate · ↵ Select</span>
              <span>ESC to close</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default CommandPalette;
