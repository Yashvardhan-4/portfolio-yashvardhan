"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { ArrowUpRight, Pause, Play, Plus, Wind } from "lucide-react";
import { SproutPixelArt } from "@/components/mascot/SproutPixelArt";
import { LIGHT_PALETTE } from "@/components/mascot/sprout-frames";
import { BRAND_LOGOS } from "./BrandLogos";

const GlyphMeadow = dynamic(() => import("@/components/originkit/ui/glyph-meadow"), { ssr: false });

const decisions = [
  {
    slug: "shivkush-nursery-pwa",
    title: "Shivkush Nursery",
    decision: "For customers on patchy connections, I made 3D plant previews work offline.",
  },
  {
    slug: "trace-x",
    title: "TRACE-X",
    decision: "I built a graph where analysts can remove a transfer and see how the money trail changes.",
  },
  {
    slug: "cardiomamba-em",
    title: "CardioMamba-EM",
    decision: "I paired ECG signals with heart sounds in a research model small enough to fit in 448 KB.",
  },
];

function Meadow() {
  const field = useRef<HTMLDivElement>(null);
  const nearby = useInView(field, { once: true, margin: "320px 0px" });

  const [paused, setPaused] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const fallback = useCallback(() => setUnavailable(true), []);

  useEffect(() => {
    const sync = (e: Event) => setChatOpen((e as CustomEvent<boolean>).detail);
    window.addEventListener("sprout-chat-visibility", sync);
    return () => window.removeEventListener("sprout-chat-visibility", sync);
  }, []);

  return (
    <div ref={field} className="relative isolate h-[72svh] min-h-[480px] max-h-[860px] overflow-hidden bg-[#05070a] text-white">
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,#14372e,transparent_70%)]">
        {nearby && !unavailable && (
          <GlyphMeadow
            background="#05070a"
            glyphSize={8}
            scale={62}
            placement={{ y: 10 }}
            wind={3.8}
            field={{ blades: 3, height: 5, flowers: 4, fireflies: 4 }}
            look={{ glow: 6, shimmer: 3, stars: 5 }}
            entrance={{ animate: true, delay: 0, duration: 1.15 }}
            advanced={{ maxDpr: 1.1 }}
            paused={paused || chatOpen}
            onUnavailable={fallback}
          />
        )}
      </div>
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,#05070a70,transparent_46%,transparent_70%,#030907cc)]" />
      <div className="pointer-events-none relative mx-auto flex h-full max-w-7xl flex-col justify-between px-5 py-9 sm:px-8 lg:px-16 lg:py-12">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-emerald-100">
            03 · Craft
          </span>
          {!unavailable && (
            <button
              type="button"
              className="motion-reduce:hidden pointer-events-auto inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/30 px-4 py-2 font-mono text-xs hover:bg-white/15"
              onClick={() => setPaused(value => !value)}
              aria-label={paused ? "Play meadow" : "Pause meadow"}
            >
              {paused ? <Play size={13} /> : <Pause size={13} />}
              {paused ? "Play" : "Pause"}
            </button>
          )}
        </div>
        <div className="absolute inset-x-4 top-[16%] text-center">
          <h2 className="font-serif text-6xl font-normal leading-none tracking-[-0.035em] sm:text-7xl lg:text-[clamp(4.5rem,min(7vw,12svh),8rem)]">
            Beyond the <em className="text-[#c8efcb]">code.</em>
          </h2>
          <p className="mt-4 text-sm text-white/85 sm:text-base">I like building things that feel alive.</p>
        </div>
        <div className="flex items-center justify-end sm:justify-between">
          <span className="hidden items-center gap-3 font-mono text-xs text-white/90 sm:motion-safe:flex">
            {!unavailable && !paused && (
              <><Wind size={17} /> Brush the grass or click for a gust</>
            )}
          </span>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("open-sprout-ai"))}
            className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-white/30 bg-black/65 py-1.5 pl-3 pr-4 text-sm font-medium transition-colors hover:bg-black/90"
          >
            <SproutPixelArt state="HAPPY" palette={LIGHT_PALETTE} facing="right" size={32} pupilOffset={{ x: 0, y: 0 }} />
            Ask Sprout <ArrowUpRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

export function CraftShowcase() {
  return (
    <section id="craft" tabIndex={-1} data-chapter="" aria-label="Engineering craft" className="relative bg-[var(--surface)]">
      <Meadow />
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-16 lg:py-24">
        <h3 className="mb-8 font-serif text-5xl tracking-tight sm:text-6xl">How I build.</h3>
        <div className="grid gap-8 md:grid-cols-3">
          {decisions.map(({ slug, title, decision }) => (
            <Link key={slug} href={"/projects/" + slug} className="group border-t border-[var(--border)] pt-5">
              <span className="flex items-center justify-between font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                {title}
                <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
              <p className="mt-4 max-w-prose leading-relaxed text-[var(--fg-muted)]">{decision}</p>
            </Link>
          ))}
        </div>
        <details className="group mt-12 border-y border-[var(--border)]">
          <summary className="flex cursor-pointer list-none items-center justify-between py-5 font-mono text-xs uppercase tracking-widest">
            Tools &amp; technologies ({BRAND_LOGOS.length})
            <Plus size={18} className="transition-transform group-open:rotate-45" />
          </summary>
          <ul className="grid gap-4 pb-8 sm:grid-cols-2 lg:grid-cols-4">
            {BRAND_LOGOS.map(logo => (
              <li key={logo.id} className="flex items-center gap-3 text-sm">
                {logo.renderIcon("h-6 w-6 shrink-0")}
                <div>{logo.name}<div className="text-xs text-[var(--fg-muted)]">{logo.role}</div></div>
              </li>
            ))}
          </ul>
        </details>
      </div>
    </section>
  );
}

export default CraftShowcase;
