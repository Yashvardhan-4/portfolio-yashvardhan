"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ArchiveWorkItem } from "@/data/carouselProjects";

interface FeyArchiveCardsProps {
  items: ArchiveWorkItem[];
}

export function FeyArchiveCards({ items }: FeyArchiveCardsProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6">
      {items.map((item, idx) => (
        <FeyDepthCard key={item.id} item={item} index={idx} />
      ))}
    </div>
  );
}

function FeyDepthCard({ item, index }: { item: ArchiveWorkItem; index: number }) {
  const [spot, setSpot] = useState({ x: 50, y: 30, active: false });
  const numLabel = `0${index + 6}`;

  const onMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpot({
      x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100,
      y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100,
      active: true,
    });
  };

  return (
    <Link
      href={`/projects/${item.slug}`}
      onPointerMove={onMove}
      onPointerLeave={() => setSpot((s) => ({ ...s, active: false }))}
      data-cursor-label="CASE STUDY"
      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-card)] transition-all duration-500 hover:-translate-y-1 hover:border-[var(--accent)]/60 shadow-lg hover:shadow-2xl"
    >
      {/* Pointer-Tracked Fey Specular Surface Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(320px circle at ${spot.x}% ${spot.y}%, color-mix(in srgb, ${item.accentTone} 18%, transparent), transparent 72%)`,
        }}
      />

      <div>
        {/* Crisp Cover Artwork */}
        <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[var(--border)] bg-[var(--bg)]">
          <img
            src={item.previewImage}
            alt={item.title}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/15 font-mono text-[10px] text-white/90 tabular-nums">
            {numLabel} · {item.year}
          </div>
        </div>

        {/* Editorial Body */}
        <div className="relative z-20 p-5 sm:p-7 space-y-2.5">
          <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--accent)] font-semibold">
            {item.category}
          </span>

          <h4 className="font-serif text-2xl sm:text-[1.7rem] text-[var(--fg)] leading-tight group-hover:text-[var(--accent)] transition-colors">
            {item.title}
          </h4>

          <p className="font-sans text-xs sm:text-sm text-[var(--fg-muted)] leading-relaxed">
            {item.summary}
          </p>
        </div>
      </div>

      {/* Bottom Precision Bar */}
      <div className="relative z-20 px-5 sm:px-7 py-4 border-t border-[var(--border)] flex items-center justify-between font-mono text-[11px] text-[var(--fg-muted)]">
        <span className="text-[var(--fg-subtle)] uppercase tracking-wider text-[10px]">
          Verified Case Study
        </span>
        <span className="inline-flex items-center gap-1 font-semibold text-[var(--fg)] group-hover:text-[var(--accent)] shrink-0 transition-colors">
          <span>Read Case Study</span>
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </Link>
  );
}

export default FeyArchiveCards;
