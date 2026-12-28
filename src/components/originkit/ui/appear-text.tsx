// Appear Text — Originkit. Archive edition ends at the single-word hold.
"use client";

import { useMemo } from "react";
import type { CSSProperties } from "react";
import { motion } from "framer-motion";

type Props = {
  text?: string;
  font?: CSSProperties;
  textColor?: string;
  backgroundColor?: string;
  rowCount?: number;
  repeatCount?: number;
  rowGap?: number;
  wordGap?: number;
  expandDurationSec?: number;
  horizontalShiftPx?: number;
  zoomScalePct?: number;
  style?: CSSProperties;
  onComplete?: () => void;
};

export default function KineticTextGrid({
  text = "APPEAR TEXT",
  font,
  textColor = "#FFFFFF",
  backgroundColor = "#000000",
  rowCount = 5,
  repeatCount = 5,
  rowGap = 16,
  wordGap = 24,
  expandDurationSec = 1,
  horizontalShiftPx = 80,
  zoomScalePct = 115,
  style,
  onComplete,
}: Props) {
  const safeRowCount = rowCount % 2 === 0 ? rowCount + 1 : rowCount;
  const centerRowIndex = Math.floor(safeRowCount / 2);
  const safeRepeatCount = repeatCount % 2 === 0 ? repeatCount + 1 : repeatCount;
  const centerWordIndex = Math.floor(safeRepeatCount / 2);
  const rows = useMemo(() => Array.from({ length: safeRowCount }, (_, i) => i), [safeRowCount]);
  const words = useMemo(() => Array.from({ length: safeRepeatCount }, (_, i) => i), [safeRepeatCount]);

  const tIn = Math.max(0.1, expandDurationSec);
  const tWipe = tIn * 2;
  const seq = (times: number[]) => ({
    duration: tWipe, times, ease: "easeInOut" as const,
  });
  const visible = "inset(0% 0% 0% 0%)";
  const wordStyle: CSSProperties = { color: textColor, lineHeight: 1, display: "inline-block", ...font };

  return (
    <span aria-hidden="true" style={{
      width: "100%", height: "100%", backgroundColor, display: "flex",
      alignItems: "center", justifyContent: "center", position: "relative", ...style,
    }}>
      <motion.span
        animate={{ scale: [1, zoomScalePct / 100, 1] }}
        transition={seq([0, .5, 1])}
        onAnimationComplete={onComplete}
        style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: rowGap }}
      >
        {rows.map(rowIndex => {
          const isCenterRow = rowIndex === centerRowIndex;
          const wipeLTR = rowIndex % 2 === 0;
          const speedMultiplier = 0.7 + (Math.abs(rowIndex - centerRowIndex) % 3) * 0.45;
          const driftFull = (wipeLTR ? 1 : -1) * horizontalShiftPx * speedMultiplier;
          // Begin on the server-rendered title, then spread and return to it.
          const driftHome = isCenterRow ? 0 : driftFull * 0.4;
          const hidden = wipeLTR ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)";
          return (
            <motion.span
              key={rowIndex}
              animate={{ x: [driftHome, driftFull, isCenterRow ? 0 : driftFull] }}
              transition={seq([0, .5, 1])}
              style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: wordGap, whiteSpace: "nowrap" }}
            >
              {words.map(wordIndex => {
                if (isCenterRow && wordIndex === centerWordIndex) {
                  return <span key={wordIndex} style={wordStyle}>{text}</span>;
                }
                const denom = Math.max(1, safeRepeatCount - 1);
                const sweepT = wipeLTR ? wordIndex / denom : (safeRepeatCount - 1 - wordIndex) / denom;
                const perWipe = (tWipe - tIn) * 0.5;
                const wStartOut = tIn + sweepT * perWipe;
                const wEndOut = wStartOut + perWipe;
                return (
                  <motion.span key={wordIndex}
                    animate={{ clipPath: [visible, visible, hidden], opacity: [0, 1, 1] }}
                    transition={{
                      clipPath: seq([0, wStartOut / tWipe, wEndOut / tWipe]),
                      opacity: seq([0, .32, 1]),
                    }}
                    style={{ ...wordStyle, color: "var(--accent-secondary)" }}
                  >{text}</motion.span>
                );
              })}
            </motion.span>
          );
        })}
      </motion.span>
    </span>
  );
}
