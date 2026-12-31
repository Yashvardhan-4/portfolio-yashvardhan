"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { useTheme } from "@/context/ThemeContext";
import { useMaterialMotion } from "../originkit/useMaterialMotion";
import { MeadowBreeze } from "./MeadowBreeze";

const GlyphMeadow = dynamic(() => import("@/components/originkit/ui/glyph-meadow"), { ssr: false });

export function HeroBackdrop({ enabled }: { enabled: boolean }) {
  const motion = useMaterialMotion();
  const { theme } = useTheme();
  const [lightweight, setLightweight] = useState(false);
  const [signed, setSigned] = useState(false);
  // Keep shader compilation out of the pen strokes, including on intro replay.
  useEffect(() => {
    if (!enabled) {
      setSigned(false);
      return;
    }
    const id = window.setTimeout(() => setSigned(true), 1950);
    return () => window.clearTimeout(id);
  }, [enabled]);
  const simplify = useCallback(() => setLightweight(true), []);
  return (
    <div className="vista" aria-hidden>
      <div className="sky-night" />
      <div className="sky-day" />
      <div className="kites">
        {[0,1,2,3,4].map(i=><svg viewBox="0 0 60 24" key={i}>
          <path d="M0 2Q21 3 31 14Q44 2 60 3Q42 6 31 20Q25 10 0 2" />
        </svg>)}
      </div>
      <div className="field">
        {motion && enabled && signed && (lightweight ? <MeadowBreeze /> :
          <GlyphMeadow background="transparent" glyphSize={12} scale={72} wind={3.2}
            placement={{ y: 41 }} field={{ blades: 3, height: 6, flowers: 3, fireflies: 6 }}
            brushTarget="#hero" valley={.55} onUnavailable={simplify}
            interaction={{ brush: true, reach: 3, strength: .35, tap: true, brushFloor: .84 }}
            colors={theme === "light"
              ? { grass: "#e3f7a0", tips: "#fff3ae", flowers: "#fff5c2", fireflies: "#fffbc5", sky: "#367e71" }
              : { grass: "#8f86f4", tips: "#ebc5fc", flowers: "#ffb8e0", fireflies: "#ffdf82", sky: "#9180cc" }}
            look={{ glow: 3, shimmer: 2, stars: 0 }} advanced={{ maxDpr: .85 }}
            entrance={{ animate: true, duration: 1.35, delay: 0 }} />
        )}
      </div>
      <div className="pollen">
        {Array.from({ length: 32 }, (_, i) => (
          <i key={i} style={{left: ((i*31.47)%100)+"%",bottom:(4+(i*13.81)%29)+"%",
            animationDelay: (-i*.68)+"s",animationDuration: (6+i%6)+"s"}} />
        ))}
      </div>
      <div className="horizon-fade" />
    </div>
  );
}
