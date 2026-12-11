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
  // ── AI & AGENTS (13 TOOLS) ───────────────────────────────────────────────
  {
    id: "antigravity",
    name: "Google Antigravity",
    role: "Agentic Coding IDE",
    brandColor: "#4285F4",
    aiNative: true,
    renderIcon: (c = "h-5 w-5") => (
      <svg viewBox="0 0 32 32" className={c} fill="none" aria-hidden="true">
        <path
          d="M16 3L21.2 13.2L29 16L18.8 20.8L16 29L13.2 20.8L3 16L10.8 13.2L16 3Z"
          fill="#4285F4"
        />
        <path
          d="M16 3L21.2 13.2L29 16L18.8 20.8L16 16Z"
          fill="#A855F7"
          opacity="0.72"
        />
        <path
          d="M16 16L18.8 20.8L16 29L13.2 20.8Z"
          fill="#34A853"
          opacity="0.85"
        />
        <circle cx="16" cy="16" r="2.6" fill="currentColor" opacity="0.95" />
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
    id: "claude-code",
    name: "Claude Code",
    role: "Agentic CLI",
    brandColor: "#C96442",
    aiNative: true,
    renderIcon: (c = "h-5 w-5") => (
      <svg viewBox="0 0 32 32" className={c} fill="none" aria-hidden="true">
        <rect
          x="3"
          y="5"
          width="26"
          height="22"
          rx="4.5"
          stroke="#C96442"
          strokeWidth="2.1"
        />
        <path
          d="M8.5 12L13 16L8.5 20"
          stroke="#C96442"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M21 10.5V14.5M19 12.5H23M16.5 20H23.5"
          stroke="#D97757"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    id: "hermes",
    name: "Hermes Agent",
    role: "Autonomous Agent",
    brandColor: "#E11D48",
    aiNative: true,
    renderIcon: (c = "h-5 w-5") => (
      <svg viewBox="0 0 32 32" className={c} fill="none" aria-hidden="true">
        {/* Stylized Winged Hermes Emblem */}
        <path
          d="M16 4V28"
          stroke="#E11D48"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="16" cy="6.5" r="2.5" fill="#E11D48" />
        <path
          d="M16 11C10.5 10.5 6.5 8 4 5.5C5.2 10 8.5 13 13 13.5"
          stroke="#FB7185"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M16 11C21.5 10.5 25.5 8 28 5.5C26.8 10 23.5 13 19 13.5"
          stroke="#FB7185"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12.5 16.5C15.5 18 19.5 19.5 16 23.5C12.5 19.5 16.5 18 19.5 16.5"
          stroke="#E11D48"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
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
        <path
          d="M16 2C16.5 9.8 22.2 15.5 30 16C22.2 16.5 16.5 22.2 16 30C15.5 22.2 9.8 16.5 2 16C9.8 15.5 15.5 9.8 16 2Z"
          fill="#6366F1"
        />
        <path
          d="M16 2C16.5 9.8 22.2 15.5 30 16L16 16Z"
          fill="#38BDF8"
          opacity="0.8"
        />
        <path
          d="M16 30C15.5 22.2 9.8 16.5 2 16L16 16Z"
          fill="#C084FC"
          opacity="0.72"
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
    role: "Frontier LLMs",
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
    id: "mcp",
    name: "MCP",
    role: "Model Context Protocol",
    brandColor: "#0EA5E9",
    aiNative: true,
    renderIcon: (c = "h-5 w-5") => (
      <svg viewBox="0 0 32 32" className={c} fill="none" aria-hidden="true">
        <path
          d="M6.5 18.5L15 10C17 8 20.2 8 22.2 10C24.2 12 24.2 15.2 22.2 17.2L17 22.4"
          stroke="#0EA5E9"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <path
          d="M11.5 23.5L20 15C22 13 25.2 13 27.2 15"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          opacity="0.8"
        />
        <circle cx="6.5" cy="18.5" r="2.5" fill="#0EA5E9" />
        <circle cx="11.5" cy="23.5" r="2.5" fill="#0EA5E9" />
      </svg>
    ),
  },
  {
    id: "langchain",
    name: "LangChain",
    role: "Agent Orchestration",
    brandColor: "#10B981",
    aiNative: true,
    renderIcon: (c = "h-5 w-5") => (
      <svg viewBox="0 0 32 32" className={c} fill="none" aria-hidden="true">
        <rect x="4" y="10.5" width="12.5" height="11" rx="5.5" stroke="#10B981" strokeWidth="2.4" />
        <rect x="15.5" y="10.5" width="12.5" height="11" rx="5.5" stroke="#059669" strokeWidth="2.4" />
        <circle cx="10" cy="16" r="1.8" fill="#10B981" />
        <circle cx="22" cy="16" r="1.8" fill="#10B981" />
      </svg>
    ),
  },
  {
    id: "huggingface",
    name: "Hugging Face",
    role: "Open-Weight Models",
    brandColor: "#F59E0B",
    aiNative: true,
    renderIcon: (c = "h-5 w-5") => (
      <svg viewBox="0 0 32 32" className={c} fill="none" aria-hidden="true">
        <circle cx="16" cy="16" r="11.5" fill="#FBBF24" stroke="#D97706" strokeWidth="1.6" />
        <circle cx="12" cy="13.5" r="1.6" fill="#1F2937" />
        <circle cx="20" cy="13.5" r="1.6" fill="#1F2937" />
        <path
          d="M11.5 18.5C12.8 21.2 19.2 21.2 20.5 18.5"
          stroke="#1F2937"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="9.2" cy="17" r="1.4" fill="#F97316" opacity="0.65" />
        <circle cx="22.8" cy="17" r="1.4" fill="#F97316" opacity="0.65" />
      </svg>
    ),
  },
  {
    id: "ai-sdk",
    name: "Vercel AI SDK",
    role: "Streaming AI UI",
    brandColor: "#2563EB",
    aiNative: true,
    renderIcon: (c = "h-5 w-5") => (
      <svg viewBox="0 0 32 32" className={c} fill="none" aria-hidden="true">
        <path d="M14.5 6L24.5 23.5H4.5L14.5 6Z" fill="currentColor" />
        <path
          d="M23 11C25.5 13 26.8 15.5 26.8 18.5M26.2 8.5C29 11.2 30.2 14.8 30.2 19"
          stroke="#2563EB"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    id: "ollama",
    name: "Ollama",
    role: "Local LLMs",
    brandColor: "#64748B",
    aiNative: true,
    renderIcon: (c = "h-5 w-5") => (
      <svg viewBox="0 0 32 32" className={c} fill="none" aria-hidden="true">
        <path
          d="M10.5 6C10.5 4.2 12.2 3.8 13.2 5.6L14.5 8.5H17.5L18.8 5.6C19.8 3.8 21.5 4.2 21.5 6V11.2C23.5 12.8 24.5 15.5 24.5 18.5C24.5 23.5 20.8 27 16 27C11.2 27 7.5 23.5 7.5 18.5C7.5 15.5 8.5 12.8 10.5 11.2V6Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="13" cy="15.5" r="1.4" fill="currentColor" />
        <circle cx="19" cy="15.5" r="1.4" fill="currentColor" />
        <ellipse cx="16" cy="19.5" rx="3" ry="2" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
  },
  {
    id: "n8n",
    name: "n8n",
    role: "AI Automation",
    brandColor: "#EA4B71",
    aiNative: true,
    renderIcon: (c = "h-5 w-5") => (
      <svg viewBox="0 0 32 32" className={c} fill="none" aria-hidden="true">
        <path
          d="M7 16H14M14 16L20 10.5M14 16L20 21.5"
          stroke="#EA4B71"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="6.5" cy="16" r="2.8" fill="#EA4B71" />
        <circle cx="14" cy="16" r="2.8" stroke="#EA4B71" strokeWidth="2" fill="var(--bg)" />
        <circle cx="22.5" cy="10.5" r="2.8" fill="#EA4B71" />
        <circle cx="22.5" cy="21.5" r="2.8" fill="#EA4B71" />
      </svg>
    ),
  },

  // ── ENGINEERING, ML & CLOUD (19 TOOLS) ──────────────────────────────────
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
    id: "scikit",
    name: "Scikit-Learn",
    role: "Applied ML",
    brandColor: "#F7931E",
    renderIcon: (c = "h-5 w-5") => (
      <svg viewBox="0 0 32 32" className={c} fill="none" aria-hidden="true">
        <ellipse cx="14.5" cy="17.5" rx="10" ry="7" transform="rotate(-18 14.5 17.5)" fill="#3499CD" opacity="0.88" />
        <ellipse cx="19.5" cy="14" rx="7" ry="5" transform="rotate(14 19.5 14)" fill="#F7931E" opacity="0.92" />
        <circle cx="14" cy="17.5" r="2" fill="#FFFFFF" />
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
    id: "nodejs",
    name: "Node.js",
    role: "Server Runtime",
    brandColor: "#339933",
    renderIcon: (c = "h-5 w-5") => (
      <svg viewBox="0 0 32 32" className={c} fill="none" aria-hidden="true">
        <path d="M16 3L27.5 9.6V22.4L16 29L4.5 22.4V9.6L16 3Z" stroke="#339933" strokeWidth="2.3" fill="#339933" fillOpacity="0.12" />
        <path d="M12.5 13V18.5C12.5 19.6 11.7 20.3 10.6 20.3M20.5 13.5C19.2 12.8 17.5 13.1 17.5 14.4C17.5 16.2 21.2 15.8 21.2 18C21.2 19.4 19.6 20.3 17.5 19.7" stroke="#339933" strokeWidth="1.9" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "tailwind",
    name: "Tailwind CSS",
    role: "Design Systems",
    brandColor: "#06B6D4",
    renderIcon: (c = "h-5 w-5") => (
      <svg viewBox="0 0 32 32" className={c} fill="none" aria-hidden="true">
        <path
          d="M8.8 13.5C9.9 9.5 12.5 7.5 16 7.5C21.2 7.5 21.8 11.4 24.4 12C26.1 12.4 27.6 11.8 29 10.1C27.9 14.1 25.3 16.1 21.8 16.1C16.6 16.1 16 12.2 13.4 11.6C11.7 11.2 10.2 11.8 8.8 13.5ZM3 20.7C4.1 16.7 6.7 14.7 10.2 14.7C15.4 14.7 16 18.6 18.6 19.2C20.3 19.6 21.8 19 23.2 17.3C22.1 21.3 19.5 23.3 16 23.3C10.8 23.3 10.2 19.4 7.6 18.8C5.9 18.4 4.4 19 3 20.7Z"
          fill="#06B6D4"
        />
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
  {
    id: "linux",
    name: "Linux & Bash",
    role: "Systems & Shell",
    brandColor: "#EAB308",
    renderIcon: (c = "h-5 w-5") => (
      <svg viewBox="0 0 32 32" className={c} fill="none" aria-hidden="true">
        <rect x="4" y="6" width="24" height="20" rx="4" stroke="currentColor" strokeWidth="2" />
        <path d="M9 13L13.5 16L9 19" stroke="#EAB308" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M15.5 19.5H22.5" stroke="#EAB308" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "figma",
    name: "Figma",
    role: "Interface Craft",
    brandColor: "#A259FF",
    renderIcon: (c = "h-5 w-5") => (
      <svg viewBox="0 0 32 32" className={c} fill="none" aria-hidden="true">
        <path d="M12.5 4H16V11H12.5C10.6 11 9 9.4 9 7.5C9 5.6 10.6 4 12.5 4Z" fill="#F24E1E" />
        <path d="M16 4H19.5C21.4 4 23 5.6 23 7.5C23 9.4 21.4 11 19.5 11H16V4Z" fill="#FF7262" />
        <path d="M12.5 11H16V18H12.5C10.6 18 9 16.4 9 14.5C9 12.6 10.6 11 12.5 11Z" fill="#A259FF" />
        <circle cx="19.5" cy="14.5" r="3.5" fill="#1ABCFE" />
        <path d="M12.5 18H16V21.5C16 23.4 14.4 25 12.5 25C10.6 25 9 23.4 9 21.5C9 19.6 10.6 18 12.5 18Z" fill="#0ACF83" />
      </svg>
    ),
  },
];

export const CRAFT_PILLAR_LOGOS: BrandLogoMeta[] = [
  {
    id: "chatgpt",
    name: "ChatGPT",
    role: "OpenAI Assistant",
    brandColor: "#10A37F",
    renderIcon: (c = "h-5 w-5") => (
      <svg viewBox="0 0 32 32" className={c} fill="none" aria-hidden="true">
        <circle cx="16" cy="16" r="10.5" stroke="#10A37F" strokeWidth="2" />
        <polygon points="16,7 24,11.5 24,20.5 16,25 8,20.5 8,11.5" stroke="#10A37F" strokeWidth="1.8" fill="none" />
        <circle cx="16" cy="16" r="2.8" fill="#10A37F" />
      </svg>
    ),
  },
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
