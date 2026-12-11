"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ProjectData } from "@/data/projects";
import { carouselPlaceholderProjects } from "@/data/carouselProjects";
import { MinimalEditorialNav } from "@/components/navigation/MinimalEditorialNav";
import { ShivkushDiagram } from "@/components/work/ProjectDiagrams";
import { MagneticPill } from "@/components/ui/MagneticPill";
import { playSoftClick } from "@/lib/tactileSound";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  Github,
  Sparkles,
  Wrench,
} from "lucide-react";

interface ProjectDetailViewProps {
  project: ProjectData;
  prevProject: ProjectData;
  nextProject: ProjectData;
}

export function ProjectDetailView({
  project,
  prevProject,
  nextProject,
}: ProjectDetailViewProps) {
  const [tab, setTab] = useState<"story" | "engineering">("story");
  const flagship = carouselPlaceholderProjects.find((p) => p.slug === project.slug);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)] transition-colors duration-300">
      <MinimalEditorialNav />

      <article className="mx-auto max-w-5xl px-5 sm:px-8 pt-28 sm:pt-32 pb-20 sm:pb-28">
        {/* Top Navigation Hairline */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-4 font-mono text-xs">
          <Link
            href="/projects"
            onClick={() => playSoftClick()}
            className="inline-flex items-center gap-2 text-[var(--fg-muted)] hover:text-[var(--accent)] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>ALL PROJECTS</span>
          </Link>

          <div className="flex items-center gap-3 text-[11px] text-[var(--fg-subtle)]">
            <span>FOLIO {project.index}</span>
            <span>/</span>
            <span className="uppercase">{project.year}</span>
          </div>
        </div>

        {/* Hero Editorial Title Block */}
        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px]">
            <span className="px-3 py-1 rounded-full border border-[var(--accent)]/40 bg-[var(--accent-muted)] text-[var(--accent)] font-semibold uppercase tracking-wider">
              {project.status}
            </span>
            <span className="text-[var(--fg-muted)]">{project.category}</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl font-normal tracking-[-0.025em] text-[var(--fg)] leading-[1.02] [text-wrap:balance]">
            {project.title}
          </h1>

          <p className="font-sans text-base sm:text-lg text-[var(--fg-muted)] leading-relaxed max-w-3xl [text-wrap:pretty]">
            {flagship ? flagship.humanHook : project.subtitle}
          </p>

          {/* Action Row */}
          <div className="pt-2 flex flex-wrap items-center gap-3">
            {project.liveUrl && (
              <MagneticPill
                as="a"
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="primary"
                className="px-5 py-2.5 font-mono text-xs font-semibold"
              >
                <span>Open Live App</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </MagneticPill>
            )}
            {project.githubUrl && (
              <MagneticPill
                as="a"
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="secondary"
                className="px-5 py-2.5 font-mono text-xs"
              >
                <Github className="h-3.5 w-3.5" />
                <span>View Source Code</span>
              </MagneticPill>
            )}
          </div>
        </header>

        {/* Full-Bleed Nano Banana 3 Cover Artwork */}
        <div className="mt-10 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-card)] shadow-2xl">
          <img
            src={project.image}
            alt={flagship?.alt || project.title}
            className="w-full h-full object-cover object-center"
          />
        </div>

        {/* Highlights Metrics Strip (when flagship metrics present) */}
        {flagship && (
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-px bg-[var(--border)] border border-[var(--border)] rounded-xl overflow-hidden">
            {flagship.humanMetrics.map((m, i) => (
              <div key={i} className="bg-[var(--surface)] px-5 py-4 space-y-1">
                <span className="block font-mono text-[10px] uppercase tracking-wider text-[var(--fg-subtle)]">
                  {m.label}
                </span>
                <span className="block font-mono text-lg sm:text-xl font-semibold text-[var(--fg)] tabular-nums">
                  {m.value}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Dual-Audience Story / Engineering Toggle */}
        <div className="mt-12 flex flex-wrap items-center gap-2 border-b border-[var(--border)] pb-4 font-mono text-xs">
          <button
            type="button"
            onClick={() => {
              playSoftClick();
              setTab("story");
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full transition-colors cursor-pointer ${
              tab === "story"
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
              setTab("engineering");
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full transition-colors cursor-pointer ${
              tab === "engineering"
                ? "bg-[var(--fg)] text-[var(--bg)] font-semibold"
                : "border border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)]"
            }`}
          >
            <Wrench className="h-3.5 w-3.5" />
            <span>Under the Hood (For Engineers)</span>
          </button>
        </div>

        {/* Tab 1: Plain-English Human Case Study */}
        {tab === "story" && (
          <div className="mt-10 space-y-10">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              <div className="md:col-span-4 font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
                01 · Why It Matters
              </div>
              <div className="md:col-span-8 space-y-4 font-sans text-base leading-[1.75] text-[var(--fg-muted)] max-w-prose">
                <p className="text-[var(--fg)] font-serif text-2xl leading-relaxed">
                  {flagship ? flagship.humanStory : project.summary}
                </p>
                <p>{project.coreProblem}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 border-t border-[var(--border)] pt-10 items-start">
              <div className="md:col-span-4 font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
                02 · Verified Outcomes
              </div>
              <div className="md:col-span-8 space-y-4">
                <ul className="space-y-3 font-sans text-sm sm:text-base text-[var(--fg)]">
                  {(flagship?.highlights || project.architecture).map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle2 className="h-4 w-4 text-[var(--accent)] mt-1 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <p className="font-mono text-xs text-[var(--fg-subtle)] pt-2">
                  {project.verificationNote}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Technical Deep-Dive */}
        {tab === "engineering" && (
          <div className="mt-10 space-y-10">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              <div className="md:col-span-4 font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
                01 · System Architecture
              </div>
              <div className="md:col-span-8 space-y-4">
                <ul className="space-y-3.5 font-sans text-sm sm:text-base text-[var(--fg)] leading-relaxed">
                  {project.architectureHighlights.map((spec, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-3 border-t border-[var(--border)] pt-3.5 first:border-t-0 first:pt-0"
                    >
                      <span className="font-mono text-[11px] text-[var(--accent)] mt-1 shrink-0 tabular-nums">
                        0{i + 1}
                      </span>
                      <span>{spec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {project.id === "shivkush-nursery-pwa" && (
              <div className="border-t border-[var(--border)] pt-8">
                <ShivkushDiagram />
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 border-t border-[var(--border)] pt-10 items-start">
              <div className="md:col-span-4 font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
                02 · Constraints Solved
              </div>
              <div className="md:col-span-8 space-y-2.5 font-sans text-sm text-[var(--fg-muted)]">
                {project.challenges.map((c, i) => (
                  <p key={i}>• {c}</p>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 border-t border-[var(--border)] pt-10 items-start">
              <div className="md:col-span-4 font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
                03 · Toolchain
              </div>
              <div className="md:col-span-8 flex flex-wrap gap-2">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="font-mono text-xs px-3 py-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--fg)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Next / Previous Chapter Footer Navigation */}
        <nav
          aria-label="Next and Previous Case Studies"
          className="mt-20 grid grid-cols-1 sm:grid-cols-2 gap-px bg-[var(--border)] border border-[var(--border)] rounded-2xl overflow-hidden"
        >
          <Link
            href={`/projects/${prevProject.slug}`}
            onClick={() => playSoftClick()}
            className="group bg-[var(--surface)] p-6 sm:p-7 flex flex-col justify-between hover:bg-[var(--bg)] transition-colors"
          >
            <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--fg-muted)] inline-flex items-center gap-1.5">
              <ArrowLeft className="h-3 w-3 transition-transform group-hover:-translate-x-1" />
              <span>Previous Chapter</span>
            </span>
            <span className="mt-2 font-serif text-xl sm:text-2xl text-[var(--fg)] group-hover:text-[var(--accent)] transition-colors">
              {prevProject.title}
            </span>
          </Link>

          <Link
            href={`/projects/${nextProject.slug}`}
            onClick={() => playSoftClick()}
            className="group bg-[var(--surface)] p-6 sm:p-7 flex flex-col justify-between items-end text-right hover:bg-[var(--bg)] transition-colors"
          >
            <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--fg-muted)] inline-flex items-center gap-1.5">
              <span>Next Chapter</span>
              <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
            </span>
            <span className="mt-2 font-serif text-xl sm:text-2xl text-[var(--fg)] group-hover:text-[var(--accent)] transition-colors inline-flex items-center gap-1.5">
              <span>{nextProject.title}</span>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--accent)]" />
            </span>
          </Link>
        </nav>
      </article>
    </div>
  );
}

export default ProjectDetailView;
