"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform, MotionValue } from "framer-motion";
import { ElasticDivider } from "@/components/ui/ElasticDivider";

interface StoryWordProps {
  children: React.ReactNode;
  progress: MotionValue<number>;
  range: [number, number];
  italic?: boolean;
}

function StoryWord({ children, progress, range, italic = false }: StoryWordProps) {
  const opacity = useTransform(progress, range, [0.22, 1]);
  const y = useTransform(progress, range, [6, 0]);

  return (
    <motion.span
      style={{ opacity, y }}
      className={`inline-block will-change-[opacity,transform] ${
        italic ? "italic text-[var(--accent)]" : ""
      }`}
    >
      {children}
    </motion.span>
  );
}

const STATEMENT_WORDS: Array<{ text: string; italic?: boolean }> = [
  { text: "I'm" },
  { text: "Yashvardhan", italic: true },
  { text: "—" },
  { text: "a" },
  { text: "computer" },
  { text: "engineering" },
  { text: "student" },
  { text: "in" },
  { text: "Pune" },
  { text: "who" },
  { text: "ships" },
  { text: "software" },
  { text: "for" },
  { text: "real" },
  { text: "businesses," },
  { text: "teaches" },
  { text: "AI" },
  { text: "to" },
  { text: "listen" },
  { text: "to" },
  { text: "heartbeats," },
  { text: "and" },
  { text: "turns" },
  { text: "ambitious" },
  { text: "ideas" },
  { text: "into" },
  { text: "products", italic: true },
  { text: "people" },
  { text: "love" },
  { text: "using." },
];

export function LivingManifesto() {
  const sectionRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 0.85", "center 0.35"],
  });

  const totemY = useTransform(scrollYProgress, [0, 1], [26, -26]);
  const totemRotate = useTransform(scrollYProgress, [0, 1], [-3, 3]);

  const totalWords = STATEMENT_WORDS.length;

  return (
    <section
      id="story"
      ref={sectionRef}
      aria-label="Engineering Story and Craft"
      className="relative w-full bg-[var(--surface)] text-[var(--fg)] scroll-mt-16 transition-colors duration-300"
    >
      {/* Elastic Silk Arch Boundary flowing smoothly from Hero */}
      <ElasticDivider fill="var(--surface)" className="-mt-10 sm:-mt-16 relative z-20" />

      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-16 pt-20 sm:pt-28 pb-20 sm:pb-28">
        {/* 12-Column Breathing Editorial Exhibition */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Index Gutter + Bespoke Floating Studio Totem (Columns 1–4) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="space-y-2.5">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)] font-semibold block">
                02 · The Human Story
              </span>
              <p className="font-sans text-xs sm:text-sm text-[var(--fg-muted)] leading-relaxed max-w-[28ch]">
                Engineering with empathy, visual restraint, and measurable craft across every layer.
              </p>
            </div>

            <motion.div
              style={{ y: totemY, rotate: totemRotate }}
              data-cursor-label="EST. PUNE"
              className="w-52 sm:w-64 aspect-square overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg)] shadow-xl will-change-transform"
            >
              <img
                src="/images/manifesto-sculpture.webp"
                alt="Sculptural frosted glass lens cradling a crisp green botanical leaf"
                className="w-full h-full object-cover"
              />
            </motion.div>
          </div>

          {/* Right Uncluttered Scroll-Illuminated Statement (Columns 5–12) */}
          <div className="lg:col-span-8">
            <p className="font-serif text-3xl sm:text-5xl lg:text-[3.55rem] leading-[1.18] tracking-[-0.02em] text-[var(--fg)] [text-wrap:balance]">
              {STATEMENT_WORDS.map((token, idx) => {
                const start = (idx / totalWords) * 0.82;
                const end = Math.min(1, start + 0.18);

                return (
                  <React.Fragment key={`w-${idx}`}>
                    <StoryWord progress={scrollYProgress} range={[start, end]} italic={token.italic}>
                      {token.text}
                    </StoryWord>{" "}
                  </React.Fragment>
                );
              })}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default LivingManifesto;
