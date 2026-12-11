import React from "react";

export interface BrandLogoMeta {
  id: string;
  name: string;
  role: string;
  brandColor: string;
  aiNative?: boolean;
  renderIcon: (className?: string) => React.ReactNode;
}

export const BRAND_LOGOS: BrandLogoMeta[] = [
  {
    id: "antigravity",
    name: "Google Antigravity",
    role: "Agentic Coding IDE",
    brandColor: "#4285F4",
    aiNative: true,
    renderIcon: (c = "h-5 w-5") => (
      <svg viewBox="0 0 32 32" className={c} fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="agLogoG" x1="4" y1="28" x2="28" y2="4" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4285F4" />
            <stop offset="50%" stopColor="#A855F7" />
            <stop offset="100%" stopColor="#34A853" />
          </linearGradient>
        </defs>
        <path
          d="M16 3L21.5 13.5L29 16L18.5 20.5L16 29L13.5 20.5L3 16L10.5 13.5L16 3Z"
          fill="url(#agLogoG)"
        />
        <circle cx="16" cy="16" r="2.8" fill="currentColor" opacity="0.92" />
      </svg>
    ),
  },
  {
    id: "claude",
    name: "Claude",
    role: "Anthropic AI",
    brandColor: "#D97757",
    aiNative: true,
    renderIcon: (c = "h-5 w-5") => (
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
    role: "Multimodal AI",
    brandColor: "#6366F1",
    aiNative: true,
    renderIcon: (c = "h-5 w-5") => (
      <svg viewBox="0 0 32 32" className={c} fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="gemLogoG" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="65%" stopColor="#818CF8" />
            <stop offset="100%" stopColor="#C084FC" />
          </linearGradient>
        </defs>
        <path
          d="M16 2C16.5 9.8 22.2 15.5 30 16C22.2 16.5 16.5 22.2 16 30C15.5 22.2 9.8 16.5 2 16C9.8 15.5 15.5 9.8 16 2Z"
          fill="url(#gemLogoG)"
        />
      </svg>
    ),
  },
  {
    id: "cursor",
    name: "Cursor",
    role: "AI Code Editor",
    brandColor: "#4F46E5",
    aiNative: true,
    renderIcon: (c = "h-5 w-5") => (
      <svg viewBox="0 0 32 32" className={c} fill="none" aria-hidden="true">
        <path d="M16 3L27 9.5V22.5L16 29L5 22.5V9.5L16 3Z" stroke="currentColor" strokeWidth="1.9" />
        <path d="M16 3V16L27 22.5M16 16L5 22.5" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
        <path d="M11.5 10L22 15.5L16.2 17.4L14.3 23L11.5 10Z" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: "openai",
    name: "OpenAI & Codex",
    role: "LLM Workflows",
    brandColor: "#10A37F",
    aiNative: true,
    renderIcon: (c = "h-5 w-5") => (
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
    brandColor: "#2563EB",
    renderIcon: (c = "h-5 w-5") => (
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
    brandColor: "#0891B2",
    renderIcon: (c = "h-5 w-5") => (
      <svg viewBox="-11.5 -10.23 23 20.46" className={c} fill="#06B6D4" aria-hidden="true">
        <circle cx="0" cy="0" r="2.05" />
        <g stroke="#06B6D4" strokeWidth="1" fill="none">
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
    brandColor: "#3178C6",
    renderIcon: (c = "h-5 w-5") => (
      <svg viewBox="0 0 128 128" className={c} fill="#3178C6" aria-hidden="true">
        <path d="M1.5 63.5v63h125v-125h-125v62zm100.8 13.9c0 5.4-2 9.7-6 12.9-4 3.2-9.6 4.8-16.7 4.8-5.3 0-10.1-.9-14.4-2.6-4.3-1.8-7.8-4.4-10.4-8l8.3-9.5c2.1 2.9 4.7 5.1 7.7 6.6 3 1.5 6.3 2.3 9.8 2.3 3.6 0 6.3-.7 8.3-2 2-1.3 3-3.2 3-5.5 0-1.6-.5-3-1.6-4.1-1.1-1.1-2.7-2-4.8-2.8-2.1-.8-5.2-1.7-9.2-2.7-5.3-1.3-9.5-3.1-12.7-5.3-3.2-2.2-5.4-4.8-6.8-7.8-1.4-3-2.1-6.5-2.1-10.6 0-5.1 1.8-9.4 5.5-12.7 3.7-3.3 9-5 15.9-5 4.8 0 9.2.8 13.2 2.3 4 1.5 7.2 3.7 9.8 6.5l-7.9 9.5c-2.1-2.2-4.4-3.8-6.9-4.8-2.5-1-5.3-1.5-8.4-1.5-3.3 0-5.8.7-7.6 2-1.8 1.3-2.7 3-2.7 5.1 0 1.5.5 2.7 1.6 3.7 1.1 1 2.7 1.8 4.7 2.6 2 1.2 5 2.5 8.9 4.1 5.3 2.2 9.5 4.7 12.6 7.4 3 2.7 4.6 6.3 4.6 10.9zm-53.7-38.3h-19.6v63.7h-14.7v-63.7h-19.5v-12.4h53.8v12.4z" />
      </svg>
    ),
  },
  {
    id: "pytorch",
    name: "PyTorch",
    role: "Deep Learning",
    brandColor: "#EE4C2C",
    renderIcon: (c = "h-5 w-5") => (
      <svg viewBox="0 0 32 32" className={c} fill="none" aria-hidden="true">
        <path d="M21.8 10.2A8.5 8.5 0 1 1 11.2 10l4.8-4.8v4.1a4.8 4.8 0 1 0 5.8 0.9z" fill="#EE4C2C" />
        <circle cx="19.5" cy="7" r="1.9" fill="#EE4C2C" />
      </svg>
    ),
  },
  {
    id: "python",
    name: "Python",
    role: "ML & Backend",
    brandColor: "#3776AB",
    renderIcon: (c = "h-5 w-5") => (
      <svg viewBox="0 0 128 128" className={c} aria-hidden="true">
        <path d="M63.2 2c-15.6 0-24.8 6.9-24.8 20.4V33h25.4v3.8H26.3C11.8 36.8 0 45.4 0 63.6c0 17.6 10.4 26.8 24.7 26.8h7.9v-11.3c0-12.7 10.6-23.3 23.3-23.3h25.6v-3.8H56.1V40.2c0-7.8 6.6-14.5 14.5-14.5h23.3V22.4C93.9 8.9 84.7 2 63.2 2z" fill="#3776AB" />
        <path d="M64.8 126c15.6 0 24.8-6.9 24.8-20.4V95H64.2v-3.8h37.5c14.5 0 26.3-8.6 26.3-26.8 0-17.6-10.4-26.8-24.7-26.8h-7.9v11.3c0 12.7-10.6 23.3-23.3 23.3H46.5v3.8h25.4v11.8c0 7.8-6.6 14.5-14.5 14.5H34.1v3.3c0 13.5 9.2 20.4 30.7 20.4z" fill="#FFD43B" />
      </svg>
    ),
  },
  {
    id: "fastapi",
    name: "FastAPI",
    role: "API Services",
    brandColor: "#05998B",
    renderIcon: (c = "h-5 w-5") => (
      <svg viewBox="0 0 32 32" className={c} fill="none" aria-hidden="true">
        <circle cx="16" cy="16" r="13" fill="#05998B" />
        <path d="M17.5 7.5L10.5 17.5H15.5L14.2 24.5L21.5 14.5H16.3L17.5 7.5Z" fill="#FFFFFF" />
      </svg>
    ),
  },
  {
    id: "postgres",
    name: "PostgreSQL",
    role: "ACID Ledgers",
    brandColor: "#336791",
    renderIcon: (c = "h-5 w-5") => (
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
    role: "Auth & RLS",
    brandColor: "#3ECF8E",
    renderIcon: (c = "h-5 w-5") => (
      <svg viewBox="0 0 109 113" className={c} aria-hidden="true">
        <path d="M63.7 110.3c-2.9 3.6-8.7 1.6-8.7-3L54 40.1h45.2c6.9 0 10.8 7.9 6.4 13.4L63.7 110.3z" fill="#3ECF8E" />
        <path d="M45.3 2.1c2.9-3.6 8.7-1.6 8.7 3L54.3 72.3H9.8C2.9 72.3-.9 64.3 3.4 58.9L45.3 2.1z" fill="#3ECF8E" fillOpacity="0.72" />
      </svg>
    ),
  },
  {
    id: "threejs",
    name: "Three.js",
    role: "3D & WebGL",
    brandColor: "#9333EA",
    renderIcon: (c = "h-5 w-5") => (
      <svg viewBox="0 0 128 128" className={c} fill="currentColor" aria-hidden="true">
        <path d="M64 10.5L14 39.4v57.8l50 28.9 50-28.9V39.4L64 10.5zm0 16.2l36 20.8L64 68.3 28 47.5l36-20.8zM24 54.4l35 20.2v40.5L24 94.9V54.4zm70 40.5L69 115.1V74.6l35-20.2v40.5z" />
      </svg>
    ),
  },
  {
    id: "docker",
    name: "Docker",
    role: "Containers",
    brandColor: "#2496ED",
    renderIcon: (c = "h-5 w-5") => (
      <svg viewBox="0 0 128 128" className={c} fill="#2496ED" aria-hidden="true">
        <path d="M121.2 59.4c-1.3-.9-3.9-1.4-6.4-1.1-.7-6.2-4.8-11.7-10.7-14.4-1.2-.6-2.5-1-3.9-1.2-1.3-4.5-4.4-8.2-8.6-10.3l-2.4 4.3c3.2 1.6 5.6 4.5 6.6 8 0 .2.1.3.1.5-2.2-.4-4.5-.3-6.6.3-5.5 1.5-9.6 5.7-11.2 11.1H5.8c-2.4 0-4.4 1.8-4.7 4.1C.2 68.8.8 77.2 4.1 84.8c4.6 10.6 13.8 18.2 24.8 20.8 15.6 3.7 39.4 3.9 57.6-6 10.1-5.5 17.5-14.9 20.7-26.3 7.8-.8 14.3-5.9 16.5-13.4.1-.2.1-.5.1-.7-.8.3-1.7.4-2.6.2zM21 53h10v10H21V53zm14 0h10v10H35V53zm14 0h10v10H49V53zm14 0h10v10H63V53zm-28-14h10v10H35V39zm14 0h10v10H49V39zm14 0h10v10H63V39zm0-14h10v10H63V25z" />
      </svg>
    ),
  },
  {
    id: "electron",
    name: "Electron",
    role: "Desktop Apps",
    brandColor: "#47848F",
    renderIcon: (c = "h-5 w-5") => (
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
    role: "Algorithms",
    brandColor: "#00599C",
    renderIcon: (c = "h-5 w-5") => (
      <svg viewBox="0 0 128 128" className={c} fill="#00599C" aria-hidden="true">
        <path d="M64 14L14 43v58l50 29 50-29V43L64 14zm35 63h-6v6h-6v-6h-6v-6h6v-6h6v6h6v6zm18-12h-6v6h-6v-6h-6v-6h6v-6h6v6h6v6zM64 34c16.5 0 30 13.5 30 30s-13.5 30-30 30-30-13.5-30-30 13.5-30 30-30zm0 14c-8.8 0-16 7.2-16 16s7.2 16 16 16 16-7.2 16-16-7.2-16-16-16z" />
      </svg>
    ),
  },
  {
    id: "vercel",
    name: "Vercel",
    role: "Edge Deploy",
    brandColor: "#475569",
    renderIcon: (c = "h-5 w-5") => (
      <svg viewBox="0 0 32 32" className={c} fill="currentColor" aria-hidden="true">
        <path d="M16 5L28 26H4L16 5Z" />
      </svg>
    ),
  },
  {
    id: "github",
    name: "GitHub",
    role: "CI/CD & Open Source",
    brandColor: "#6E5494",
    renderIcon: (c = "h-5 w-5") => (
      <svg viewBox="0 0 24 24" className={c} fill="currentColor" aria-hidden="true">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
        />
      </svg>
    ),
  },
];

export const CRAFT_PILLAR_LOGOS: BrandLogoMeta[] = [
  {
    id: "first-principles",
    name: "First Principles",
    role: "Core Fundamentals",
    brandColor: "#0F766E",
    renderIcon: (c = "h-5 w-5") => (
      <svg viewBox="0 0 32 32" className={c} fill="none" aria-hidden="true">
        <polygon points="16,4 28,26 4,26" stroke="#0F766E" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="16" cy="18.5" r="3" fill="#0F766E" />
        <path d="M16 4V15.5" stroke="#0F766E" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "systems-design",
    name: "Systems Thinking",
    role: "End-to-End Architecture",
    brandColor: "#2563EB",
    renderIcon: (c = "h-5 w-5") => (
      <svg viewBox="0 0 32 32" className={c} fill="none" aria-hidden="true">
        <circle cx="8" cy="10" r="3" stroke="#2563EB" strokeWidth="2" />
        <circle cx="24" cy="10" r="3" stroke="#2563EB" strokeWidth="2" />
        <circle cx="16" cy="24" r="3" stroke="#2563EB" strokeWidth="2" />
        <path
          d="M10.8 11.4L21.2 11.4M9.5 12.6L14.4 21.4M22.5 12.6L17.6 21.4"
          stroke="#2563EB"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    id: "product-craft",
    name: "Product Craft",
    role: "Design & Execution",
    brandColor: "#B45309",
    renderIcon: (c = "h-5 w-5") => (
      <svg viewBox="0 0 32 32" className={c} fill="none" aria-hidden="true">
        <rect x="6" y="6" width="20" height="20" rx="5" stroke="#B45309" strokeWidth="2" />
        <path
          d="M16 9.5L18.1 13.9L22.5 16L18.1 18.1L16 22.5L13.9 18.1L9.5 16L13.9 13.9L16 9.5Z"
          fill="#B45309"
        />
      </svg>
    ),
  },
];

export const LOGO_MAP: Record<string, BrandLogoMeta> = Object.fromEntries(
  [...BRAND_LOGOS, ...CRAFT_PILLAR_LOGOS].map((l) => [l.id, l])
);
