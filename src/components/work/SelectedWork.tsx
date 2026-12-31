"use client";

import { WorkHeading } from "./WorkHeading";
import { useMaterialMotion } from "../originkit/useMaterialMotion";
import { useInView } from "framer-motion";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, AudioLines, Network, Sprout, Zap } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useCenterItem } from "@/components/providers/SmoothScrollProvider";
import type { FeaturedWork } from "@/data/featuredWork";
import { ArchiveLink } from "./ArchiveLink";
import styles from "./SelectedWork.module.css";

const FluxLines = dynamic(() => import("../reactbits/FluxLines"), { ssr: false });
const number = (value: number) => String(value).padStart(2, "0");
const symbols = { "shivkush-nursery-pwa": Sprout, "trace-x": Network, "cardiomamba-em": AudioLines, turboidm: Zap };
const desktop = "(min-width: 1024px) and (min-height: 680px)";

export function SelectedWork({ items }: { items: FeaturedWork[] }) {
  const { theme } = useTheme();
  const center = useCenterItem();
  const rows = useRef<HTMLDivElement>(null);
  const nearby = useInView(rows, { once: true, margin: "100px" });
  const [prepared, setPrepared] = useState(false);
  const preview = useRef<HTMLAnchorElement>(null);
  const motion = useMaterialMotion();
  const images = useRef<(HTMLImageElement | null)[]>([]);
  const [slide, setSlide] = useState({ index: 0, previous: -1, animate: false });
  const current = items[slide.index];

  // Visitors who linger on the landscape can prepare the next effect
  // after the signature. Fast scrollers use the proximity trigger instead.
  useEffect(() => {
    if (!motion || nearby || !matchMedia(desktop).matches) return;
    const timer = window.setTimeout(() => setPrepared(true), 5000);
    return () => window.clearTimeout(timer);
  }, [motion, nearby]);

  useEffect(() => {
    const list = rows.current;
    if (!list) return;
    const wide = matchMedia(desktop);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let target = -1;
    let top = 0, height = 0;
    let disposed = false;

    // Equal-height articles share the same center line as the pinned image.
    // Only measure one element, even during a fast wheel or scrollbar drag.
    function measure() {
      frame = 0;
      if (!wide.matches || !height) return;
      const position = (window.scrollY + window.innerHeight / 2 + 32 - top) / height;
      const next = Math.max(0, Math.min(items.length - 1, Math.floor(position * items.length)));
      if (next === target) return;
      const initial = target === -1;
      target = next;

      const reveal = () => {
        if (disposed || target !== next) return;
        setSlide(old => old.index === next ? old : {
          index: next,
          previous: old.index,
          animate: !initial && !reduced.matches && Math.abs(old.index - next) === 1,
        });
      };
      const image = images.current[next];
      if (image?.decode) image.decode().then(reveal, reveal);
      else reveal();
    }
    const schedule = () => {
      if (!frame && wide.matches) frame = requestAnimationFrame(measure);
    };
    const layout = () => {
      const rect = list.getBoundingClientRect();
      top = rect.top + window.scrollY;
      height = rect.height;
      schedule();
    };
    const observer = new ResizeObserver(layout);
    observer.observe(list);
    observer.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", layout);
    layout();
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", layout);
    };
  }, [items]);

  return (
    <section id="work" data-chapter="" tabIndex={-1} aria-labelledby="work-heading" className={styles.section}>
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-16">
        <header className={styles.header}>
          <div>
            <div className={styles.eyebrow}>02 <span /> Portfolio</div>
            <WorkHeading />
          </div>
          <ArchiveLink isLight={theme === "light"} />
        </header>

        <div className={styles.layout}>
          <div className={styles.stage}>
            <div className={styles.frame}>
              <div className={styles.tint} style={{ backgroundColor: current.tint }} />
              {motion && (nearby || prepared) && (
                <div className={styles.flux} aria-hidden="true">
                  <FluxLines occluder={preview} colors={[current.tint, theme === "light" ? "#366b51" : "#b389ff", current.tint]}
                    lightMode={theme === "light"} speed={0.26} lineWidth={1.35} glow={1.8} shimmer={0.65}
                    flowDirection="right" clickSwirl={false} mouseStrength={0.35} transparent dpr={1} />
                </div>
              )}
              <Link href={`/projects/${current.slug}`} ref={preview} className={styles.preview}
                aria-label={`View ${current.title} case study`} data-cursor-label="VIEW CASE">
                {items.map((item, i) => {
                  const active = slide.index === i;
                  const transition = active && slide.animate
                    ? slide.index > slide.previous ? styles.forward : styles.reverse
                    : "";
                  return (
                    <img key={item.slug} ref={node => { images.current[i] = node; }}
                      src={item.image} alt={active ? item.alt : ""} decoding="async" loading="lazy"
                      className={transition}
                      style={{ zIndex: active ? 2 : i === slide.previous ? 1 : 0 }} />
                  );
                })}
              </Link>
              <div className={styles.caption}>
                <span><b>{number(slide.index + 1)}</b> / {number(items.length)}</span>
                <span className={styles.captionTitle}>{current.caption}</span>
                <div role="group" aria-label="Choose featured project" className={styles.steps}>
                  {items.map((item, i) => (
                    <button key={item.slug} type="button" aria-label={`Show ${item.title}`}
                      aria-pressed={slide.index === i}
                      onClick={() => {
                        const row = rows.current?.children[i];
                        if (row instanceof HTMLElement) center(row);
                      }} />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div ref={rows} className={styles.rows}>
            {items.map((item, i) => {
              const Icon = symbols[item.slug];
              return (
                <article key={item.slug} className={styles.story} aria-labelledby={`title-${item.slug}`}>
                  <img className={styles.inlineCover} src={item.image} alt={item.alt} loading="lazy" />
                  <div className={styles.meta}>
                    <Icon aria-hidden size={18} strokeWidth={1.6} />
                    {item.kind} <span>{item.year}</span>
                  </div>
                  <h3 id={`title-${item.slug}`}>{item.title}</h3>
                  <p>{item.summary}</p>
                  <ul aria-label="Technologies">
                    {item.technologies.map(tech => <li key={tech}>{tech}</li>)}
                  </ul>
                  <Link className={styles.read} href={`/projects/${item.slug}`}
                    aria-label={`Read case study for ${item.title}`}>
                    Read case study <ArrowUpRight size={18} aria-hidden />
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
