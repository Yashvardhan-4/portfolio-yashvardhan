"use client";

import { createContext, useCallback, useContext, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

export const chapters = [
  { id: "hero", label: "Intro" },
  { id: "work", label: "Work" },
  { id: "about", label: "Milestones" },
  { id: "contact", label: "Contact" },
] as const;

type Jump = (id: string, immediate?: boolean) => void;
const CenterContext = createContext<(item: HTMLElement) => void>(() => {});
export const useCenterItem = () => useContext(CenterContext);
const ChapterContext = createContext<Jump>(() => {});
export const useChapterJump = () => useContext(ChapterContext);

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const engine = useRef<Lenis | null>(null);

  // Save the actual scroll offset on the outgoing history entry. A #work
  // URL alone cannot distinguish which of the three articles was in view.
  const pathname = usePathname();
  const pending = useRef<{ path: string; y: number } | null>(null);
  useEffect(() => {
    const remember = (event: MouseEvent) => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey ||
          event.altKey || !(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>('a[href^="/projects"]');
      if (!link || link.target === "_blank" || link.pathname === location.pathname) return;
      history.replaceState({ ...history.state, portfolioY: window.scrollY }, "");
    };
    const restore = (event: PopStateEvent) => {
      const y = event.state?.portfolioY;
      pending.current = typeof y === "number" ? { path: location.pathname, y } : null;
    };
    document.addEventListener("click", remember, true);
    window.addEventListener("popstate", restore);
    return () => {
      document.removeEventListener("click", remember, true);
      window.removeEventListener("popstate", restore);
    };
  }, []);

  useEffect(() => {
    const saved = pending.current;
    if (!saved || saved.path !== pathname) return;
    const frame = requestAnimationFrame(() => {
      pending.current = null;
      engine.current?.resize();
      if (engine.current) engine.current.scrollTo(saved.y, { immediate: true });
      else window.scrollTo({ top: saved.y, behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  const center = useCallback((item: HTMLElement) => {
    const bounds = item.getBoundingClientRect();
    const y = window.scrollY + bounds.top + (bounds.height - window.innerHeight) / 2 - 32;
    if (engine.current) engine.current.scrollTo(y, { duration: 0.72 });
    else window.scrollTo({ top: y, behavior: "instant" });
  }, []);

  const jump = useCallback<Jump>((id, immediate = false) => {
    const target = document.getElementById(id);
    if (!target) {
      window.location.assign("/#" + id);
      return;
    }
    if (window.location.hash !== "#" + id) {
      window.history.pushState(null, "", "#" + id);
    }
    // Both native anchors and Lenis honor the chapter's CSS scroll-margin.
    target.focus({ preventScroll: true });
    if (engine.current) {
      engine.current.scrollTo(target, { duration: 0.95, immediate });
    } else {
      target.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }, []);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const configure = () => {
      engine.current?.destroy();
      engine.current = motion.matches ? null : new Lenis({
        autoRaf: true,
        duration: 0.92,
        wheelMultiplier: 0.95,
        syncTouch: false,
      });
    };
    configure();
    motion.addEventListener("change", configure);

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
          event.shiftKey || event.altKey || !(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>('a[href^="#"], a[href^="/#"]');
      if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
      const id = link.hash.slice(1);
      if (!chapters.some(chapter => chapter.id === id) || !document.getElementById(id)) return;
      event.preventDefault();
      jump(id);
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      motion.removeEventListener("change", configure);
      engine.current?.destroy();
      engine.current = null;
    };
  }, [jump]);

  return (
    <ChapterContext.Provider value={jump}>
      <CenterContext.Provider value={center}>{children}</CenterContext.Provider>
    </ChapterContext.Provider>
  );
}
