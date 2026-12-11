import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { projects } from "@/data/projects";
import { MinimalEditorialNav } from "@/components/navigation/MinimalEditorialNav";
import { ArrowLeft, ArrowUpRight, ExternalLink, CheckCircle2 } from "lucide-react";

const SITE_URL = "https://www.yashvardhanborude.tech";

export const metadata: Metadata = {
  title: "Complete Project Archive",
  description:
    "Full register of AI research systems, financial crime studios, paid commercial contracts, desktop software, and hackathon builds by Yashvardhan Borude.",
  alternates: { canonical: `${SITE_URL}/projects` },
  openGraph: {
    title: "Complete Project Archive — Yashvardhan Borude",
    description:
      "Explore AI healthcare models, financial intelligence software, commercial web systems, and native desktop products engineered by Yashvardhan Borude.",
    url: `${SITE_URL}/projects`,
    siteName: "Yashvardhan Borude Portfolio",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Complete Project Archive — Yashvardhan Borude",
    description:
      "Explore AI healthcare models, financial intelligence software, commercial web systems, and native desktop products.",
  },
};

export default function ProjectsArchivePage() {
  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: projects.map((p, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: p.title,
      url: `${SITE_URL}/projects/${p.slug}`,
      description: p.summary,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />
      <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)] transition-colors duration-300">
        <MinimalEditorialNav />

        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-16 pt-28 sm:pt-32 pb-20 sm:pb-28">
          <div className="mb-8">
            <Link
              href="/"
              className="inline-flex items-center gap-2 font-mono text-xs text-[var(--fg-muted)] hover:text-[var(--accent)] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>RETURN TO EXHIBITION</span>
            </Link>
          </div>

          <header className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-12 border-b border-[var(--border)] pb-10">
            <div className="lg:col-span-7">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)] font-semibold block">
                Archive · Complete Register
              </span>
              <h1 className="mt-2 font-serif text-4xl sm:text-6xl font-normal tracking-[-0.025em] text-[var(--fg)] leading-[0.98]">
                Every system shipped.
              </h1>
            </div>
            <div className="lg:col-span-5">
              <p className="font-sans text-sm sm:text-base leading-[1.68] text-[var(--fg-muted)] max-w-prose [text-wrap:pretty]">
                Eight verified builds spanning deep learning research, financial intelligence, paid full-stack commercial contracts, desktop tools, and national hackathon sprints.
              </p>
            </div>
          </header>

          {/* Exposed Hairline Exhibition Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-[var(--border)] border border-[var(--border)] rounded-2xl overflow-hidden">
            {projects.map((project, idx) => (
              <article
                key={project.id}
                className="group bg-[var(--bg)] p-6 sm:p-8 flex flex-col justify-between hover:bg-[var(--surface)] transition-colors duration-300"
              >
                <div>
                  <Link
                    href={`/projects/${project.slug}`}
                    className="block relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-card)] mb-6"
                  >
                    <img
                      src={project.image}
                      alt={project.title}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </Link>

                  <div className="flex items-center justify-between font-mono text-[11px] text-[var(--fg-muted)] mb-2.5">
                    <span className="text-[var(--accent)] font-semibold tabular-nums">
                      0{idx + 1} · {project.year}
                    </span>
                    <span className="border border-[var(--border)] bg-[var(--surface)] px-2.5 py-0.5 rounded-full text-[10px] uppercase">
                      {project.statusShort}
                    </span>
                  </div>

                  <h2 className="font-serif text-2xl sm:text-3xl text-[var(--fg)] tracking-tight leading-snug">
                    {project.title}
                  </h2>

                  <p className="mt-2.5 font-sans text-xs sm:text-sm leading-relaxed text-[var(--fg-muted)]">
                    {project.brief}
                  </p>

                  <ul className="mt-5 border-t border-[var(--border)] pt-4 space-y-2 text-xs text-[var(--fg-muted)]">
                    {project.architecture.slice(0, 2).map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent)] mt-0.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
                  <Link
                    href={`/projects/${project.slug}`}
                    className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--accent)] hover:underline"
                  >
                    <span>Read Case Study</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>

                  <div className="flex items-center gap-3 font-mono text-xs text-[var(--fg-muted)]">
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:text-[var(--fg)]"
                      >
                        <span>Live</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-[var(--fg)]"
                      >
                        GitHub →
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
