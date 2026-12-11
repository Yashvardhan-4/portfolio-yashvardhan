"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  carouselPlaceholderProjects,
  archiveProjects,
  ProjectItem,
} from "@/data/carouselProjects";
import { ShivkushDiagram } from "./ProjectDiagrams";
import { LiquidArtPlane } from "./LiquidArtPlane";
import { ElasticDivider } from "@/components/ui/ElasticDivider";
import { MagneticPill } from "@/components/ui/MagneticPill";
import { useTheme } from "@/context/ThemeContext";
import { playPaperFlick, playSoftClick } from "@/lib/tactileSound";
import {
  ArrowUpRight,
  Github,
  X,
  ExternalLink,
  CheckCircle2,
  Sparkles,
  Wrench,
} from "lucide-react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
  MotionValue,
} from "framer-motion";

interface OrigamiProjectCardProps {
  project: ProjectItem;
  index: number;
  total: number;
  deckProgress: MotionValue<number>;
  isDesktop: boolean;
  onInspect: (project: ProjectItem) => void;
  setSpreadRef: (el: HTMLElement | null) => void;
}

function OrigamiProjectCard({
  project,
  index,
  total,
  deckProgress,
  isDesktop,
  onInspect,
  setSpreadRef,
}: OrigamiProjectCardProps) {
  const isLast = index === total - 1;
  const segStart = index / total + 0.03;
  const segEnd = Math.min(1, (index + 1.05) / total);
  const targetScale = 0.905 + index * 0.016;

  const scale = useTransform(
    deckProgress,
    [segStart, segEnd],
    isLast || !isDesktop ? [1, 1] : [1, targetScale]
  );
  const rotateX = useTransform(
    deckProgress,
    [segStart, segEnd],
    isLast || !isDesktop ? [0, 0] : [0, -3.5]
  );
  const foldY = useTransform(
    deckProgress,
    [segStart, segEnd],
    isLast || !isDesktop ? [0, 0] : [0, -12]
  );
  const dimOpacity = useTransform(
    deckProgress,
    [segStart, segEnd],
    isLast || !isDesktop ? [0, 0] : [0, 0.22]
  );

  return (
    <div
      ref={setSpreadRef}
      style={
        isDesktop
          ? { top: `${82 + index * 22}px`, zIndex: 10 + index }
          : undefined
      }
      className="lg:sticky transition-shadow duration-300"
    >
      <motion.article
        style={{
          scale,
          rotateX,
          y: foldY,
          transformPerspective: 1200,
          transformOrigin: "top center",
        }}
        className="group relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-card)] shadow-[0_24px_64px_rgba(0,0,0,0.16)] will-change-transform transition-colors duration-300 hover:border-[var(--accent)]/60"
      >
        {/* Ambient fold dim veil as deeper plates stack beneath */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: dimOpacity }}
          className="pointer-events-none absolute inset-0 z-20 bg-black"
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center p-5 sm:p-8 lg:p-10">
          {/* Interactive Liquid-Silk WebGL Artwork (7 Cols) */}
          <div className="lg:col-span-7">
            <div
              role="button"
              tabIndex={0}
              onClick={() => onInspect(project)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onInspect(project);
                }
              }}
              data-cursor-label="UNFOLD STORY"
              aria-label={`Open full story for ${project.title}`}
              className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg)] shadow-xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <LiquidArtPlane src={project.src} alt={project.alt} />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/60 via-black/15 to-transparent"
              />
              <div className="pointer-events-none absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between text-white/90 font-mono text-[10px] uppercase tracking-[0.14em]">
                <span className="px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/15 tabular-nums">
                  {project.index} · {project.category}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/15">
                  {project.year}
                </span>
              </div>
            </div>
          </div>

          {/* Concise Recruiter Narrative + Proof Points (5 Cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--accent)]">
                <span className="font-semibold">{project.roleOrType}</span>
                <span className="text-[var(--fg-subtle)] tabular-nums">
                  FOLIO {project.index} / 0{total}
                </span>
              </div>

              <h3 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] text-[var(--fg)] tracking-[-0.025em] leading-[1.02]">
                {project.title}
              </h3>

              <p className="font-display text-sm sm:text-base font-medium text-[var(--fg)]/90 leading-snug">
                {project.humanHook}
              </p>

              <p className="font-sans text-xs sm:text-sm leading-[1.68] text-[var(--fg-muted)] max-w-prose [text-wrap:pretty]">
                {project.humanStory}
              </p>
            </div>

            {/* Clean Hairline Metrics Row */}
            <div className="grid grid-cols-3 gap-3 border-y border-[var(--border)] py-3.5">
              {project.humanMetrics.map((m, mIdx) => (
                <div key={mIdx} className="space-y-1">
                  <span className="block font-mono text-[10px] uppercase tracking-wider text-[var(--fg-subtle)] truncate">
                    {m.label}
                  </span>
                  <span className="block font-mono text-xs sm:text-sm font-semibold text-[var(--fg)] tabular-nums">
                    {m.value}
                  </span>
                </div>
              ))}
            </div>

            {/* Action Bar */}
            <div className="pt-0.5 flex flex-wrap items-center gap-2.5">
              <MagneticPill
                as="button"
                type="button"
                variant="primary"
                cursorLabel="EXPLORE"
                onClick={() => onInspect(project)}
                className="px-4 py-2 font-mono text-xs font-semibold"
              >
                <span>Explore Story</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </MagneticPill>

              {project.liveUrl && (
                <MagneticPill
                  as="a"
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="secondary"
                  cursorLabel="LIVE SITE"
                  className="px-4 py-2 font-mono text-xs"
                >
                  <span>Live Demo</span>
                  <ExternalLink className="h-3 w-3" />
                </MagneticPill>
              )}

              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor-label="GITHUB"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)] hover:border-[var(--accent)] font-mono text-xs transition-colors"
                >
                  <Github className="h-3.5 w-3.5" />
                  <span>Code</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </motion.article>
    </div>
  );
}

export function SelectedWork() {
  const { theme } = useTheme();
  const isLight = theme === "light";

  const [activeMoodIndex, setActiveMoodIndex] = useState(0);
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [modalTab, setModalTab] = useState<"story" | "engineering">("story");
  const [isDesktop, setIsDesktop] = useState(false);
  const [activeShutter, setActiveShutter] = useState(0);

  const deckRef = useRef<HTMLDivElement | null>(null);
  const spreadRefs = useRef<(HTMLElement | null)[]>([]);

  const { scrollYProgress: deckProgress } = useScroll({
    target: deckRef,
    offset: ["start start", "end end"],
  });

  useEffect(() => {
    const checkViewport = () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setIsDesktop(window.innerWidth >= 1024 && !reduced);
    };
    checkViewport();
    window.addEventListener("resize", checkViewport, { passive: true });
    return () => window.removeEventListener("resize", checkViewport);
  }, []);

  // Track active chapter mood wash
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const observers: IntersectionObserver[] = [];

    spreadRefs.current.forEach((el, idx) => {
      if (!el) return;
      const io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setActiveMoodIndex(idx);
          }
        },
        { threshold: 0.45 }
      );
      io.observe(el);
      observers.push(io);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  // Close case study modal cleanly on Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && activeProject) {
        closeProjectModal();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const openProjectModal = (project: ProjectItem) => {
    playPaperFlick();
    setActiveProject(project);
    setModalTab("story");
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("sprout-inspect-modal", { detail: { open: true, title: project.title } })
      );
      window.dispatchEvent(new CustomEvent("sprout-chapter-react"));
    }
  };

  const closeProjectModal = () => {
    playSoftClick();
    setActiveProject(null);
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("sprout-inspect-modal", { detail: { open: false } })
      );
    }
  };

  const handleShutterActivate = (idx: number) => {
    if (activeShutter !== idx) {
      setActiveShutter(idx);
      playPaperFlick();
    }
  };

  const activeMood =
    carouselPlaceholderProjects[activeMoodIndex] || carouselPlaceholderProjects[0];
  const moodTint = isLight ? activeMood.moodLight : activeMood.moodDark;

  return (
    <section
      id="work"
      aria-label="Selected Projects and Stories"
      className="relative w-full bg-[var(--bg)] pb-24 sm:pb-36 scroll-mt-16 transition-colors duration-500"
    >
      {/* Elastic Silk Arch Boundary */}
      <ElasticDivider fill="var(--bg)" className="-mt-10 sm:-mt-16 relative z-20" />

      {/* Studio Ghibli Waterfall Veil (Strictly Light Mode) */}
      {isLight && (
        <div
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
          aria-hidden="true"
        >
          <div
            className="absolute inset-0 w-full h-full bg-cover bg-center opacity-22 mix-blend-multiply"
            style={{ backgroundImage: `url('/images/ghibli-mossy-waterfall.jpg')` }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[var(--bg)] via-transparent to-[var(--bg)] opacity-90" />
          <div className="absolute inset-0 bg-gradient-to-r from-[var(--bg)]/85 via-transparent to-[var(--bg)]/85" />
        </div>
      )}

      {/* Living Color-Shifting Chapter Mood Wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 transition-all duration-1000 ease-out"
        style={{
          background: `radial-gradient(ellipse 75% 45% at 50% 42%, ${moodTint}, transparent 75%)`,
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-16 pt-12 sm:pt-16">
        {/* Section Editorial Header */}
        <div className="mb-12 sm:mb-16 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-10 border-b border-[var(--border)]">
          <div className="lg:col-span-7">
            <span className="font-mono text-[11px] text-[var(--accent)] tracking-[0.14em] uppercase font-semibold flex items-center gap-2">
              {isLight && <span aria-hidden="true">🌿</span>}
              03 · Selected Works
            </span>
            <h2 className="mt-2.5 font-serif text-4xl sm:text-6xl lg:text-[4.25rem] font-normal text-[var(--fg)] tracking-[-0.03em] leading-[0.96] [text-wrap:balance]">
              Crafted for real impact.
            </h2>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-end lg:items-end">
            <p className="font-sans text-sm sm:text-base leading-[1.65] text-[var(--fg-muted)] max-w-prose [text-wrap:pretty]">
              Five flagship stories stacked as an interactive archival deck — scroll to fold each plate into depth, or unfold any story.
            </p>
          </div>
        </div>

        {/* PART A: ORIGAMI DEPTH-FOLDING STICKY PROJECT DECK */}
        <div
          ref={deckRef}
          className="relative space-y-10 sm:space-y-14 lg:space-y-24 pb-8"
        >
          {carouselPlaceholderProjects.map((project, index) => (
            <OrigamiProjectCard
              key={project.id}
              project={project}
              index={index}
              total={carouselPlaceholderProjects.length}
              deckProgress={deckProgress}
              isDesktop={isDesktop}
              onInspect={openProjectModal}
              setSpreadRef={(el) => {
                spreadRefs.current[index] = el;
              }}
            />
          ))}
        </div>

        {/* PART B: KINETIC ACCORDION SHUTTER GALLERY ("More Verified Works") */}
        <div className="mt-20 sm:mt-28 pt-14 border-t border-[var(--border)] relative">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)] font-semibold block">
                More Verified Works
              </span>
              <h3 className="mt-1 font-serif text-3xl sm:text-4xl text-[var(--fg)] tracking-tight">
                Hackathons &amp; Foundations
              </h3>
            </div>
            <Link
              href="/projects"
              data-cursor-label="FULL ARCHIVE"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--fg-muted)] hover:text-[var(--accent)] transition-colors"
            >
              <span>View Complete Register (8 Projects)</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-card)] overflow-hidden flex flex-col lg:flex-row lg:h-[460px] divide-y lg:divide-y-0 lg:divide-x divide-[var(--border)] shadow-xl">
            {archiveProjects.map((item, idx) => {
              const isActive = activeShutter === idx;
              const numLabel = `0${idx + 6}`;

              return (
                <div
                  key={item.id}
                  onMouseEnter={() => handleShutterActivate(idx)}
                  onFocus={() => handleShutterActivate(idx)}
                  onClick={() => handleShutterActivate(idx)}
                  tabIndex={0}
                  data-cursor-label={isActive ? "OPEN CASE STUDY" : "EXPAND SHUTTER"}
                  className={`group relative overflow-hidden cursor-pointer transition-[flex-grow,min-height] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-none ${
                    isActive
                      ? "min-h-[340px] lg:min-h-0 lg:flex-[3.4]"
                      : "min-h-[110px] lg:min-h-0 lg:flex-[1]"
                  }`}
                >
                  {/* Full-bleed Dedicated Nano Banana 3 Cover */}
                  <img
                    src={item.previewImage}
                    alt={item.title}
                    className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isActive
                        ? "scale-100 opacity-100 brightness-95"
                        : "scale-110 opacity-45 grayscale-[30%] brightness-50"
                    }`}
                  />

                  {/* Scrim Overlay */}
                  <div
                    aria-hidden="true"
                    className={`absolute inset-0 transition-opacity duration-500 ${
                      isActive
                        ? "bg-gradient-to-t from-black/85 via-black/35 to-black/15"
                        : "bg-black/55"
                    }`}
                  />

                  {/* Active Panel Expanded Content */}
                  {isActive ? (
                    <div className="relative z-10 h-full flex flex-col justify-between p-6 sm:p-8 text-white">
                      <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em]">
                        <span className="px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 tabular-nums">
                          {numLabel} · {item.category}
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/15 tabular-nums">
                          {item.year}
                        </span>
                      </div>

                      <div className="space-y-3 max-w-lg">
                        <h4 className="font-serif text-2xl sm:text-4xl tracking-tight leading-tight text-white">
                          {item.title}
                        </h4>
                        <p className="font-sans text-xs sm:text-sm text-white/85 leading-relaxed">
                          {item.summary}
                        </p>
                        <div className="pt-2 flex flex-wrap items-center gap-3">
                          <Link
                            href={`/projects/${item.slug}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              playSoftClick();
                            }}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-black font-mono text-xs font-semibold hover:bg-white/90 transition-colors"
                          >
                            <span>Read Case Study</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                          <span className="font-mono text-[11px] text-white/75">
                            {item.outcome}
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Inactive Shutter Spine */
                    <div className="relative z-10 h-full flex lg:flex-col items-center justify-between p-5 sm:p-6 text-white/80">
                      <span className="font-mono text-xs tracking-[0.16em] tabular-nums font-semibold">
                        {numLabel}
                      </span>
                      <span className="font-serif text-lg sm:text-xl tracking-tight text-white/90 lg:[writing-mode:vertical-rl] lg:rotate-180 truncate max-w-[260px]">
                        {item.title}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-widest text-white/60 tabular-nums">
                        {item.year}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Full-Screen Curved Curtain Case-Study Takeover Modal */}
      <AnimatePresence>
        {activeProject && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto bg-[var(--bg)]/85 backdrop-blur-lg"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-project-title"
            onClick={closeProjectModal}
          >
            <motion.div
              data-lenis-prevent
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: 40, scale: 0.94, borderRadius: "2.5rem" }}
              animate={{ opacity: 1, y: 0, scale: 1, borderRadius: "1rem" }}
              exit={{ opacity: 0, y: 30, scale: 0.96, borderRadius: "2rem" }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto border border-[var(--border)] bg-[var(--surface)] shadow-2xl p-5 sm:p-9 space-y-6"
            >
              {/* Modal Top Bar */}
              <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] pb-5">
                <div>
                  <span className="font-mono text-[11px] text-[var(--accent)] uppercase tracking-[0.14em] font-semibold block">
                    {activeProject.index} · {activeProject.category} · {activeProject.year}
                  </span>
                  <h3
                    id="modal-project-title"
                    className="mt-1.5 font-serif text-3xl sm:text-4xl text-[var(--fg)] tracking-tight"
                  >
                    {activeProject.title}
                  </h3>
                  <p className="mt-1 font-sans text-xs sm:text-sm text-[var(--fg-muted)]">
                    {activeProject.subtitle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeProjectModal}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg)] text-[var(--fg-muted)] hover:text-[var(--fg)] hover:border-[var(--accent)] transition-colors cursor-pointer"
                  aria-label="Close project modal"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Dual-Audience Tab Switcher */}
              <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border)] pb-3 font-mono text-xs">
                <button
                  type="button"
                  onClick={() => {
                    playSoftClick();
                    setModalTab("story");
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full transition-colors cursor-pointer ${
                    modalTab === "story"
                      ? "bg-[var(--fg)] text-[var(--bg)] font-semibold"
                      : "border border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)]"
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>The Story (Overview)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSoftClick();
                    setModalTab("engineering");
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full transition-colors cursor-pointer ${
                    modalTab === "engineering"
                      ? "bg-[var(--fg)] text-[var(--bg)] font-semibold"
                      : "border border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)]"
                  }`}
                >
                  <Wrench className="h-3.5 w-3.5" />
                  <span>Under the Hood (For Engineers)</span>
                </button>
              </div>

              {/* Tab 1: Plain-English Human Story */}
              {modalTab === "story" && (
                <div className="space-y-6">
                  <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg)]">
                    <img
                      src={activeProject.src}
                      alt={activeProject.alt}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>

                  <p className="font-serif text-xl sm:text-2xl text-[var(--fg)] leading-relaxed">
                    {activeProject.humanHook}
                  </p>

                  <p className="font-sans text-sm sm:text-base text-[var(--fg-muted)] leading-[1.7] max-w-prose">
                    {activeProject.humanStory}
                  </p>

                  <div className="space-y-3 border-t border-[var(--border)] pt-5">
                    <h4 className="font-mono text-xs uppercase tracking-wider text-[var(--accent)] font-semibold">
                      Why It Matters
                    </h4>
                    <ul className="space-y-2.5 font-sans text-sm text-[var(--fg-muted)]">
                      {activeProject.highlights.map((highlight, hIdx) => (
                        <li key={hIdx} className="flex items-start gap-2.5">
                          <CheckCircle2 className="h-4 w-4 text-[var(--accent)] shrink-0 mt-0.5" />
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* Tab 2: Deep Technical Breakdown for SWE Reviewers */}
              {modalTab === "engineering" && (
                <div className="space-y-6">
                  <div className="space-y-3">
                    <h4 className="font-mono text-xs uppercase tracking-wider text-[var(--accent)] font-semibold">
                      Verified Architecture &amp; Engineering Specs
                    </h4>
                    <ul className="space-y-3 font-sans text-sm text-[var(--fg)] leading-relaxed">
                      {activeProject.engineeringHighlights.map((spec, sIdx) => (
                        <li
                          key={sIdx}
                          className="flex items-start gap-3 border-t border-[var(--border)] pt-3 first:border-t-0 first:pt-0"
                        >
                          <span className="font-mono text-[11px] text-[var(--accent)] mt-0.5 shrink-0 tabular-nums">
                            0{sIdx + 1}
                          </span>
                          <span>{spec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {activeProject.id === "shivkush-consultancy" && <ShivkushDiagram />}

                  <div className="border-t border-[var(--border)] pt-5">
                    <h4 className="font-mono text-xs uppercase tracking-wider text-[var(--accent)] font-semibold mb-3">
                      Core Stack
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {activeProject.stack.map((tech) => (
                        <span
                          key={tech}
                          className="font-mono text-xs text-[var(--fg)] bg-[var(--bg)] border border-[var(--border)] px-3 py-1 rounded-full"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Modal Bottom Action Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-5">
                <div className="flex flex-wrap items-center gap-2.5">
                  {activeProject.liveUrl && (
                    <a
                      href={activeProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--fg)] text-[var(--bg)] font-mono text-xs font-semibold hover:opacity-90 transition-opacity"
                    >
                      <span>Open Live Site</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {activeProject.githubUrl && (
                    <a
                      href={activeProject.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)] font-mono text-xs hover:border-[var(--accent)] transition-colors"
                    >
                      <Github className="h-3.5 w-3.5" />
                      <span>Source Code</span>
                    </a>
                  )}
                  <Link
                    href={`/projects/${activeProject.slug}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)] hover:border-[var(--accent)] font-mono text-xs transition-colors"
                  >
                    <span>Full Case Study Page</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <button
                  type="button"
                  onClick={closeProjectModal}
                  className="font-mono text-xs text-[var(--fg-muted)] hover:text-[var(--fg)] cursor-pointer"
                >
                  Close [Esc]
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}

export default SelectedWork;
