"use client";

import "./pinboard.css";
import { MilestoneIris } from "./MilestoneIris";
import React, { useState, useRef, useEffect, useMemo } from "react";
import { motion, useMotionValue, animate, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  RotateCcw,
  X,
  ExternalLink,
  Award,
  CheckCircle2,
  Paperclip,
} from "lucide-react";
import { profile } from "@/data/profile";
import { CountUp } from "@/components/ui/CountUp";
import { ElasticDivider } from "@/components/ui/ElasticDivider";
import { useTheme } from "@/context/ThemeContext";

interface LeetCodeStats {
  totalSolved: number;
  easy: number;
  medium: number;
  hard: number;
  live: boolean;
  profileUrl: string;
}

const DEFAULT_LEETCODE_STATS: LeetCodeStats = {
  totalSolved: 371,
  easy: 179,
  medium: 153,
  hard: 39,
  live: false,
  profileUrl: profile.leetcode,
};

interface BoardArtifact {
  id: string;
  kind:
    | "polaroid"
    | "receipt"
    | "parchment"
    | "index-card"
    | "ticket"
    | "hang-tag"
    | "sticky";
  eyebrow: string;
  title: string;
  subtitle: string;
  badge: string;
  restAngle: number;
  backHeadline: string;
  backStory: string;
  backBullets: string[];
  image?: string;
  links?: { label: string; href: string }[];
}

function buildArtifacts(lc: LeetCodeStats): BoardArtifact[] {
  return [
    {
      id: "hackerrank-orchestrate",
      kind: "polaroid",
      eyebrow: "HackerRank · Dec 2026",
      title: "HackerRank Orchestrate",
      subtitle: "Final Rank #198 / 4,459 · Top 4.5%",
      badge: "Top 4.5%",
      restAngle: -2.2,
      image: "/images/hackerrank-orchestrate.webp",
      backHeadline: "Ranked #198 Out of 4,459 Builders Globally",
      backStory:
        "Built and deployed an autonomous AI agent in the December 2026 edition of HackerRank's Orchestrate global challenge, finishing in the top 4.5% worldwide.",
      backBullets: [
        "Final verified rank: #198 out of 4,459 participants",
        "Designed, tested, and deployed a working AI agent under competition constraints",
        "Verified directly on HackerRank alongside 5-Star C++ standing",
      ],
      links: [{ label: "HackerRank Profile", href: profile.hackerrank }],
    },
    {
      id: "pccoe-btech",
      kind: "index-card",
      eyebrow: "B.Tech Computer Engineering",
      title: "PCCOE Pune",
      subtitle: "Third Year · Through Semester 5",
      badge: "Batch of 2028",
      restAngle: 2.1,
      backHeadline: "Academic Standing & Core Coursework",
      backStory:
        "Pursuing a Bachelor of Technology in Computer Engineering at Pimpri Chinchwad College of Engineering (PCCOE), Pune with a 9.05 CGPA through Semester 5.",
      backBullets: [
        "9.05 / 10.0 CGPA through Semester 5 · Expected Graduation May 2028",
        "Coursework: DSA, DBMS, OOP, Operating Systems, Networks & Machine Learning",
        "Balancing consistent Dean-level academics with real commercial shipping",
      ],
    },
    {
      id: "shivkush-contract",
      kind: "receipt",
      eyebrow: "Paid Commercial Client",
      title: "Shivkush Hi-Tech Nursery",
      subtitle: "Dec 2025 – May 2026 · Ahilyanagar",
      badge: "100% Accuracy",
      restAngle: 1.6,
      backHeadline: "Real Business Software Under Pressure",
      backStory:
        "Hired on a paid freelance contract as sole engineer to build both a complete daily-operations ERP (billing, bookings, inventory, staff) and an offline-ready English/Marathi 3D storefront for rural farmers.",
      backBullets: [
        "18.5K+ lines of production Next.js 16 & PostgreSQL code across 18 migrations",
        "Instant <300ms 10,000-row Excel exports & zero inventory overselling",
        "93.9% lighter WebP images & 83.9% lighter interactive 3D plant models",
      ],
      links: [{ label: "Visit Live Storefront", href: "https://shivkush-hi-tech-nursery.vercel.app/" }],
    },
    {
      id: "competitive-bigcode",
      kind: "ticket",
      eyebrow: "Google BigCode & CP",
      title: "Problem Solving Record",
      subtitle: "Google BigCode 2026 · Round 2 Qualifier",
      badge: "Top 1,500",
      restAngle: -1.5,
      backHeadline: "Verified Competitive Engineering Profiles",
      backStory: `Round 2 qualifier (Top 1,500) in Google BigCode 2026 alongside ${lc.totalSolved}+ LeetCode problems and 650+ algorithmic solutions across platforms.`,
      backBullets: [
        `LeetCode: ${lc.totalSolved} solved (${lc.easy}E / ${lc.medium}M / ${lc.hard}H) · @yashvardhan_4`,
        "Codeforces: Pupil (Max 1227, 200+ solved) · CodeChef: 2-Star (Peak 1513)",
        "HackerRank: 5-Star in C++ & Orchestrate #198 / 4,459",
      ],
      links: [
        { label: "LeetCode", href: profile.leetcode },
        { label: "Codeforces", href: profile.codeforces },
        { label: "CodeChef", href: profile.codechef },
        { label: "HackerRank", href: profile.hackerrank },
      ],
    },
    {
      id: "sih-2024",
      kind: "sticky",
      eyebrow: "Smart India Hackathon 2024",
      title: "PralayVeer MVP",
      subtitle: "Qualified in PCCOE's Internal Selection",
      badge: "24h Sprint",
      restAngle: 2.8,
      backHeadline: "Qualified in PCCOE's Internal SIH 2024 Selection",
      backStory:
        "Qualified in PCCOE's internal Smart India Hackathon 2024 selection by building a rapid-response disaster preparedness MVP — focused on helping everyday people locate shelters over degraded mobile networks.",
      backBullets: [
        "High-contrast accessible interface legible in high-stress conditions",
        "Lightweight geospatial routing built for low-bandwidth 2G/3G zones",
        "Qualified through PCCOE's internal SIH 2024 selection round with a working prototype",
      ],
    },
    {
      id: "nptel-iot",
      kind: "parchment",
      eyebrow: "IIT Kharagpur · NPTEL",
      title: "Internet of Things",
      subtitle: "NPTEL Elite Topper · Jul–Oct 2026",
      badge: "Top 5% · 91/100",
      restAngle: 1.4,
      backHeadline: "Ranked Top 5% Out of 82,864 Learners",
      backStory:
        "Awarded NPTEL Elite Top 5% National Topper certification by IIT Kharagpur after proctored national examination scoring 91/100.",
      backBullets: [
        "Score: 91 / 100 nationwide ranking in Top 5%",
        "Covered connected sensor networks, MQTT/CoAP & edge architectures",
        "82,864 participating learners across India",
      ],
    },
    {
      id: "nptel-graph",
      kind: "hang-tag",
      eyebrow: "IIT Madras · NPTEL",
      title: "Algorithmic Graph Theory",
      subtitle: "12-Week IIT Curriculum · Jan–Apr 2025",
      badge: "Elite + Silver",
      restAngle: -2.4,
      backHeadline: "Foundational Rigor in Networks & Flow",
      backStory:
        "Completed an intensive 12-week IIT Madras & IIT Kharagpur curriculum mastering routing, flows, bipartite matching, and computational limits.",
      backBullets: [
        "Elite + Silver proctored national certification (77 / 100)",
        "Inspired both my C++ suite and TRACE-X financial network analysis",
        "Bridges clean mathematical modeling with real product engineering",
      ],
    },
  ];
}

interface PinnedWrapperProps {
  artifact: BoardArtifact;
  index: number;
  isDesktop: boolean;
  boardRef: React.RefObject<HTMLDivElement | null>;
  resetTick: number;
  onInspect: (artifact: BoardArtifact) => void;
  onMoved: () => void;
  children: React.ReactNode;
}

function PinnedWrapper({
  artifact,
  index,
  isDesktop,
  boardRef,
  resetTick,
  onInspect,
  onMoved,
  children,
}: PinnedWrapperProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const downPos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (resetTick === 0) return;
    animate(x, 0, { type: "spring", stiffness: 240, damping: 22 });
    animate(y, 0, { type: "spring", stiffness: 240, damping: 22 });
  }, [resetTick, x, y]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    downPos.current = { x: e.clientX, y: e.clientY };
  };

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("a")) return;
    const dist = Math.hypot(e.clientX - downPos.current.x, e.clientY - downPos.current.y);
    if (dist > 7) return;
    onInspect(artifact);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("sprout-chapter-react"));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onInspect(artifact);
    }
  };

  return (
    <motion.div
      role="button"
      tabIndex={0}
      aria-label={`Inspect ${artifact.title} — ${artifact.subtitle}`}
      drag={isDesktop}
      dragConstraints={boardRef}
      dragElastic={0.12}
      dragMomentum={false}
      onDragStart={onMoved}
      whileHover={{ y: -4, scale: 1.015, zIndex: 25 }}
      whileDrag={{ scale: 1.045, rotate: 0, zIndex: 40 }}
      initial={{ opacity: 0, y: 22, rotate: 0 }}
      whileInView={{
        opacity: 1,
        y: 0,
        rotate: isDesktop ? artifact.restAngle : artifact.restAngle * 0.45,
      }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.55, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
      style={{ x, y }}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      data-cursor-label={isDesktop ? "INSPECT OR DRAG" : "INSPECT"}
      className={`board-artifact relative select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-sm ${
        isDesktop ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"
      }`}
    >
      {children}
    </motion.div>
  );
}

export function AboutPhilosophy() {
  const { theme } = useTheme();
  const isLight = theme === "light";
  const boardRef = useRef<HTMLDivElement | null>(null);
  const [isDesktop, setIsDesktop] = useState(false);
  const [hasMovedPins, setHasMovedPins] = useState(false);
  const [resetTick, setResetTick] = useState(0);
  const [leetcodeStats, setLeetcodeStats] = useState<LeetCodeStats>(DEFAULT_LEETCODE_STATS);
  const [selectedArtifact, setSelectedArtifact] = useState<BoardArtifact | null>(null);

  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 1024);
    check();
    window.addEventListener("resize", check, { passive: true });
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/leetcode")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data || typeof data.totalSolved !== "number") return;
        setLeetcodeStats({
          totalSolved: data.totalSolved,
          easy: typeof data.easy === "number" ? data.easy : DEFAULT_LEETCODE_STATS.easy,
          medium: typeof data.medium === "number" ? data.medium : DEFAULT_LEETCODE_STATS.medium,
          hard: typeof data.hard === "number" ? data.hard : DEFAULT_LEETCODE_STATS.hard,
          live: Boolean(data.live),
          profileUrl: typeof data.profileUrl === "string" ? data.profileUrl : profile.leetcode,
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedArtifact) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedArtifact(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedArtifact]);

  const artifacts = useMemo(() => buildArtifacts(leetcodeStats), [leetcodeStats]);
  const byId = useMemo(
    () => Object.fromEntries(artifacts.map((a) => [a.id, a])) as Record<string, BoardArtifact>,
    [artifacts]
  );

  const handleResetPins = () => {
    setResetTick((t) => t + 1);
    setHasMovedPins(false);
  };

  return (
    <section
      id="about"
      tabIndex={-1}
      data-chapter=""
      aria-label="Milestones, Experience, Education, and Honors"
      className="relative w-full bg-[var(--surface)] pb-16 sm:pb-24 overflow-hidden transition-colors duration-300"
    >
      {/* Elastic Silk Arch Transition */}
      <ElasticDivider fill="var(--surface)" className="-mt-10 sm:-mt-16 relative z-20" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-8 lg:px-12 pt-12 sm:pt-16">
        {/* Section Header */}
        <div className="mb-8 sm:mb-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end lg:pt-12 border-b border-[var(--border)] pb-7">
          <div className="lg:col-span-7">
            <span className="font-mono text-[11px] text-[var(--accent)] tracking-[0.14em] uppercase font-semibold flex items-center gap-2">
              03 · Milestones
            </span>
            <h2 className="mt-2.5 font-serif text-4xl sm:text-5xl lg:text-[4rem] font-normal text-[var(--fg)] tracking-[-0.03em] leading-[0.98] [text-wrap:balance]">
              Moments worth <em className="text-[var(--accent-secondary)]">keeping.</em>
            </h2>
          </div>

          <MilestoneIris />

          <div className="lg:col-span-2 flex lg:justify-end">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--fg-muted)]">
              Click any pin to inspect
            </span>
          </div>
        </div>

        {/* REALISTIC FRAMED PHYSICAL STUDIO PINBOARD */}
        <div className="studio-board-frame">
          {/* Four Corner Brass Frame Rivets */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2 left-2 h-2 w-2 rounded-full bg-amber-300/75 shadow-inner"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2 right-2 h-2 w-2 rounded-full bg-amber-300/75 shadow-inner"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2 left-2 h-2 w-2 rounded-full bg-amber-300/75 shadow-inner"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2 right-2 h-2 w-2 rounded-full bg-amber-300/75 shadow-inner"
          />

          <div
            ref={boardRef}
            className="studio-board-surface relative px-5 py-8 sm:px-9 sm:py-11 lg:px-11 lg:py-12"
          >
            {/* Subtle Connecting Atelier Twine Behind Artifacts (Desktop) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1200 760"
              preserveAspectRatio="none"
              className="pointer-events-none hidden lg:block absolute inset-0 w-full h-full opacity-55"
            >
              <path
                d="M 210 58 Q 410 135 600 84 T 990 105"
                fill="none"
                stroke={isLight ? "#8f3224" : "#c084fc"}
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <path
                d="M 205 470 Q 430 405 600 420 T 985 485"
                fill="none"
                stroke={isLight ? "#6b4423" : "#64748b"}
                strokeWidth="1.25"
                strokeDasharray="3 5"
              />
            </svg>

            {/* 3-Column Organic Studio Pinboard Masonry */}
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-9 items-start">
              {/* LEFT COLUMN: 1. HackerRank Polaroid + 2. PCCOE Ruled Index Card */}
              <div className="lg:col-span-4 flex flex-col gap-9">
                {/* ARTIFACT 1: POLAROID PHOTO PRINT HELD BY WASHI TAPE */}
                <PinnedWrapper
                  artifact={byId["hackerrank-orchestrate"]}
                  index={0}
                  isDesktop={isDesktop}
                  boardRef={boardRef}
                  resetTick={resetTick}
                  onInspect={setSelectedArtifact}
                  onMoved={() => setHasMovedPins(true)}
                >
                  <div
                    className={`relative pt-3.5 px-3.5 pb-5 shadow-md ${
                      isLight
                        ? "bg-[#fcfaf4] text-[#1c1917] border border-[#e7dfd1]"
                        : "bg-[#1a1c24] text-[#f4f4f6] border border-white/10"
                    }`}
                  >
                    {/* Two Angled Translucent Washi Tape Strips */}
                    <span
                      aria-hidden="true"
                      className="washi-tape pointer-events-none absolute -top-2.5 left-4 w-20 -rotate-[14deg]"
                      style={{
                        background: isLight
                          ? "rgba(74, 134, 104, 0.42)"
                          : "rgba(52, 211, 153, 0.34)",
                      }}
                    />
                    <span
                      aria-hidden="true"
                      className="washi-tape pointer-events-none absolute -top-2.5 right-4 w-20 rotate-[12deg]"
                      style={{
                        background: isLight
                          ? "rgba(217, 159, 89, 0.44)"
                          : "rgba(168, 85, 247, 0.35)",
                      }}
                    />

                    {/* Glossy Photo Window */}
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#060908] border border-black/15">
                      <img
                        src="/images/hackerrank-orchestrate.webp"
                        alt="Verified HackerRank Orchestrate Certificate — Rank #198 of 4,459"
                        width={960}
                        height={600}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-2 right-2 px-2 py-0.5 rounded-sm bg-black/75 font-mono text-[9px] uppercase tracking-wider text-emerald-300 border border-emerald-400/30">
                        Top 4.5%
                      </span>
                    </div>

                    {/* Polaroid Chin Caption */}
                    <div className="mt-3.5 flex items-end justify-between gap-2 px-1">
                      <div>
                        <p className="font-serif italic text-xl leading-tight">
                          HackerRank Orchestrate
                        </p>
                        <p className="mt-0.5 font-mono text-[10px] opacity-70">
                          Rank #<CountUp to={198} decimals={0} duration={1.4} /> / 4,459 · Dec 2026
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-0.5 font-mono text-[10px] opacity-75">
                        Inspect <ArrowUpRight className="h-3 w-3" />
                      </span>
                    </div>
                  </div>
                </PinnedWrapper>

                {/* ARTIFACT 2: RULED COLLEGE TRANSCRIPT INDEX CARD */}
                <PinnedWrapper
                  artifact={byId["pccoe-btech"]}
                  index={1}
                  isDesktop={isDesktop}
                  boardRef={boardRef}
                  resetTick={resetTick}
                  onInspect={setSelectedArtifact}
                  onMoved={() => setHasMovedPins(true)}
                >
                  <div
                    className={`index-card-lines relative pt-6 pb-5 px-5 border ${
                      isLight
                        ? "bg-[#fffdf7] text-[#1f1c18] border-[#ddd3c0]"
                        : "bg-[#171923] text-[#eef0f6] border-white/10"
                    }`}
                  >
                    {/* Brass Pushpin at Top Center */}
                    <span
                      aria-hidden="true"
                      className="pin-head pin-brass pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2"
                    />
                    {/* Red Margin Rule */}
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-y-0 left-9 w-px ${
                        isLight ? "bg-rose-400/45" : "bg-rose-400/30"
                      }`}
                    />

                    <div className="pl-6 space-y-2.5">
                      <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider opacity-65">
                        <span>Transcript · Sem 5</span>
                        <span>2024 – 2028</span>
                      </div>

                      <h3 className="font-serif text-2xl leading-tight">PCCOE Pune</h3>
                      <p className="font-mono text-[11px] opacity-75">
                        B.Tech Computer Engineering
                      </p>

                      {/* Hand-Circled CGPA Mark */}
                      <div className="pt-1 flex items-center gap-3">
                        <span className="relative inline-flex items-baseline gap-1 px-2.5 py-1 font-mono text-3xl font-bold tracking-tight">
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 120 52"
                            className="pointer-events-none absolute -inset-1 w-[calc(100%+8px)] h-[calc(100%+8px)]"
                          >
                            <ellipse
                              cx="60"
                              cy="26"
                              rx="54"
                              ry="21"
                              fill="none"
                              stroke={isLight ? "#b45309" : "#c084fc"}
                              strokeWidth="2"
                              strokeDasharray="310"
                              transform="rotate(-3 60 26)"
                              opacity="0.72"
                            />
                          </svg>
                          <CountUp to={9.05} decimals={2} duration={1.5} />
                        </span>
                        <span className="font-mono text-[11px] opacity-75 leading-tight">
                          / 10.0 CGPA
                          <br />
                          Dean-level standing
                        </span>
                      </div>
                    </div>
                  </div>
                </PinnedWrapper>
              </div>

              {/* CENTER COLUMN: 3. Binder-Clipped Client Receipt + 4. Live Ticket Stub + 5. Pinned Sticky Note */}
              <div className="lg:col-span-4 flex flex-col gap-9 lg:pt-5">
                {/* ARTIFACT 3: BINDER-CLIPPED CLIENT CONTRACT RECEIPT */}
                <PinnedWrapper
                  artifact={byId["shivkush-contract"]}
                  index={2}
                  isDesktop={isDesktop}
                  boardRef={boardRef}
                  resetTick={resetTick}
                  onInspect={setSelectedArtifact}
                  onMoved={() => setHasMovedPins(true)}
                >
                  <div className="relative pt-3">
                    {/* Metallic Binder Clip at Top Center */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-1 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center"
                    >
                      <span className="h-3.5 w-6 rounded-t-full border-2 border-slate-300/80 border-b-0" />
                      <span className="h-3.5 w-11 rounded-sm bg-gradient-to-b from-zinc-700 to-zinc-900 border border-white/15 shadow-md flex items-center justify-center">
                        <Paperclip className="h-2.5 w-2.5 text-zinc-300" />
                      </span>
                    </div>

                    <div
                      className={`relative px-5 pt-6 pb-5 font-mono border ${
                        isLight
                          ? "bg-[#f8f5ee] text-[#1e1b18] border-[#dcd3c4]"
                          : "bg-[#15171e] text-[#edf0f5] border-white/12"
                      }`}
                    >
                      <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.18em] opacity-75 border-b border-dashed border-current/25 pb-2.5">
                        <span>JOB TICKET · NO. 001</span>
                        <span className={isLight ? "text-emerald-800 font-bold" : "text-emerald-400 font-bold"}>
                          PAID CLIENT
                        </span>
                      </div>

                      <div className="py-3.5 space-y-1">
                        <h3 className="font-serif text-2xl leading-tight font-normal">
                          Shivkush Hi-Tech Nursery
                        </h3>
                        <p className="text-[10px] opacity-70">
                          Dec 2025 – May 2026 · Ahilyanagar
                        </p>
                      </div>

                      <div className="border-t border-b border-dashed border-current/25 py-2.5 space-y-1 text-[10px]">
                        <div className="flex justify-between">
                          <span className="opacity-70">Ledger Accuracy</span>
                          <span className="font-bold">
                            <CountUp to={100} decimals={0} duration={1.4} />%
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="opacity-70">Stack</span>
                          <span>Next.js 16 · Postgres</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="opacity-70">Scope</span>
                          <span>ERP + Bilingual 3D PWA</span>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between text-[10px]">
                        <span className="inline-flex items-center gap-1 opacity-75">
                          <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                          Shipped to production
                        </span>
                        <a
                          href="https://shivkush-hi-tech-nursery.vercel.app/"
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-0.5 underline underline-offset-4 hover:text-[var(--accent)]"
                        >
                          Live <ArrowUpRight className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  </div>
                </PinnedWrapper>

                {/* ARTIFACT 4: NOTCHED LIVE-SYNCED TELEMETRY TICKET STUB */}
                <PinnedWrapper
                  artifact={byId["competitive-bigcode"]}
                  index={3}
                  isDesktop={isDesktop}
                  boardRef={boardRef}
                  resetTick={resetTick}
                  onInspect={setSelectedArtifact}
                  onMoved={() => setHasMovedPins(true)}
                >
                  <div className="relative">
                    {/* Emerald Pushpin */}
                    <span
                      aria-hidden="true"
                      className="pin-head pin-emerald pointer-events-none absolute -top-2.5 left-7 z-20"
                    />

                    <div
                      className={`ticket-stub relative px-5 pt-6 pb-5 border ${
                        isLight
                          ? "bg-[#f2f7f4] text-[#13221b] border-[#bfd4c8]"
                          : "bg-[#121a22] text-[#e6f3f0] border-emerald-400/25"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-[0.16em]">
                        <span className="opacity-75">ADMIT · BIGCODE ROUND 2</span>
                        <span
                          className={`px-2 py-0.5 rounded-sm font-bold ${
                            isLight
                              ? "bg-amber-600/15 text-amber-900 border border-amber-700/25"
                              : "bg-amber-400/15 text-amber-300 border border-amber-400/25"
                          }`}
                        >
                          TOP 1,500
                        </span>
                      </div>

                      <div className="mt-3 flex items-baseline gap-2.5">
                        <span className="font-mono text-4xl font-bold tabular-nums tracking-tight">
                          <CountUp to={leetcodeStats.totalSolved} decimals={0} duration={1.6} />
                        </span>
                        <span className="font-mono text-xs opacity-75">LeetCode Solved</span>
                      </div>

                      {/* Dashed Perforation Tear Line */}
                      <div className="my-3.5 border-t-2 border-dashed border-current/20" />

                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
                        <a
                          href={leetcodeStats.profileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1.5 hover:text-[var(--accent)]"
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              leetcodeStats.live ? "bg-emerald-500 animate-pulse" : "bg-amber-500"
                            }`}
                          />
                          <span>
                            {leetcodeStats.live ? "Live" : "Synced"} · {leetcodeStats.easy}E/
                            {leetcodeStats.medium}M/{leetcodeStats.hard}H
                          </span>
                        </a>
                        <span className="opacity-70">CC 1513 · CF 1227</span>
                      </div>
                    </div>
                  </div>
                </PinnedWrapper>

                {/* ARTIFACT 5: PINNED FIELD STICKY NOTE (SIH 2024) */}
                <PinnedWrapper
                  artifact={byId["sih-2024"]}
                  index={4}
                  isDesktop={isDesktop}
                  boardRef={boardRef}
                  resetTick={resetTick}
                  onInspect={setSelectedArtifact}
                  onMoved={() => setHasMovedPins(true)}
                >
                  <div
                    className={`relative px-5 pt-7 pb-5 max-w-[295px] mx-auto w-full border ${
                      isLight
                        ? "bg-[#fef3b8] text-[#2b2209] border-[#e7d67e]"
                        : "bg-[#242014] text-[#f9ecc2] border-amber-400/25"
                    }`}
                  >
                    {/* Glossy Crimson Pushpin */}
                    <span
                      aria-hidden="true"
                      className="pin-head pin-crimson pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2"
                    />

                    <span className="font-mono text-[9px] uppercase tracking-[0.18em] opacity-75 block">
                      SIH 2024 · Field Note
                    </span>
                    <h3 className="mt-1.5 font-serif italic text-2xl leading-snug">
                      PralayVeer MVP
                    </h3>
                    <p className="mt-1.5 font-sans text-xs leading-relaxed opacity-85">
                      Qualified in PCCOE&apos;s internal SIH 2024 selection in a 24-hour sprint — low-bandwidth civic shelter routing.
                    </p>
                    <div className="mt-3 pt-2 border-t border-current/15 flex items-center justify-between font-mono text-[10px] opacity-75">
                      <span>24h Build Sprint</span>
                      <span>Inspect ↗</span>
                    </div>
                  </div>
                </PinnedWrapper>
              </div>

              {/* RIGHT COLUMN: 6. IIT Kharagpur Gold-Sealed Parchment + 7. IIT Madras Silver Hang-Tag */}
              <div className="md:col-span-2 lg:col-span-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-9 lg:pt-2">
                {/* ARTIFACT 6: GOLD-SEALED ACADEMIC PARCHMENT DIPLOMA SLIP */}
                <PinnedWrapper
                  artifact={byId["nptel-iot"]}
                  index={5}
                  isDesktop={isDesktop}
                  boardRef={boardRef}
                  resetTick={resetTick}
                  onInspect={setSelectedArtifact}
                  onMoved={() => setHasMovedPins(true)}
                >
                  <div
                    className={`relative p-5 border-2 ${
                      isLight
                        ? "bg-[#fbf4e2] text-[#241b0e] border-[#c8a66a]"
                        : "bg-[#1c1813] text-[#f5ecd9] border-amber-500/40"
                    }`}
                  >
                    {/* Brass Pushpin */}
                    <span
                      aria-hidden="true"
                      className="pin-head pin-brass pointer-events-none absolute -top-2.5 right-6"
                    />

                    {/* Inner Engraved Diploma Border */}
                    <div className="border border-current/25 p-4 relative">
                      <span
                        className={`font-mono text-[9px] uppercase tracking-[0.2em] font-semibold block ${
                          isLight ? "text-amber-900" : "text-amber-300"
                        }`}
                      >
                        IIT Kharagpur · NPTEL Elite
                      </span>
                      <h3 className="mt-2 font-serif text-2xl sm:text-[1.7rem] leading-tight">
                        Internet of Things
                      </h3>
                      <p className="mt-1 font-mono text-[10px] opacity-75">
                        Top 5% National Topper · 82,864 Learners
                      </p>

                      <div className="mt-5 flex items-center justify-between gap-3">
                        <div>
                          <span className="font-mono text-3xl font-bold tabular-nums">
                            <CountUp to={91} decimals={0} duration={1.5} />
                          </span>
                          <span className="font-mono text-xs opacity-70 ml-1">/ 100</span>
                        </div>

                        {/* Embossed Metallic Gold Seal + Twin Ribbons */}
                        <div className="relative flex flex-col items-center shrink-0">
                          <div className="h-12 w-12 rounded-full bg-gradient-to-br from-amber-200 via-amber-500 to-amber-800 p-[2px] shadow-md flex items-center justify-center">
                            <div className="h-full w-full rounded-full border border-dashed border-amber-100/80 flex flex-col items-center justify-center text-[#2b1803]">
                              <Award className="h-4 w-4" />
                              <span className="font-mono text-[7px] font-bold leading-none mt-0.5">
                                TOP 5%
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </PinnedWrapper>

                {/* ARTIFACT 7: BRUSHED SILVER EXHIBITION HANG-TAG */}
                <PinnedWrapper
                  artifact={byId["nptel-graph"]}
                  index={6}
                  isDesktop={isDesktop}
                  boardRef={boardRef}
                  resetTick={resetTick}
                  onInspect={setSelectedArtifact}
                  onMoved={() => setHasMovedPins(true)}
                >
                  <div className="relative pt-4 max-w-[300px] mx-auto w-full">
                    {/* Silver Pushpin + Twine Loop */}
                    <span
                      aria-hidden="true"
                      className="pin-head pin-silver pointer-events-none absolute -top-1 left-1/2 -translate-x-1/2 z-20"
                    />

                    <div
                      style={{
                        clipPath:
                          "polygon(16% 0%, 84% 0%, 100% 14%, 100% 100%, 0% 100%, 0% 14%)",
                      }}
                      className={`relative px-6 pt-9 pb-6 border ${
                        isLight
                          ? "bg-gradient-to-b from-[#f1f4f8] via-[#e4e9f0] to-[#dce2eb] text-[#17202b] border-slate-400/50"
                          : "bg-gradient-to-b from-[#232833] via-[#1b1f29] to-[#141821] text-[#eef2f8] border-slate-400/25"
                      }`}
                    >
                      {/* Punched Brass Grommet Eyelet */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 h-3.5 w-3.5 rounded-full border-2 border-slate-400 bg-black/35 shadow-inner"
                      />

                      <div className="text-center space-y-2">
                        <span className="inline-block font-mono text-[9px] uppercase tracking-[0.2em] px-2.5 py-0.5 rounded-full border border-slate-400/45 bg-slate-400/15">
                          IIT Madras · Silver
                        </span>

                        <h3 className="font-serif text-2xl leading-tight pt-1">
                          Algorithmic Graph Theory
                        </h3>

                        <p className="font-mono text-[10px] opacity-70">
                          12-Week Proctored IIT Exam · 2025
                        </p>

                        <div className="pt-2 border-t border-current/15 flex items-baseline justify-center gap-1.5">
                          <span className="font-mono text-3xl font-bold tabular-nums">
                            <CountUp to={77} decimals={0} duration={1.5} />
                          </span>
                          <span className="font-mono text-[11px] opacity-70">/ 100 · Elite</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </PinnedWrapper>
              </div>
            </div>
          </div>

          {/* Bottom Wooden Frame Engraved Brass Nameplate + Reset Pins Action */}
          <div className="mt-2.5 px-2 flex flex-wrap items-center justify-between gap-2">
            <span className="brass-plate inline-flex items-center gap-2 px-3 py-0.5 rounded-[3px] font-mono text-[9px] font-bold uppercase tracking-[0.22em]">
              STUDIO ARCHIVE BOARD · PUNE
            </span>

            <div className="flex items-center gap-3 font-mono text-[10px] text-amber-100/80">
              {isDesktop && (
                <span className="hidden sm:inline opacity-75">
                  Drag artifacts freely · Click to inspect
                </span>
              )}
              {hasMovedPins && (
                <button
                  type="button"
                  onClick={handleResetPins}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/35 border border-white/20 text-white hover:bg-black/55 transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-2.5 w-2.5" />
                  <span>Reset pins</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ARTIFACT INSPECTION LIGHTBOX MODAL */}
      <AnimatePresence>
        {selectedArtifact && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selectedArtifact.title}
            onClick={() => setSelectedArtifact(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-black/80 backdrop-blur-md"
          >
            <motion.div
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-2xl rounded-2xl border border-[var(--border)] bg-[var(--surface-card)] overflow-hidden shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[var(--border)]">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--accent)] font-semibold block">
                    {selectedArtifact.eyebrow} · {selectedArtifact.badge}
                  </span>
                  <h4 className="mt-1 font-serif text-2xl sm:text-3xl text-[var(--fg)] leading-tight">
                    {selectedArtifact.title}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedArtifact(null)}
                  aria-label="Close artifact details"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg)] text-[var(--fg-muted)] hover:text-[var(--fg)] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {selectedArtifact.image && (
                <div className="bg-[#050807] border-b border-[var(--border)]">
                  <img
                    src={selectedArtifact.image}
                    alt={`${selectedArtifact.title} — ${selectedArtifact.subtitle}`}
                    className="w-full h-auto max-h-[46vh] object-contain mx-auto"
                  />
                </div>
              )}

              <div className="p-6 space-y-4">
                <h5 className="font-serif text-xl text-[var(--fg)] leading-snug">
                  {selectedArtifact.backHeadline}
                </h5>

                <p className="font-sans text-sm text-[var(--fg-muted)] leading-relaxed">
                  {selectedArtifact.backStory}
                </p>

                <ul className="space-y-2 pt-1 font-sans text-xs sm:text-sm text-[var(--fg)]/90">
                  {selectedArtifact.backBullets.map((b, idx) => (
                    <li key={idx} className="flex items-start gap-2 leading-relaxed">
                      <span className="text-[var(--accent)] mt-0.5 shrink-0">·</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>

                {selectedArtifact.links && selectedArtifact.links.length > 0 && (
                  <div className="pt-4 border-t border-[var(--border)] flex flex-wrap gap-2.5">
                    {selectedArtifact.links.map((link) => (
                      <a
                        key={link.label}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] font-mono text-xs text-[var(--fg)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
                      >
                        <span>{link.label}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}

export default AboutPhilosophy;
