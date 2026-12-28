"use client";

import { useEffect, useRef, useState } from "react";
import GradientASCII from "../reactbits/GradientASCII";
import { useChapterJump } from "../providers/SmoothScrollProvider";
import { useTheme } from "@/context/ThemeContext";

export function SitePreloader({ onReadyChange }: { onReadyChange: (ready: boolean) => void }) {
  const { theme } = useTheme();
  const jump = useChapterJump();
  const dialog = useRef<HTMLDialogElement>(null);
  const [phase, setPhase] = useState<"idle" | "intro" | "exit">("idle");
  const [run, setRun] = useState(0);
  const light = theme === "light";

  useEffect(() => {
    const root = document.documentElement;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const start = () => {
      if (motion.matches) return;
      onReadyChange(false);
      setPhase("intro");
      setRun(n => n + 1);
    };
    const replay = () => {
      if (motion.matches) return;
      jump("hero", true);
      start();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest("input,textarea,[contenteditable]")) return;
      if (e.shiftKey && e.key.toLowerCase() === "i") replay();
    };
    const onMotion = () => { if (motion.matches) setPhase("idle"); };
    if (root.dataset.intro === "pending" && !motion.matches) start();
    else onReadyChange(true);
    window.addEventListener("replay-preloader", replay);
    window.addEventListener("keydown", onKey);
    motion.addEventListener("change", onMotion);
    return () => {
      window.removeEventListener("replay-preloader", replay);
      window.removeEventListener("keydown", onKey);
      motion.removeEventListener("change", onMotion);
    };
  }, [jump, onReadyChange]);

  useEffect(() => {
    const el = dialog.current;
    if (!el || !run) return;
    const root = document.documentElement;
    if (phase === "idle") {
      el.close();
      delete root.dataset.intro;
      onReadyChange(true);
      return;
    }
    root.dataset.intro = "playing";
    if (!el.open) el.showModal();
    try { sessionStorage.setItem("portfolio-intro", "1"); } catch {}
    const timer = window.setTimeout(() => setPhase(phase === "intro" ? "exit" : "idle"),
      phase === "intro" ? 1550 : 440);
    return () => {
      clearTimeout(timer);
      delete root.dataset.intro;
    };
  }, [phase, run, onReadyChange]);

  return (
    <dialog ref={dialog} data-lenis-prevent aria-label="Portfolio introduction"
      onCancel={() => setPhase("idle")}
      className={`fixed inset-0 m-0 h-dvh w-screen max-w-none max-h-none bg-[var(--bg)] text-[var(--fg)] backdrop:bg-transparent overflow-hidden ${phase === "exit" ? "intro-exit" : ""}`}>
      {phase !== "idle" && (
        <div className="relative grid h-full place-items-center">
          <div className="absolute inset-0" aria-hidden>
            <GradientASCII shape="horizon" colors={light
              ? ["#b0caa6", "#579170", "#2a5741", "#cb8a43"]
              : ["#2c1356", "#8246d8", "#cea8ff", "#e1d5ff"]}
              lightMode={light} cellSize={16} density={0.8} speed={0.85} intro={false}
              gradientOpacity={0.54} clickEffect="none" dpr={1} />
          </div>
          <p className="intro-name relative text-center font-serif text-[clamp(3rem,8vw,9rem)] tracking-[-.045em] leading-none">
            Yashvardhan <em>Borude</em>
          </p>
          <button type="button" aria-label="Skip intro" onClick={() => setPhase("idle")}
            className="absolute right-8 top-7 px-4 py-2 font-mono text-xs rounded-full bg-[var(--bg)] border border-[var(--border)]">
            Skip ↗
          </button>
        </div>
      )}
    </dialog>
  );
}
