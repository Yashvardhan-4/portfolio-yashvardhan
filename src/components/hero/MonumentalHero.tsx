"use client";

import React, { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { motion, useInView, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, ArrowDown } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { SitePreloader } from "@/components/ui/SitePreloader";
import { HeroBackdrop } from "./HeroBackdrop";

import { MagneticPill } from "@/components/ui/MagneticPill";

const DigitalExhibitionStage = dynamic(() => import("./DigitalExhibitionStage"), { ssr: false });
const Lanyard = dynamic(() => import("@/components/ui/Lanyard"), { ssr: false });

export function MonumentalHero() {
  const { theme } = useTheme();
  const isLightMode = theme === "light";
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [ready, setReady] = useState(false);
  const [desktop, setDesktop] = useState<boolean | null>(null);

  const heroContainerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroContainerRef,
    offset: ["start start", "end start"],
  });
  const lanyardLift = useTransform(scrollYProgress, [0, 0.85], [0, -20]);

  // Layout anchor references for master unbounded canvas
  const desktopAnchorRef = useRef<HTMLDivElement>(null);
  const mobileAnchorRef = useRef<HTMLDivElement>(null);
  const headlineAnchorRef = useRef<HTMLDivElement>(null);
  const line1Ref = useRef<HTMLSpanElement>(null);
  const line2Ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const viewport = window.matchMedia("(min-width: 768px)");
    const syncViewport = () => setDesktop(viewport.matches);
    syncViewport();
    viewport.addEventListener("change", syncViewport);
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);

    const handleMotionChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };
    mediaQuery.addEventListener("change", handleMotionChange);

    return () => {
      viewport.removeEventListener("change", syncViewport);
      mediaQuery.removeEventListener("change", handleMotionChange);
    };
  }, []);

  const nearby = useInView(heroContainerRef, { once: true, margin: "150px" });
  const active = ready && nearby && desktop !== null;

  return (
    <>
    <SitePreloader onReadyChange={setReady} />
    <div
      id="hero"
      tabIndex={-1}
      data-chapter=""
      ref={heroContainerRef}
      className="relative w-full min-h-[100svh] bg-[var(--bg)] text-[var(--fg)] overflow-hidden flex flex-col justify-between transition-colors duration-300 pb-12 md:pb-[21svh]"
    >
      <HeroBackdrop light={isLightMode} enabled={active && !!desktop && !prefersReducedMotion} />
      {active && !isLightMode && (
        <DigitalExhibitionStage
          desktopAnchorRef={desktopAnchorRef}
          mobileAnchorRef={mobileAnchorRef}
          headlineAnchorRef={headlineAnchorRef}
          line1Ref={line1Ref}
          line2Ref={line2Ref}
        />
      )}

      {/* Centerstage: Asymmetric Two-Column Editorial Exhibition */}
      <section
        aria-label="Hero Introduction"
        className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-16 my-auto pt-20 sm:pt-24 pb-6 sm:pb-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-8 lg:gap-12 xl:gap-16 items-center">
          {/* Left Column (Columns 1–7): Physical Typography, Personal Anchor & Narrative */}
          <div className="md:col-span-7 flex flex-col justify-center max-w-full md:max-w-[560px] lg:max-w-[620px]">
            <div ref={headlineAnchorRef}>
              <h1 aria-label="Curiosity, made tangible." className={ready ? "hero-title is-ready" : "hero-title"}>
                <span className="block overflow-hidden">
                  <span ref={line1Ref} className="hero-line block font-serif italic font-normal text-4xl sm:text-6xl lg:text-7xl xl:text-[5.25rem] leading-[1.06] tracking-[-0.025em] pb-2">
                    {Array.from("Curiosity,").map((letter, i) => (
                      <span key={i} className="hero-letter" style={{ animationDelay: `${i * 43}ms` }}>{letter}</span>
                    ))}
                  </span>
                </span>
                <span className="block overflow-hidden">
                  <span ref={line2Ref} className="hero-line block font-display font-semibold text-3xl sm:text-5xl md:text-[2.75rem] lg:text-[3.5rem] xl:text-[4.25rem] leading-[1.1] tracking-[-0.045em] pb-1">
                    <span className="hero-word">made</span>{" "}
                    <span className="hero-word">tangible.</span>
                  </span>
                </span>
              </h1>
            </div>

            {/* Mobile Portrait Anchor */}
            <div className="block md:hidden my-6 w-full max-w-[320px] mx-auto">
              <div
                ref={mobileAnchorRef}
                className="w-full pointer-events-none aspect-[480/513] relative"
                aria-label="Mobile Portrait Spatial Guide"
              >
                {active && !desktop && isLightMode && (
                  <div className="absolute inset-0 pointer-events-auto">
                    <Lanyard
                      frontImage="/images/lanyard-front.png"
                      backImage="/images/lanyard-back.png"
                      strapImage="/images/lanyard-strap.png"
                      cardColor="#FAF8F5"
                      finish="glossy"
                      metal="silver"
                      strapColor="#1B382B"
                      strapWidth={0.65}
                      size={0.56}
                      strapLength={0.38}
                      elasticity={0.55}
                      damping={0.45}
                      gravity={1.1}
                      breeze={0.08}
                      anchor="center"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Non-Redundant Purpose Anchor */}
            <div className="mt-4 sm:mt-5 pt-4 sm:pt-5 border-t border-[var(--border)] flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
              <span className="font-mono text-xs sm:text-[13px] text-[var(--fg)] tracking-wider uppercase font-semibold">
                Computer Engineering · AI &amp; Systems
              </span>
            </div>

            <div className="mt-6 sm:mt-7 flex flex-wrap items-center gap-3 sm:gap-4">
              <MagneticPill
                as="a"
                href="#work"
                variant="primary"
                cursorLabel="EXPLORE"
                className="px-5 sm:px-6 py-2.5 sm:py-3 font-sans text-xs sm:text-sm font-semibold tracking-tight"
              >
                <span>Explore work</span>
                <ArrowDown className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
              </MagneticPill>

              <MagneticPill
                as="a"
                href="#contact"
                variant="secondary"
                cursorLabel="SAY HELLO"
                className="px-4 sm:px-5 py-2.5 sm:py-3 text-xs sm:text-sm font-sans font-medium"
              >
                <span>Contact</span>
                <ArrowUpRight className="h-3.5 w-3.5 opacity-75" />
              </MagneticPill>

              <MagneticPill
                as="button"
                type="button"
                variant="secondary"
                cursorLabel="VIEW CV"
                onClick={() => {
                  if (typeof window !== "undefined") {
                    window.dispatchEvent(new CustomEvent("open-resume-modal"));
                  }
                }}
                className="px-4 sm:px-5 py-2.5 sm:py-3 text-xs sm:text-sm font-sans font-medium"
              >
                <span>Résumé</span>
                <ArrowUpRight className="h-3.5 w-3.5 opacity-75" />
              </MagneticPill>
            </div>
            <div className="mt-6 flex items-center gap-2.5 font-mono text-xs text-[var(--fg-muted)]">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Open to internships <span aria-hidden="true">·</span> Pune, India
            </div>
          </div>

          {/* Right Column (Columns 8–12): Desktop Unbounded Halftone Portrait Spatial Anchor */}
          <div className="hidden md:flex md:col-span-5 relative items-center justify-center md:justify-end">
            {/* Subtle Ambient Radial Glow behind Portrait */}
            <div 
              className={`absolute -inset-4 bg-[radial-gradient(circle_at_center,var(--accent-glow)_0%,transparent_70%)] blur-2xl pointer-events-none ${
                isLightMode ? "opacity-15" : "opacity-25"
              }`}
              aria-hidden="true" 
            />

            <div
              ref={desktopAnchorRef}
              className="w-full max-w-[360px] sm:max-w-[400px] lg:max-w-[440px] xl:max-w-[480px] pointer-events-none ml-auto relative z-10 aspect-[480/513]"
              aria-label="Desktop Portrait Spatial Guide"
            />
          </div>
        </div>
      </section>

      {/* Light Mode 3D Physics Lanyard: Anchored at top ceiling (top-0) spanning full-viewport bleed so swings/drags across headline are never clipped */}
      {active && desktop && isLightMode && (
        <motion.div
          style={{ y: prefersReducedMotion ? 0 : lanyardLift }}
          className="hidden md:block absolute inset-0 w-full h-[100svh] min-h-[720px] z-30 pointer-events-none overflow-visible select-none"
          aria-label="Interactive 3D Engineering ID Lanyard"
        >
          <Lanyard
            frontImage="/images/lanyard-front.png"
            backImage="/images/lanyard-back.png"
            strapImage="/images/lanyard-strap.png"
            cardColor="#FAF8F5"
            finish="glossy"
            metal="silver"
            strapColor="#1B382B"
            strapWidth={0.65}
            size={0.46}
            strapLength={0.36}
            elasticity={0.55}
            damping={0.45}
            gravity={1.1}
            breeze={0.08}
            anchor={0.74}
          />
        </motion.div>
      )}

    </div>
    </>
  );
}

export default MonumentalHero;
