"use client";

import React, { useEffect, useState } from "react";

import { chapters, useChapterJump } from "@/components/providers/SmoothScrollProvider";

export function ChapterRail() {
  const [activeId, setActiveId] = useState<string>("hero");
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setPastHero(window.scrollY > window.innerHeight * 0.45);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActiveId(entry.target.id);
      }
    }, { rootMargin: "-35% 0px -64% 0px" });
    chapters.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => {
      window.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, []);

  const jump = useChapterJump();

  return (
    <aside
      aria-label="Chapter Navigation"
      className={`hidden xl:flex fixed right-3 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-3 transition-opacity duration-500 ${
        pastHero ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
      }`}
    >
      {chapters.map((chapter, index) => {
        const active = activeId === chapter.id;
        return (
          <button
            key={chapter.id}
            type="button"
            tabIndex={pastHero ? 0 : -1}
            aria-current={active ? "location" : undefined}
            onClick={() => jump(chapter.id)}
            className="group relative flex size-6 items-center justify-center cursor-pointer focus-visible:outline-offset-4"
            aria-label={`Jump to ${chapter.label}`}
          >
            <span
              className={`pointer-events-none absolute right-full mr-2 whitespace-nowrap rounded-md bg-[var(--bg)]/90 px-2 py-1 font-mono text-[10px] tracking-[0.14em] uppercase transition-[opacity,transform] duration-200 group-focus-visible:opacity-100 group-hover:opacity-100 ${
                active
                  ? "opacity-0 2xl:opacity-100 translate-x-0 text-[var(--accent)] font-semibold"
                  : "opacity-0 translate-x-2 group-hover:translate-x-0 text-[var(--fg-muted)]"
              }`}
            >
              0{index + 1} · {chapter.label}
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
