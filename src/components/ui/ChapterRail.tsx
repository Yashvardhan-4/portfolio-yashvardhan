"use client";

import React, { useEffect, useState } from "react";
import { playSoftClick } from "@/lib/tactileSound";

interface ChapterNode {
  id: string;
  num: string;
  label: string;
}

const CHAPTERS: ChapterNode[] = [
  { id: "hero", num: "01", label: "Intro" },
  { id: "story", num: "02", label: "Story" },
  { id: "craft", num: "03", label: "Craft" },
  { id: "work", num: "04", label: "Work" },
  { id: "about", num: "05", label: "Milestones" },
  { id: "contact", num: "06", label: "Postcard" },
];

export function ChapterRail() {
  const [activeId, setActiveId] = useState<string>("hero");
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setPastHero(window.scrollY > window.innerHeight * 0.45);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const observers: IntersectionObserver[] = [];
    CHAPTERS.forEach(({ id }) => {
      const el = id === "hero" ? document.querySelector("main > div:first-of-type") : document.getElementById(id);
      if (!el) return;
      const io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setActiveId(id);
          }
        },
        { rootMargin: "-35% 0px -45% 0px", threshold: 0.01 }
      );
      io.observe(el);
      observers.push(io);
    });

    return () => {
      window.removeEventListener("scroll", onScroll);
      observers.forEach((o) => o.disconnect());
    };
  }, []);

  const scrollTo = (id: string) => {
    playSoftClick();
    if (id === "hero") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <aside
      aria-label="Chapter Navigation"
      className={`hidden xl:flex fixed right-5 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-3 transition-opacity duration-500 ${
        pastHero ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
      }`}
    >
      {CHAPTERS.map((chapter) => {
        const active = activeId === chapter.id;
        return (
          <button
            key={chapter.id}
            type="button"
            onClick={() => scrollTo(chapter.id)}
            className="group flex items-center gap-2.5 py-0.5 cursor-pointer focus-visible:outline-none"
            aria-label={`Jump to ${chapter.label}`}
          >
            <span
              className={`font-mono text-[10px] tracking-[0.14em] uppercase transition-all duration-300 ${
                active
                  ? "opacity-100 translate-x-0 text-[var(--accent)] font-semibold"
                  : "opacity-0 translate-x-2 group-hover:opacity-90 group-hover:translate-x-0 text-[var(--fg-muted)]"
              }`}
            >
              {chapter.num} · {chapter.label}
            </span>
            <span
              className={`block rounded-full transition-all duration-300 ${
                active
                  ? "w-2.5 h-2.5 bg-[var(--accent)] ring-4 ring-[var(--accent)]/15"
                  : "w-1.5 h-1.5 bg-[var(--border)] group-hover:bg-[var(--fg-muted)] group-hover:scale-125"
              }`}
            />
          </button>
        );
      })}
    </aside>
  );
}

export default ChapterRail;
