"use client";

import { lazy, Suspense, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { Sprout } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

const GlyphIris = lazy(() => import("../originkit/ui/glyph-iris"));

export function MilestoneIris() {
  const { theme } = useTheme();
  const light = theme === "light";
  const frame = useRef<HTMLDivElement>(null);
  const nearby = useInView(frame, { once: true, margin: "140px" });
  const [unavailable, setUnavailable] = useState(false);
  const fallback = <Sprout strokeWidth={0.7} className="size-28 text-white/60" />;

  return (
    <div className="hidden lg:block lg:col-span-3 relative self-stretch">
      <div ref={frame} aria-hidden="true"
        className="absolute inset-x-0 -bottom-8 h-[232px]"
        style={{ filter: light ? "invert(1) hue-rotate(180deg)" : undefined }}>
        {unavailable ? fallback : nearby && (
          <Suspense fallback={null}>
            <GlyphIris background="transparent" flowers={1} glyphSize={23} scale={106}
              readouts={{ show: false }} entrance={{ duration: 2.65, delay: 0, pushIn: false }}
              pointer={{ drag: false, tap: true, light: 5 }}
              motion={{ sway: 1.8, breathe: 1, turn: 0 }}
              look={{ glow: 4, shimmer: 1.5, dust: 1 }}
              advanced={{ maxDpr: 1.5 }}
              colors={light
                ? { petal: "#56b97e", highlight: "#fcffcc", rim: "#ecbc66", stem: "#61bf78" }
                : { petal: "#9953ec", highlight: "#eedfff", rim: "#c075ff", stem: "#7ec7aa" }}
              style={{ aspectRatio: "auto", cursor: "pointer" }} onUnavailable={() => setUnavailable(true)} />
          </Suspense>
        )}
      </div>
    </div>
  );
}
