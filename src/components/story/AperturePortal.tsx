"use client";

import React, { useRef, useState, useEffect } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { ElasticDivider } from "@/components/ui/ElasticDivider";

/**
 * Seamless Iris Horizon Warp.
 * A bespoke wide horizon painting breathes open smoothly from a central keyhole
 * to full-screen width via scroll-linked CSS clip-path, melting organically into
 * the Contact Postcard finale with zero jarring jump.
 */
export function AperturePortal() {
  const { theme } = useTheme();
  const isLight = theme === "light";
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);

    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile, { passive: true });

    return () => {
      mq.removeEventListener("change", handler);
      window.removeEventListener("resize", checkMobile);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Scroll-driven iris expansion from centered rounded oval to full screen
  const startClip = isMobile
    ? "inset(18% 12% 18% 12% round 140px)"
    : "inset(20% 33% 20% 33% round 220px)";
  const endClip = "inset(0% 0% 0% 0% round 0px)";

  const portalClip = useTransform(scrollYProgress, [0.06, 0.84], [startClip, endClip]);
  const vistaScale = useTransform(scrollYProgress, [0.05, 0.9], [1.18, 1.0]);
  const leftWordX = useTransform(scrollYProgress, [0.02, 0.42], ["0%", "-125%"]);
  const rightWordX = useTransform(scrollYProgress, [0.02, 0.42], ["0%", "125%"]);
  const wordOpacity = useTransform(scrollYProgress, [0.02, 0.36], [1, 0]);
  const wordBlur = useTransform(scrollYProgress, [0.02, 0.36], ["blur(0px)", "blur(8px)"]);
  const innerCaptionOpacity = useTransform(scrollYProgress, [0.22, 0.5, 0.9], [0, 1, 1]);
  const innerCaptionY = useTransform(scrollYProgress, [0.22, 0.55], [22, 0]);

  if (reducedMotion) {
    return (
      <section
        aria-label="Next Chapter Portal"
        className="relative w-full bg-[var(--bg)] py-20 px-6 text-center transition-colors duration-300"
      >
        <ElasticDivider fill="var(--bg)" className="-mt-20 mb-12 relative z-20" />
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent)] mb-3">
          05 · Final Chapter
        </p>
        <h2 className="font-serif text-4xl sm:text-6xl text-[var(--fg)] tracking-tight [text-wrap:balance]">
          Let&apos;s build something unforgettable.
        </h2>
        <a
          href="#contact"
          className="mt-6 inline-flex items-center gap-2 font-mono text-xs text-[var(--accent)] hover:underline"
        >
          <span>Continue to Postcard</span>
          <ArrowDown className="h-3.5 w-3.5" />
        </a>
      </section>
    );
  }

  return (
    <section
      ref={containerRef}
      aria-label="Horizon Aperture Portal Transition"
      className="relative w-full h-[135vh] bg-[var(--bg)] transition-colors duration-300"
    >
      <ElasticDivider fill="var(--bg)" className="-mt-10 sm:-mt-16 relative z-20" />

      <div className="sticky top-0 h-[100svh] w-full overflow-hidden flex items-center justify-center">
        {/* Background Ambient Horizon Iris (scroll-driven clip-path) */}
        <motion.div
          style={{ clipPath: portalClip }}
          data-cursor-label="KEEP SCROLLING ↓"
          className="absolute inset-0 will-change-[clip-path]"
        >
          <motion.img
            style={{ scale: vistaScale }}
            src={
              isLight
                ? "/images/portal-horizon-light.webp"
                : "/images/portal-horizon-dark.webp"
            }
            alt={
              isLight
                ? "Sunlit hills and summer cumulus clouds vista"
                : "Obsidian twilight stardust horizon over calm night water"
            }
            className="w-full h-full object-cover will-change-transform"
          />

          {/* Soft atmospheric scrim + seamless melt into Contact section */}
          <div
            aria-hidden="true"
            className={`absolute inset-0 ${
              isLight
                ? "bg-gradient-to-b from-black/15 via-black/10 to-[var(--bg)]"
                : "bg-gradient-to-b from-black/30 via-transparent to-[var(--bg)]"
            }`}
          />
        </motion.div>

        {/* Flanking Display Words Outside the Central Keyhole */}
        <div className="pointer-events-none relative z-20 hidden md:flex items-center justify-between w-full max-w-6xl px-12">
          <motion.span
            style={{ x: leftWordX, opacity: wordOpacity, filter: wordBlur }}
            className="font-display text-6xl lg:text-8xl font-semibold tracking-[-0.04em] text-[var(--fg)] select-none will-change-transform"
          >
            SAY
          </motion.span>
          <motion.span
            style={{ x: rightWordX, opacity: wordOpacity, filter: wordBlur }}
            className="font-display text-6xl lg:text-8xl font-semibold tracking-[-0.04em] text-[var(--fg)] select-none will-change-transform"
          >
            HELLO
          </motion.span>
        </div>

        {/* Centered Editorial Reveal Inside Opened Vista */}
        <motion.div
          style={{ opacity: innerCaptionOpacity, y: innerCaptionY }}
          className="pointer-events-none absolute z-30 flex flex-col items-center text-center px-6 py-4 rounded-full bg-black/35 backdrop-blur-md border border-white/15 shadow-2xl"
        >
          <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-white/90">
            05 · Final Chapter
          </span>
          <span className="mt-1 font-serif italic text-3xl sm:text-5xl text-white tracking-tight">
            Your turn.
          </span>
        </motion.div>
      </div>
    </section>
  );
}

export default AperturePortal;
