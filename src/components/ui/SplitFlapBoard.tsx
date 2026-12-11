"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

const BOARD_MESSAGES = [
  "OPEN TO INTERNSHIPS",
  "AI · SYSTEMS · WEB",
  "PUNE, INDIA · PCCOE",
];

const BOARD_LENGTH = 20;

function padPhrase(text: string): string {
  return text.padEnd(BOARD_LENGTH, " ").slice(0, BOARD_LENGTH);
}

export function SplitFlapBoard() {
  const [msgIndex, setMsgIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);

    const timer = setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % BOARD_MESSAGES.length);
    }, 4200);

    return () => {
      mq.removeEventListener("change", handler);
      clearInterval(timer);
    };
  }, []);

  const chars = padPhrase(BOARD_MESSAGES[msgIndex]).split("");

  return (
    <div
      aria-label={`Status display: ${BOARD_MESSAGES[msgIndex]}`}
      className="inline-flex flex-wrap items-center gap-[3px] p-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-sm"
    >
      {chars.map((char, idx) => (
        <div
          key={idx}
          style={{ perspective: 400 }}
          className="relative w-[17px] h-[26px] sm:w-[20px] sm:h-[30px] rounded-[4px] bg-[var(--bg)] border border-[var(--border)] flex items-center justify-center overflow-hidden"
        >
          {/* Mechanical Split-Flap Center Seam */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-[var(--border)]/80 z-20"
          />

          <motion.span
            key={`${msgIndex}-${idx}-${char}`}
            initial={
              reducedMotion
                ? false
                : { rotateX: -85, opacity: 0.25 }
            }
            animate={{ rotateX: 0, opacity: 1 }}
            transition={{
              duration: reducedMotion ? 0 : 0.34,
              delay: reducedMotion ? 0 : idx * 0.022,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative z-10 font-mono text-[11px] sm:text-xs font-semibold tracking-wider text-[var(--fg)] select-none tabular-nums"
          >
            {char === " " ? "\u00A0" : char}
          </motion.span>
        </div>
      ))}
    </div>
  );
}

export default SplitFlapBoard;
