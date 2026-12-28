"use client";

import { useEffect, useRef, useState } from "react";
import KineticTextGrid from "../originkit/ui/appear-text";

export function WorkHeading() {
  const heading = useRef<HTMLHeadingElement>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const el = heading.current;
    if (!el || typeof history.state?.portfolioY === "number") return;
    const motion = matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
    if (!motion.matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < .72) return;
      observer.disconnect();
      setPlaying(true);
    }, { threshold: .72, rootMargin: "-72px 0px -9%" });
    const stop = () => { observer.disconnect(); setPlaying(false); };
    observer.observe(el);
    motion.addEventListener("change", stop);
    return () => { observer.disconnect(); motion.removeEventListener("change", stop); };
  }, []);

  return (
    <h2 id="work-heading" aria-label="Selected work" ref={heading} className="relative">
      <span className={playing ? "work-prefix" : ""}>Selected </span>
      <em className="relative inline-block">
        <span className={playing ? "invisible" : ""}>work.</span>
        {playing && (
          <span className="work-grid absolute left-1/2 top-1/2 pointer-events-none">
            <KineticTextGrid text="work." rowCount={3} repeatCount={5} rowGap={0} wordGap={35}
              font={{ fontStyle: "italic", paddingInline: ".08em" }}
              expandDurationSec={.84} zoomScalePct={112} horizontalShiftPx={58}
              textColor="var(--accent-secondary)" backgroundColor="transparent"
              onComplete={() => setPlaying(false)} />
          </span>
        )}
      </em>
    </h2>
  );
}
