"use client";

import React, { useEffect, useRef, useState, useCallback, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ElasticDivider } from "@/components/ui/ElasticDivider";
import { LOGO_MAP, BRAND_LOGOS, BrandLogoMeta } from "./BrandLogos";

type DirectionEdge = "left" | "right" | "top" | "bottom";
type StackFilter = "all" | "ai" | "eng";

interface SelectionRect {
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
}

function detectDirection(e: React.PointerEvent<HTMLElement>): DirectionEdge {
  const rect = e.currentTarget.getBoundingClientRect();
  const relX = (e.clientX - rect.left) / Math.max(1, rect.width);
  const relY = (e.clientY - rect.top) / Math.max(1, rect.height);
  const dLeft = relX;
  const dRight = 1 - relX;
  const dTop = relY;
  const dBottom = 1 - relY;
  const min = Math.min(dLeft, dRight, dTop, dBottom);
  if (min === dLeft) return "left";
  if (min === dRight) return "right";
  if (min === dTop) return "top";
  return "bottom";
}

function directionInitial(dir: DirectionEdge) {
  switch (dir) {
    case "left":
      return { x: "-100%", y: "0%" };
    case "right":
      return { x: "100%", y: "0%" };
    case "top":
      return { x: "0%", y: "-100%" };
    case "bottom":
      return { x: "0%", y: "100%" };
  }
}

interface SelectableLayerTokenProps {
  logo: BrandLogoMeta;
  active: boolean;
  direction: DirectionEdge;
  onSelect: (id: string, dir: DirectionEdge, el: HTMLButtonElement) => void;
}

function SelectableLayerToken({
  logo,
  active,
  direction,
  onSelect,
}: SelectableLayerTokenProps) {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const initial = directionInitial(direction);

  return (
    <button
      ref={btnRef}
      type="button"
      onPointerEnter={(e) => {
        if (btnRef.current) onSelect(logo.id, detectDirection(e), btnRef.current);
      }}
      onFocus={() => {
        if (btnRef.current) onSelect(logo.id, "left", btnRef.current);
      }}
      onClick={() => {
        if (btnRef.current) onSelect(logo.id, "left", btnRef.current);
      }}
      className={`relative inline-flex items-center gap-2 align-middle mx-1 my-1 px-3 py-1 rounded-lg border font-sans text-base sm:text-xl font-medium overflow-hidden transition-colors duration-200 cursor-pointer focus-visible:outline-none ${
        active
          ? "border-transparent text-white shadow-md"
          : "border-[var(--border)] bg-[var(--bg)] text-[var(--fg)]"
      }`}
    >
      {/* Direction-Aware Sliding Fill */}
      <AnimatePresence>
        {active && (
          <motion.span
            key={`${logo.id}-${direction}`}
            aria-hidden="true"
            initial={initial}
            animate={{ x: "0%", y: "0%" }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            style={{ backgroundColor: logo.brandColor }}
            className="absolute inset-0 z-0 pointer-events-none"
          />
        )}
      </AnimatePresence>

      <span
        className={`relative z-10 inline-flex items-center justify-center rounded px-1 py-0.5 transition-colors ${
          active ? "bg-white/95 text-[#111827]" : "text-[var(--fg)]"
        }`}
      >
        {logo.renderIcon("h-4 w-4 sm:h-5 sm:w-5")}
      </span>
      <span className="relative z-10 whitespace-nowrap">{logo.name}</span>
    </button>
  );
}

const FILTER_TABS: { id: StackFilter; label: string }[] = [
  { id: "all", label: "All Stack (19)" },
  { id: "ai", label: "AI-Native (5)" },
  { id: "eng", label: "Engineering & Cloud (14)" },
];

export function CraftShowcase() {
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const [activeId, setActiveId] = useState<string>("antigravity");
  const [direction, setDirection] = useState<DirectionEdge>("left");
  const [selectionRect, setSelectionRect] = useState<SelectionRect | null>(null);
  const [stackFilter, setStackFilter] = useState<StackFilter>("all");

  const measureToken = useCallback((el: HTMLButtonElement) => {
    const parent = canvasRef.current;
    if (!parent) return;
    const pRect = parent.getBoundingClientRect();
    const tRect = el.getBoundingClientRect();
    setSelectionRect({
      x: tRect.left - pRect.left,
      y: tRect.top - pRect.top,
      width: tRect.width,
      height: tRect.height,
      label: `${Math.round(tRect.width)} × ${Math.round(tRect.height)}`,
    });
  }, []);

  const handleSelectLayer = useCallback(
    (id: string, dir: DirectionEdge, el: HTMLButtonElement) => {
      setActiveId(id);
      setDirection(dir);
      measureToken(el);
    },
    [measureToken]
  );

  // Measure initial active token cleanly on mount & resize
  useEffect(() => {
    const syncInitial = () => {
      const firstBtn = canvasRef.current?.querySelector("button") as HTMLButtonElement | null;
      if (firstBtn) measureToken(firstBtn);
    };
    const t = setTimeout(syncInitial, 120);
    window.addEventListener("resize", syncInitial, { passive: true });
    return () => {
      clearTimeout(t);
      window.removeEventListener("resize", syncInitial);
    };
  }, [measureToken]);

  const filteredLogos = useMemo(() => {
    if (stackFilter === "ai") return BRAND_LOGOS.filter((l) => l.aiNative);
    if (stackFilter === "eng") return BRAND_LOGOS.filter((l) => !l.aiNative);
    return BRAND_LOGOS;
  }, [stackFilter]);

  const showCapstoneCell = filteredLogos.length % 5 !== 0;

  return (
    <section
      id="craft"
      aria-label="Tools and Engineering Layer Stack"
      className="relative w-full bg-[var(--surface)] text-[var(--fg)] scroll-mt-16 transition-colors duration-300"
    >
      <ElasticDivider fill="var(--surface)" className="-mt-10 sm:-mt-16 relative z-20" />

      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-16 pt-16 sm:pt-24 pb-16 sm:pb-24 space-y-16">
        {/* PART A: DIRECTION-AWARE FIGMA LAYER SELECTION */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-3 space-y-2.5 pt-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)] font-semibold block">
              02 · Layer &amp; Craft
            </span>
            <p className="font-sans text-xs sm:text-sm text-[var(--fg-muted)] leading-relaxed max-w-[26ch]">
              Hover or focus any layer token — built to stay adaptable as AI reshapes software.
            </p>
          </div>

          <div
            ref={canvasRef}
            className="lg:col-span-9 relative font-serif text-2xl sm:text-4xl lg:text-[2.5rem] leading-[2.05] sm:leading-[1.95] tracking-[-0.015em] text-[var(--fg)] select-none pt-4"
          >
            {/* Single Shared Sliding Selection Frame with Resize Handles + Dimension Pill */}
            {selectionRect && (
              <motion.div
                aria-hidden="true"
                initial={false}
                animate={{
                  x: selectionRect.x - 4,
                  y: selectionRect.y - 4,
                  width: selectionRect.width + 8,
                  height: selectionRect.height + 8,
                }}
                transition={{ type: "spring", stiffness: 420, damping: 32, mass: 0.55 }}
                className="pointer-events-none absolute top-0 left-0 z-20 rounded-xl border-[1.5px] border-[var(--accent)]"
              >
                <span className="absolute -top-1 -left-1 w-2 h-2 bg-[var(--bg)] border border-[var(--accent)]" />
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-[var(--bg)] border border-[var(--accent)]" />
                <span className="absolute -bottom-1 -left-1 w-2 h-2 bg-[var(--bg)] border border-[var(--accent)]" />
                <span className="absolute -bottom-1 -right-1 w-2 h-2 bg-[var(--bg)] border border-[var(--accent)]" />

                <span className="absolute -top-6 right-0 px-1.5 py-0.5 rounded bg-[var(--accent)] text-white font-mono text-[9px] leading-none tracking-wider tabular-nums shadow-sm whitespace-nowrap">
                  {selectionRect.label} px
                </span>
              </motion.div>
            )}

            <span>In an era reshaped by </span>
            <SelectableLayerToken
              logo={LOGO_MAP["antigravity"]}
              active={activeId === "antigravity"}
              direction={direction}
              onSelect={handleSelectLayer}
            />
            <span>, </span>
            <SelectableLayerToken
              logo={LOGO_MAP["claude"]}
              active={activeId === "claude"}
              direction={direction}
              onSelect={handleSelectLayer}
            />
            <span> and </span>
            <SelectableLayerToken
              logo={LOGO_MAP["gemini"]}
              active={activeId === "gemini"}
              direction={direction}
              onSelect={handleSelectLayer}
            />
            <span>, stacks evolve overnight — so I rely on </span>
            <SelectableLayerToken
              logo={LOGO_MAP["first-principles"]}
              active={activeId === "first-principles"}
              direction={direction}
              onSelect={handleSelectLayer}
            />
            <span>, </span>
            <SelectableLayerToken
              logo={LOGO_MAP["systems-design"]}
              active={activeId === "systems-design"}
              direction={direction}
              onSelect={handleSelectLayer}
            />
            <span> and </span>
            <SelectableLayerToken
              logo={LOGO_MAP["product-craft"]}
              active={activeId === "product-craft"}
              direction={direction}
              onSelect={handleSelectLayer}
            />
            <span> to adapt fast and build anything that matters.</span>
          </div>
        </div>

        {/* PART B: ONE CALM, EYE-FRIENDLY EXPOSED-HAIRLINE FULL STACK LEDGER */}
        <div className="border-t border-[var(--border)] pt-10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--accent)] font-semibold block">
                02B · Full Toolchain
              </span>
              <p className="font-sans text-xs sm:text-sm text-[var(--fg-muted)]">
                AI-native workflows alongside production runtimes — calm, scannable, and always expanding.
              </p>
            </div>

            {/* Quiet Category Switcher */}
            <div
              role="tablist"
              aria-label="Filter toolchain category"
              className="inline-flex flex-wrap items-center gap-1 p-1 rounded-full border border-[var(--border)] bg-[var(--bg)] self-start md:self-auto"
            >
              {FILTER_TABS.map((tab) => {
                const isSelected = stackFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setStackFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-full font-mono text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-[var(--fg)] text-[var(--bg)] font-semibold"
                        : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 bg-[var(--border)] gap-px border border-[var(--border)] rounded-xl overflow-hidden">
            {filteredLogos.map((logo) => (
              <div
                key={logo.id}
                className="group relative bg-[var(--bg)] hover:bg-[var(--surface)] transition-colors duration-300 px-4 py-4 flex items-center gap-3"
              >
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: logo.brandColor }}
                  className="absolute top-2.5 right-2.5 w-1.5 h-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                />
                <span className="shrink-0 transition-transform duration-300 group-hover:scale-105">
                  {logo.renderIcon("h-5 w-5 sm:h-6 sm:w-6")}
                </span>
                <div className="min-w-0 flex flex-col">
                  <span className="font-mono text-xs font-semibold text-[var(--fg)] leading-tight truncate">
                    {logo.name}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--fg-subtle)] truncate mt-0.5">
                    {logo.role}
                  </span>
                </div>
              </div>
            ))}

            {showCapstoneCell && (
              <div className="bg-[var(--bg)] px-4 py-4 flex items-center gap-3 text-[var(--fg-muted)]">
                <span className="h-5 w-5 sm:h-6 sm:w-6 rounded-md border border-dashed border-[var(--accent)]/60 flex items-center justify-center font-mono text-xs text-[var(--accent)] shrink-0">
                  +
                </span>
                <div className="min-w-0 flex flex-col">
                  <span className="font-mono text-xs font-semibold text-[var(--fg)] leading-tight truncate">
                    Always Learning
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] truncate mt-0.5">
                    Stack-Agnostic
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Full Stack Legend Summary for Accessibility */}
        <p className="sr-only">
          Technologies used: {BRAND_LOGOS.map((b) => b.name).join(", ")}.
        </p>
      </div>
    </section>
  );
}

export default CraftShowcase;
