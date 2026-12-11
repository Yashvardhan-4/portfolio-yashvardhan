"use client";

import React, { useEffect, useRef, useState } from "react";
import { Sparkles, ArrowDown, RotateCcw } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { playGravityChime, playSoftClick } from "@/lib/tactileSound";

interface ToolToken {
  id: string;
  name: string;
  role: string;
  aiNative?: boolean;
  tint: string;
  renderIcon: (className?: string) => React.ReactNode;
}

const TOOL_TOKENS: ToolToken[] = [
  {
    id: "antigravity",
    name: "Google Antigravity",
    role: "Agentic Coding Platform",
    aiNative: true,
    tint: "#4285F4",
    renderIcon: (c = "h-6 w-6") => (
      <svg viewBox="0 0 32 32" className={c} fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="agGrad" x1="4" y1="28" x2="28" y2="4" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4285F4" />
            <stop offset="50%" stopColor="#A855F7" />
            <stop offset="100%" stopColor="#34A853" />
          </linearGradient>
        </defs>
        <path
          d="M16 3L21.5 13.5L29 16L18.5 20.5L16 29L13.5 20.5L3 16L10.5 13.5L16 3Z"
          fill="url(#agGrad)"
        />
        <circle cx="16" cy="16" r="3" fill="currentColor" opacity="0.9" />
      </svg>
    ),
  },
  {
    id: "claude",
    name: "Claude",
    role: "Anthropic Reasoning & Code",
    aiNative: true,
    tint: "#D97757",
    renderIcon: (c = "h-6 w-6") => (
      <svg viewBox="0 0 32 32" className={c} fill="none" aria-hidden="true">
        <path
          d="M16 3.5V11M16 21V28.5M3.5 16H11M21 16H28.5M7.2 7.2L12.5 12.5M19.5 19.5L24.8 24.8M24.8 7.2L19.5 12.5M12.5 19.5L7.2 24.8"
          stroke="#D97757"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <circle cx="16" cy="16" r="2.2" fill="#D97757" />
      </svg>
    ),
  },
  {
    id: "gemini",
    name: "Gemini",
    role: "Multimodal Foundation AI",
    aiNative: true,
    tint: "#60A5FA",
    renderIcon: (c = "h-6 w-6") => (
      <svg viewBox="0 0 32 32" className={c} fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="gemGrad" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="65%" stopColor="#818CF8" />
            <stop offset="100%" stopColor="#C084FC" />
          </linearGradient>
        </defs>
        <path
          d="M16 2C16.5 9.8 22.2 15.5 30 16C22.2 16.5 16.5 22.2 16 30C15.5 22.2 9.8 16.5 2 16C9.8 15.5 15.5 9.8 16 2Z"
          fill="url(#gemGrad)"
        />
      </svg>
    ),
  },
  {
    id: "cursor",
    name: "Cursor",
    role: "AI-First Editor",
    aiNative: true,
    tint: "#94A3B8",
    renderIcon: (c = "h-6 w-6") => (
      <svg viewBox="0 0 32 32" className={c} fill="none" aria-hidden="true">
        <path d="M16 3L27 9.5V22.5L16 29L5 22.5V9.5L16 3Z" stroke="currentColor" strokeWidth="1.9" />
        <path d="M16 3V16L27 22.5M16 16L5 22.5" stroke="currentColor" strokeWidth="1.6" opacity="0.65" />
        <path d="M11.5 10L22 15.5L16.2 17.4L14.3 23L11.5 10Z" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: "openai",
    name: "OpenAI & Codex",
    role: "AI Workflows & Evals",
    aiNative: true,
    tint: "#10A37F",
    renderIcon: (c = "h-6 w-6") => (
      <svg viewBox="0 0 32 32" className={c} fill="none" aria-hidden="true">
        <circle cx="16" cy="16" r="10.5" stroke="#10A37F" strokeWidth="2" />
        <polygon points="16,7 24,11.5 24,20.5 16,25 8,20.5 8,11.5" stroke="#10A37F" strokeWidth="1.8" fill="none" />
        <circle cx="16" cy="16" r="2.8" fill="#10A37F" />
      </svg>
    ),
  },
  {
    id: "nextjs",
    name: "Next.js 16",
    role: "Full-Stack Web",
    tint: "#A1A1AA",
    renderIcon: (c = "h-6 w-6") => (
      <svg viewBox="0 0 180 180" className={c} aria-hidden="true">
        <circle cx="90" cy="90" fill="currentColor" r="88" />
        <path d="M149.5 157.5L69.1 54H54v72h12.1V69.4l73.9 95.4c3.3-2.2 6.5-4.7 9.5-7.3z" fill="var(--bg)" />
        <rect fill="var(--bg)" height="72" width="12" x="115" y="54" />
      </svg>
    ),
  },
  {
    id: "react",
    name: "React 19",
    role: "Interactive UI",
    tint: "#61DAFB",
    renderIcon: (c = "h-6 w-6") => (
      <svg viewBox="-11.5 -10.23 23 20.46" className={c} fill="#61DAFB" aria-hidden="true">
        <circle cx="0" cy="0" r="2.05" />
        <g stroke="#61DAFB" strokeWidth="1" fill="none">
          <ellipse rx="11" ry="4.2" />
          <ellipse rx="11" ry="4.2" transform="rotate(60)" />
          <ellipse rx="11" ry="4.2" transform="rotate(120)" />
        </g>
      </svg>
    ),
  },
  {
    id: "typescript",
    name: "TypeScript",
    role: "Type-Safe Systems",
    tint: "#3178C6",
    renderIcon: (c = "h-6 w-6") => (
      <svg viewBox="0 0 128 128" className={c} fill="#3178C6" aria-hidden="true">
        <path d="M1.5 63.5v63h125v-125h-125v62zm100.8 13.9c0 5.4-2 9.7-6 12.9-4 3.2-9.6 4.8-16.7 4.8-5.3 0-10.1-.9-14.4-2.6-4.3-1.8-7.8-4.4-10.4-8l8.3-9.5c2.1 2.9 4.7 5.1 7.7 6.6 3 1.5 6.3 2.3 9.8 2.3 3.6 0 6.3-.7 8.3-2 2-1.3 3-3.2 3-5.5 0-1.6-.5-3-1.6-4.1-1.1-1.1-2.7-2-4.8-2.8-2.1-.8-5.2-1.7-9.2-2.7-5.3-1.3-9.5-3.1-12.7-5.3-3.2-2.2-5.4-4.8-6.8-7.8-1.4-3-2.1-6.5-2.1-10.6 0-5.1 1.8-9.4 5.5-12.7 3.7-3.3 9-5 15.9-5 4.8 0 9.2.8 13.2 2.3 4 1.5 7.2 3.7 9.8 6.5l-7.9 9.5c-2.1-2.2-4.4-3.8-6.9-4.8-2.5-1-5.3-1.5-8.4-1.5-3.3 0-5.8.7-7.6 2-1.8 1.3-2.7 3-2.7 5.1 0 1.5.5 2.7 1.6 3.7 1.1 1 2.7 1.8 4.7 2.6 2 1.2 5 2.5 8.9 4.1 5.3 2.2 9.5 4.7 12.6 7.4 3 2.7 4.6 6.3 4.6 10.9zm-53.7-38.3h-19.6v63.7h-14.7v-63.7h-19.5v-12.4h53.8v12.4z" />
      </svg>
    ),
  },
  {
    id: "pytorch",
    name: "PyTorch",
    role: "CardioMamba Deep Learning",
    tint: "#EE4C2C",
    renderIcon: (c = "h-6 w-6") => (
      <svg viewBox="0 0 32 32" className={c} fill="none" aria-hidden="true">
        <path
          d="M21.8 10.2A8.5 8.5 0 1 1 11.2 10l4.8-4.8v4.1a4.8 4.8 0 1 0 5.8 0.9z"
          fill="#EE4C2C"
        />
        <circle cx="19.5" cy="7" r="1.9" fill="#EE4C2C" />
      </svg>
    ),
  },
  {
    id: "python",
    name: "Python",
    role: "ML & Backend",
    tint: "#3776AB",
    renderIcon: (c = "h-6 w-6") => (
      <svg viewBox="0 0 128 128" className={c} aria-hidden="true">
        <path d="M63.2 2c-15.6 0-24.8 6.9-24.8 20.4V33h25.4v3.8H26.3C11.8 36.8 0 45.4 0 63.6c0 17.6 10.4 26.8 24.7 26.8h7.9v-11.3c0-12.7 10.6-23.3 23.3-23.3h25.6v-3.8H56.1V40.2c0-7.8 6.6-14.5 14.5-14.5h23.3V22.4C93.9 8.9 84.7 2 63.2 2z" fill="#3776AB" />
        <path d="M64.8 126c15.6 0 24.8-6.9 24.8-20.4V95H64.2v-3.8h37.5c14.5 0 26.3-8.6 26.3-26.8 0-17.6-10.4-26.8-24.7-26.8h-7.9v11.3c0 12.7-10.6 23.3-23.3 23.3H46.5v3.8h25.4v11.8c0 7.8-6.6 14.5-14.5 14.5H34.1v3.3c0 13.5 9.2 20.4 30.7 20.4z" fill="#FFD43B" />
      </svg>
    ),
  },
  {
    id: "fastapi",
    name: "FastAPI",
    role: "High-Speed APIs",
    tint: "#05998B",
    renderIcon: (c = "h-6 w-6") => (
      <svg viewBox="0 0 32 32" className={c} fill="none" aria-hidden="true">
        <circle cx="16" cy="16" r="13" fill="#05998B" />
        <path d="M17.5 7.5L10.5 17.5H15.5L14.2 24.5L21.5 14.5H16.3L17.5 7.5Z" fill="#FFFFFF" />
      </svg>
    ),
  },
  {
    id: "postgres",
    name: "PostgreSQL",
    role: "ACID Ledgers & SQL",
    tint: "#336791",
    renderIcon: (c = "h-6 w-6") => (
      <svg viewBox="0 0 32 32" className={c} fill="none" aria-hidden="true">
        <ellipse cx="16" cy="10" rx="9.5" ry="4" stroke="#336791" strokeWidth="2.2" />
        <path d="M6.5 10V22C6.5 24.2 10.8 26 16 26C21.2 26 25.5 24.2 25.5 22V10" stroke="#336791" strokeWidth="2.2" />
        <path d="M6.5 16C6.5 18.2 10.8 20 16 20C21.2 20 25.5 18.2 25.5 16" stroke="#336791" strokeWidth="1.8" />
      </svg>
    ),
  },
  {
    id: "supabase",
    name: "Supabase",
    role: "Auth, RLS & Realtime",
    tint: "#3ECF8E",
    renderIcon: (c = "h-6 w-6") => (
      <svg viewBox="0 0 109 113" className={c} aria-hidden="true">
        <path d="M63.7 110.3c-2.9 3.6-8.7 1.6-8.7-3L54 40.1h45.2c6.9 0 10.8 7.9 6.4 13.4L63.7 110.3z" fill="#3ECF8E" />
        <path d="M45.3 2.1c2.9-3.6 8.7-1.6 8.7 3L54.3 72.3H9.8C2.9 72.3-.9 64.3 3.4 58.9L45.3 2.1z" fill="#3ECF8E" fillOpacity="0.72" />
      </svg>
    ),
  },
  {
    id: "threejs",
    name: "Three.js",
    role: "3D & WebGL Shaders",
    tint: "#A855F7",
    renderIcon: (c = "h-6 w-6") => (
      <svg viewBox="0 0 128 128" className={c} fill="currentColor" aria-hidden="true">
        <path d="M64 10.5L14 39.4v57.8l50 28.9 50-28.9V39.4L64 10.5zm0 16.2l36 20.8L64 68.3 28 47.5l36-20.8zM24 54.4l35 20.2v40.5L24 94.9V54.4zm70 40.5L69 115.1V74.6l35-20.2v40.5z" />
      </svg>
    ),
  },
  {
    id: "docker",
    name: "Docker",
    role: "Containers & Infra",
    tint: "#2496ED",
    renderIcon: (c = "h-6 w-6") => (
      <svg viewBox="0 0 128 128" className={c} fill="#2496ED" aria-hidden="true">
        <path d="M121.2 59.4c-1.3-.9-3.9-1.4-6.4-1.1-.7-6.2-4.8-11.7-10.7-14.4-1.2-.6-2.5-1-3.9-1.2-1.3-4.5-4.4-8.2-8.6-10.3l-2.4 4.3c3.2 1.6 5.6 4.5 6.6 8 0 .2.1.3.1.5-2.2-.4-4.5-.3-6.6.3-5.5 1.5-9.6 5.7-11.2 11.1H5.8c-2.4 0-4.4 1.8-4.7 4.1C.2 68.8.8 77.2 4.1 84.8c4.6 10.6 13.8 18.2 24.8 20.8 15.6 3.7 39.4 3.9 57.6-6 10.1-5.5 17.5-14.9 20.7-26.3 7.8-.8 14.3-5.9 16.5-13.4.1-.2.1-.5.1-.7-.8.3-1.7.4-2.6.2zM21 53h10v10H21V53zm14 0h10v10H35V53zm14 0h10v10H49V53zm14 0h10v10H63V53zm-28-14h10v10H35V39zm14 0h10v10H49V39zm14 0h10v10H63V39zm0-14h10v10H63V25z" />
      </svg>
    ),
  },
  {
    id: "electron",
    name: "Electron",
    role: "Cross-OS Desktop",
    tint: "#47848F",
    renderIcon: (c = "h-6 w-6") => (
      <svg viewBox="0 0 32 32" className={c} fill="none" aria-hidden="true">
        <circle cx="16" cy="16" r="11" stroke="#47848F" strokeWidth="1.8" />
        <ellipse cx="16" cy="16" rx="11" ry="4.5" transform="rotate(35 16 16)" stroke="#47848F" strokeWidth="1.6" />
        <ellipse cx="16" cy="16" rx="11" ry="4.5" transform="rotate(-35 16 16)" stroke="#47848F" strokeWidth="1.6" />
        <circle cx="16" cy="16" r="2.2" fill="#47848F" />
      </svg>
    ),
  },
  {
    id: "cpp",
    name: "C++20",
    role: "Algorithms & Speed",
    tint: "#00599C",
    renderIcon: (c = "h-6 w-6") => (
      <svg viewBox="0 0 128 128" className={c} fill="#00599C" aria-hidden="true">
        <path d="M64 14L14 43v58l50 29 50-29V43L64 14zm35 63h-6v6h-6v-6h-6v-6h6v-6h6v6h6v6zm18-12h-6v6h-6v-6h-6v-6h6v-6h6v6h6v6zM64 34c16.5 0 30 13.5 30 30s-13.5 30-30 30-30-13.5-30-30 13.5-30 30-30zm0 14c-8.8 0-16 7.2-16 16s7.2 16 16 16 16-7.2 16-16-7.2-16-16-16z" />
      </svg>
    ),
  },
  {
    id: "vercel",
    name: "Vercel & GitHub",
    role: "CI/CD & Cloud Ship",
    tint: "#9CA3AF",
    renderIcon: (c = "h-6 w-6") => (
      <svg viewBox="0 0 32 32" className={c} fill="currentColor" aria-hidden="true">
        <path d="M16 5L28 26H4L16 5Z" />
      </svg>
    ),
  },
];

export function ZeroGravityStack() {
  const { theme } = useTheme();
  const isLight = theme === "light";

  const [gravityMode, setGravityMode] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  const arenaRef = useRef<HTMLDivElement | null>(null);
  const tokenRefs = useRef<(HTMLDivElement | null)[]>([]);
  const inViewRef = useRef(true);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // Matter.js real 2D rigid-body physics chamber when gravity mode is active
  useEffect(() => {
    if (!gravityMode || typeof window === "undefined") return;
    const container = arenaRef.current;
    if (!container) return;

    let cancelled = false;
    let rafId = 0;
    let observer: IntersectionObserver | null = null;
    let cleanupMatter: (() => void) | null = null;

    import("matter-js").then((Matter) => {
      if (cancelled || !arenaRef.current) return;

      const width = Math.max(300, container.clientWidth);
      const height = Math.max(320, container.clientHeight);

      const engine = Matter.Engine.create({
        gravity: { x: 0, y: 0.95, scale: 0.001 },
      });

      const wallThick = 60;
      const walls = [
        Matter.Bodies.rectangle(width / 2, height + wallThick / 2, width + 120, wallThick, { isStatic: true }),
        Matter.Bodies.rectangle(-wallThick / 2, height / 2, wallThick, height * 2, { isStatic: true }),
        Matter.Bodies.rectangle(width + wallThick / 2, height / 2, wallThick, height * 2, { isStatic: true }),
        Matter.Bodies.rectangle(width / 2, -180, width + 120, wallThick, { isStatic: true }),
      ];
      Matter.Composite.add(engine.world, walls);

      const radius = width < 640 ? 27 : 33;
      const cols = Math.max(4, Math.floor((width - 80) / (radius * 2.4)));

      const bodies = TOOL_TOKENS.map((_, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const startX = 64 + col * ((width - 128) / Math.max(1, cols - 1)) + (Math.random() - 0.5) * 18;
        const startY = 30 + row * 72 - 120;
        return Matter.Bodies.circle(
          Math.min(width - radius - 8, Math.max(radius + 8, startX)),
          startY,
          radius,
          {
            restitution: 0.62,
            friction: 0.14,
            frictionAir: 0.012,
            density: 0.0022,
          }
        );
      });
      Matter.Composite.add(engine.world, bodies);

      const mouse = Matter.Mouse.create(container);
      // Allow vertical wheel scroll cleanly over the tray
      (mouse as unknown as { element: HTMLElement }).element.removeEventListener(
        "wheel",
        (mouse as unknown as { mousewheel: EventListener }).mousewheel
      );
      const mouseConstraint = Matter.MouseConstraint.create(engine, {
        mouse,
        constraint: { stiffness: 0.22, render: { visible: false } },
      });
      Matter.Composite.add(engine.world, mouseConstraint);

      observer = new IntersectionObserver(
        ([entry]) => {
          inViewRef.current = entry.isIntersecting;
        },
        { threshold: 0.05 }
      );
      observer.observe(container);

      let last = performance.now();
      const step = (now: number) => {
        if (cancelled) return;
        const dt = Math.min(32, Math.max(8, now - last));
        last = now;

        if (inViewRef.current) {
          Matter.Engine.update(engine, dt);
          bodies.forEach((body, idx) => {
            const node = tokenRefs.current[idx];
            if (!node) return;
            node.style.transform = `translate3d(${(body.position.x - radius).toFixed(1)}px, ${(
              body.position.y - radius
            ).toFixed(1)}px, 0) rotate(${body.angle.toFixed(3)}rad)`;
          });
        }
        rafId = requestAnimationFrame(step);
      };
      rafId = requestAnimationFrame(step);

      cleanupMatter = () => {
        cancelAnimationFrame(rafId);
        observer?.disconnect();
        Matter.World.clear(engine.world, false);
        Matter.Engine.clear(engine);
      };
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      observer?.disconnect();
      cleanupMatter?.();
    };
  }, [gravityMode]);

  const handleToggleGravity = () => {
    const next = !gravityMode;
    setGravityMode(next);
    playGravityChime(next);
  };

  const activeToken = TOOL_TOKENS.find((t) => t.id === hoveredId) || null;
  const aiRow = TOOL_TOKENS.filter((t) => t.aiNative);
  const engRow = TOOL_TOKENS.filter((t) => !t.aiNative);

  return (
    <section
      id="craft"
      aria-label="Tools and AI-Native Craft"
      className="relative w-full bg-[var(--surface)] border-t border-[var(--border)] py-16 sm:py-24 scroll-mt-16 transition-colors duration-300"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-16">
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[var(--border)]">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)] font-semibold flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5" />
              02B · Craft &amp; AI-Native Workflow
            </span>
            <h2 className="mt-2 font-serif text-3xl sm:text-5xl text-[var(--fg)] tracking-[-0.025em] leading-[1.02]">
              Tools behind the work.
            </h2>
            <p className="mt-2 font-sans text-xs sm:text-sm text-[var(--fg-muted)] max-w-prose">
              Built with AI-native speed (<strong className="font-medium text-[var(--fg)]">Antigravity, Claude, Gemini, Cursor</strong>) on resilient full-stack foundations.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto">
            {activeToken && (
              <div className="hidden lg:inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] font-mono text-[11px] text-[var(--fg)]">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: activeToken.tint }}
                />
                <span className="font-semibold">{activeToken.name}</span>
                <span className="text-[var(--fg-subtle)]">· {activeToken.role}</span>
              </div>
            )}

            {!reducedMotion && (
              <button
                type="button"
                onClick={handleToggleGravity}
                data-cursor-label={gravityMode ? "SNAP BACK" : "PLAY PHYSICS"}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)] hover:border-[var(--accent)] font-mono text-xs font-medium shadow-sm transition-all duration-300 active:scale-95 cursor-pointer"
              >
                {gravityMode ? (
                  <>
                    <RotateCcw className="h-3.5 w-3.5 text-[var(--accent)]" />
                    <span>Magnetize Back ↑</span>
                  </>
                ) : (
                  <>
                    <ArrowDown className="h-3.5 w-3.5 text-[var(--accent)]" />
                    <span>Drop Gravity ↓</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* CALM MODE: Two-Row Tactile Logo Exhibition */}
        {!gravityMode ? (
          <div className="mt-10 space-y-6">
            {/* Row 1: AI & Agentic Toolchain */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 border-b border-[var(--border)] pb-6">
              <span className="w-40 shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--accent)] font-semibold">
                AI-Native Suite
              </span>
              <div className="flex flex-wrap items-center gap-3">
                {aiRow.map((tool) => (
                  <button
                    key={tool.id}
                    type="button"
                    onMouseEnter={() => {
                      setHoveredId(tool.id);
                      playSoftClick();
                    }}
                    onMouseLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(tool.id)}
                    onBlur={() => setHoveredId(null)}
                    data-cursor-label={tool.name.toUpperCase()}
                    aria-label={`${tool.name} — ${tool.role}`}
                    className="group relative flex items-center gap-2.5 px-3.5 py-2.5 rounded-full border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent)] hover:shadow-lg cursor-default"
                  >
                    <span className="transition-transform duration-300 group-hover:scale-110">
                      {tool.renderIcon("h-5 w-5")}
                    </span>
                    <span className="font-mono text-[11px] font-medium tracking-wide">
                      {tool.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Row 2: Core Engineering Symbols Grid */}
            <div className="flex flex-col sm:flex-row sm:items-start gap-4">
              <span className="w-40 shrink-0 pt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--fg-muted)] font-semibold">
                Systems &amp; Stack
              </span>
              <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-7 gap-3 flex-1">
                {engRow.map((tool) => (
                  <div
                    key={tool.id}
                    tabIndex={0}
                    onMouseEnter={() => {
                      setHoveredId(tool.id);
                      playSoftClick();
                    }}
                    onMouseLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(tool.id)}
                    onBlur={() => setHoveredId(null)}
                    data-cursor-label={tool.name.toUpperCase()}
                    className="group flex flex-col items-center justify-center gap-2 p-3.5 rounded-2xl border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent)] hover:shadow-md cursor-default"
                  >
                    <span className="transition-transform duration-300 group-hover:scale-115">
                      {tool.renderIcon("h-7 w-7")}
                    </span>
                    <span className="font-mono text-[10px] text-[var(--fg-muted)] group-hover:text-[var(--fg)] tracking-wide text-center">
                      {tool.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* GRAVITY MODE: Interactive Matter.js Rigid-Body Tray */
          <div className="mt-8">
            <div
              ref={arenaRef}
              data-cursor-label="GRAB & THROW"
              className={`relative w-full h-[360px] sm:h-[400px] overflow-hidden rounded-2xl border border-[var(--border)] shadow-inner touch-pan-y select-none ${
                isLight ? "bg-[#F5EFE6]" : "bg-[#06070B]"
              }`}
            >
              <div className="pointer-events-none absolute top-4 left-5 z-10 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--fg-subtle)]">
                Interactive Physics Tray · Grab &amp; toss any badge
              </div>

              {TOOL_TOKENS.map((tool, i) => (
                <div
                  key={tool.id}
                  ref={(el) => {
                    tokenRefs.current[i] = el;
                  }}
                  title={`${tool.name} — ${tool.role}`}
                  className={`absolute top-0 left-0 w-[54px] h-[54px] sm:w-[66px] sm:h-[66px] rounded-full border flex items-center justify-center shadow-lg cursor-grab active:cursor-grabbing will-change-transform ${
                    tool.aiNative
                      ? "border-[var(--accent)]/60 bg-[var(--surface)]"
                      : "border-[var(--border)] bg-[var(--surface-card)]"
                  } text-[var(--fg)]`}
                  style={{ transform: "translate3d(-120px, -120px, 0)" }}
                >
                  {tool.renderIcon("h-6 w-6 sm:h-7 sm:w-7 pointer-events-none")}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default ZeroGravityStack;
