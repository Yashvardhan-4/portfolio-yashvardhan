"use client";

import { useEffect, useRef, useState } from "react";
import NeonLogo from "../reactbits/NeonLogo";
import GradientASCII from "../reactbits/GradientASCII";
import { useChapterJump } from "../providers/SmoothScrollProvider";
import { useTheme } from "@/context/ThemeContext";

export function SitePreloader({ onReadyChange }: { onReadyChange: (ready: boolean) => void }) {
  const { theme } = useTheme();
  const jump = useChapterJump();
  const dialog = useRef<HTMLDialogElement>(null);
  const [phase, setPhase] = useState<"idle" | "intro" | "exit">("idle");
  const [run, setRun] = useState(0);
  const [reduced, setReduced] = useState(false);
  const light = theme === "light";

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const start = () => {
      onReadyChange(false);
      setPhase("intro");
      setRun(n => n + 1);
    };
    const replay = () => {
      if (dialog.current?.open) return;
      jump("hero", true);
      start();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest("input,textarea,[contenteditable]")) return;
      if (e.shiftKey && e.key.toLowerCase() === "i") replay();
    };
    const onMotion = () => setReduced(motion.matches);
    onMotion();
    start();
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
    const timer = window.setTimeout(() => setPhase(phase === "intro" && !reduced ? "exit" : "idle"),
      phase === "intro" ? 1750 : 610);
    return () => {
      clearTimeout(timer);
      delete root.dataset.intro;
    };
  }, [phase, run, onReadyChange, reduced]);

  return (
    <dialog ref={dialog} data-lenis-prevent aria-label="Portfolio introduction"
      onCancel={event => event.preventDefault()}
      className={`fixed inset-0 m-0 h-dvh w-screen max-w-none max-h-none bg-[var(--bg)] text-[var(--fg)] backdrop:bg-transparent overflow-hidden ${phase === "exit" ? "intro-exit" : ""}`}>
      {phase !== "idle" && (
        <div className="relative grid h-full place-items-center">
          <div className="absolute inset-0" aria-hidden>
            {!reduced && <GradientASCII shape="horizon" colors={light
              ? ["#b0caa6", "#579170", "#2a5741", "#cb8a43"]
              : ["#2c1356", "#8246d8", "#cea8ff", "#e1d5ff"]}
              lightMode={light} cellSize={16} density={0.8} speed={0.85} intro={false}
              gradientOpacity={0.54} clickEffect="none" dpr={1} />}
          </div>
          <div key={run} className="intro-question relative text-center pointer-events-none">
            <p className="sr-only">What if we built it?</p>
            <div aria-hidden className="font-serif italic leading-none">
              {["What", "if", "we"].map((word, index) => (
                <span key={word} className="intro-word" style={{ animationDelay: `${index * 100}ms` }}>{word}</span>
              ))}
            </div>
            <div aria-hidden className="intro-sign">
              {!reduced && <NeonLogo text="built it?" fontFamily="'Space Grotesk', sans-serif" fontWeight={700}
                baseColor={light ? "#104d3c" : "#efdbff"}
                colors={light
                  ? ["#136751","#00866a","#1a7855","#184e39","#0b3229"]
                  : ["#fff6ff","#e6bfff","#ca83ff","#a358fa","#7331d4"]}
                heat={0.28} scale={0.83} idle="drift" speed={2.2} dpr={1.4}
                intro={false} igniteOnClick={false} />}
              <strong className="intro-fallback font-display">built it?</strong>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
