"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ElasticDivider } from "@/components/ui/ElasticDivider";
import { LOGO_MAP, BRAND_LOGOS, BrandLogoMeta } from "./BrandLogos";

type DirectionEdge = "left" | "right" | "top" | "bottom";

interface SelectionRect {
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
}

const SELECTION_LAYERS = ["antigravity", "claude", "nextjs", "pytorch", "threejs", "postgres"];

const SINGLE_ROW_SET_A = ["antigravity", "claude", "gemini", "cursor", "openai"];
const SINGLE_ROW_SET_B = ["nextjs", "react", "typescript", "pytorch", "postgres"];

interface MarqueeTile {
  kind: "logo" | "empty";
  logo?: BrandLogoMeta;
}

function buildRowTiles(ids: string[]): MarqueeTile[] {
  const base: MarqueeTile[] = [];
  ids.forEach((id, i) => {
    const logo = LOGO_MAP[id];
    if (logo) base.push({ kind: "logo", logo });
    if (i % 2 === 1) base.push({ kind: "empty" });
  });
  return [...base, ...base];
}

const ROW_1_TILES = buildRowTiles(["antigravity", "claude", "gemini", "cursor", "openai", "vercel", "github"]);
const ROW_2_TILES = buildRowTiles(["nextjs", "react", "typescript", "pytorch", "python", "fastapi"]);
const ROW_3_TILES = buildRowTiles(["postgres", "supabase", "threejs", "docker", "electron", "cpp"]);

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
      data-cursor-label={logo.role.toUpperCase()}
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

export function CraftShowcase() {
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const [activeId, setActiveId] = useState<string>("antigravity");
  const [direction, setDirection] = useState<DirectionEdge>("left");
  const [selectionRect, setSelectionRect] = useState<SelectionRect | null>(null);
  const [driverSetIdx, setDriverSetIdx] = useState(0);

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

  // Single Row Logo Cloud alternate interval every 2.5s
  useEffect(() => {
    const timer = setInterval(() => {
      setDriverSetIdx((prev) => (prev + 1) % 2);
    }, 2600);
    return () => clearInterval(timer);
  }, []);

  const driverLogos = (driverSetIdx === 0 ? SINGLE_ROW_SET_A : SINGLE_ROW_SET_B)
    .map((id) => LOGO_MAP[id])
    .filter(Boolean);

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
              Hover or focus any layer token — inspecting it like an interactive design frame.
            </p>
          </div>

          <div
            ref={canvasRef}
            className="lg:col-span-9 relative font-serif text-2xl sm:text-4xl lg:text-[2.5rem] leading-[2.05] sm:leading-[1.95] tracking-[-0.015em] text-[var(--fg)] select-none pt-3"
          >
            {/* Shared Sliding Selection Frame with Resize Handles + Dimension Pill */}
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

            <span>I pair agentic workflows in </span>
            <SelectableLayerToken
              logo={LOGO_MAP["antigravity"]}
              active={activeId === "antigravity"}
              direction={direction}
              onSelect={handleSelectLayer}
            />
            <span> and </span>
            <SelectableLayerToken
              logo={LOGO_MAP["claude"]}
              active={activeId === "claude"}
              direction={direction}
              onSelect={handleSelectLayer}
            />
            <span> with </span>
            <SelectableLayerToken
              logo={LOGO_MAP["nextjs"]}
              active={activeId === "nextjs"}
              direction={direction}
              onSelect={handleSelectLayer}
            />
            <span>, </span>
            <SelectableLayerToken
              logo={LOGO_MAP["pytorch"]}
              active={activeId === "pytorch"}
              direction={direction}
              onSelect={handleSelectLayer}
            />
            <span>, </span>
            <SelectableLayerToken
              logo={LOGO_MAP["threejs"]}
              active={activeId === "threejs"}
              direction={direction}
              onSelect={handleSelectLayer}
            />
            <span> and </span>
            <SelectableLayerToken
              logo={LOGO_MAP["postgres"]}
              active={activeId === "postgres"}
              direction={direction}
              onSelect={handleSelectLayer}
            />
            <span> to ship fast, human-friendly products.</span>
          </div>
        </div>

        {/* PART B: SINGLE-ROW ALTERNATING STRIP ("DAILY DRIVERS") */}
        <div className="border-y border-[var(--border)] py-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1 shrink-0">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--accent)] font-semibold block">
              Daily Toolchain
            </span>
            <p className="font-sans text-xs sm:text-sm text-[var(--fg-muted)]">
              AI-native editors alongside production runtimes
            </p>
          </div>

          <div className="min-h-[42px] flex items-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={driverSetIdx}
                className="flex flex-wrap items-center gap-5 sm:gap-8"
              >
                {driverLogos.map((logo, idx) => (
                  <motion.div
                    key={logo.id}
                    initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -10, filter: "blur(6px)" }}
                    transition={{ duration: 0.35, delay: idx * 0.055, ease: [0.16, 1, 0.3, 1] }}
                    className="flex items-center gap-2 text-[var(--fg)]"
                  >
                    {logo.renderIcon("h-5 w-5")}
                    <span className="font-mono text-xs font-medium tracking-wide">
                      {logo.name}
                    </span>
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* PART C: MULTI-ROW ARCHITECTURAL LOGO CLOUD (3 OPPOSITE-SCROLLING ROWS + EMPTY TILES) */}
        <div className="space-y-3 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
          {[
            { tiles: ROW_1_TILES, anim: "animate-logo-scroll-left" },
            { tiles: ROW_2_TILES, anim: "animate-logo-scroll-right" },
            { tiles: ROW_3_TILES, anim: "animate-logo-scroll-left" },
          ].map((row, rIdx) => (
            <div key={rIdx} className="flex overflow-hidden">
              <div className={`flex shrink-0 gap-3 marquee-track ${row.anim}`}>
                {row.tiles.map((tile, tIdx) =>
                  tile.kind === "empty" || !tile.logo ? (
                    <div
                      key={`empty-${rIdx}-${tIdx}`}
                      aria-hidden="true"
                      className="w-24 sm:w-32 h-14 sm:h-16 rounded-xl border border-[var(--border)]/45 bg-[var(--bg)]/25 shrink-0"
                    />
                  ) : (
                    <div
                      key={`${tile.logo.id}-${rIdx}-${tIdx}`}
                      data-cursor-label={tile.logo.role.toUpperCase()}
                      className="group flex items-center gap-3 px-4 sm:px-5 h-14 sm:h-16 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)] hover:border-[var(--accent)] transition-colors duration-300 shrink-0"
                    >
                      <span className="transition-transform duration-300 group-hover:scale-110">
                        {tile.logo.renderIcon("h-5 w-5 sm:h-6 sm:w-6")}
                      </span>
                      <div className="flex flex-col">
                        <span className="font-mono text-xs font-semibold leading-tight whitespace-nowrap">
                          {tile.logo.name}
                        </span>
                        <span className="font-mono text-[9px] uppercase tracking-wider text-[var(--fg-subtle)] whitespace-nowrap">
                          {tile.logo.role}
                        </span>
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>
          ))}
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
