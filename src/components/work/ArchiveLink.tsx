"use client";

import { lazy, Suspense, useRef } from "react";
import { useInView } from "framer-motion";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useMaterialMotion } from "../originkit/useMaterialMotion";

const Velour = lazy(() => import("../originkit/ui/velour-bolster"));
const Venom = lazy(() => import("../originkit/ui/venom-button"));
const font = { fontFamily: "system-ui, sans-serif", fontSize: 15, fontWeight: 650 };
const label = "View all projects";

export function ArchiveLink({ isLight }: { isLight: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const nearby = useInView(ref, { once: true, margin: "250px" });
  const enabled = useMaterialMotion();
  const fallback = (
    <Link
      href="/projects"
      className={`group/archive inline-flex min-h-12 items-center justify-center gap-3 rounded-full border-[3px] px-5 font-mono text-xs font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--fg)] motion-safe:transition-transform motion-safe:duration-200 motion-safe:active:scale-[0.98] ${
        isLight
          ? "border-[#405735] bg-[#405735] text-[#fffbed]"
          : "border-[#e4e0ee] bg-[#100e16] text-[#faf8ff]"
      }`}
    >
      <span>{label}</span>
      <ArrowUpRight aria-hidden="true" className="h-4 w-4 motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover/archive:translate-x-0.5 motion-safe:group-hover/archive:-translate-y-0.5" />
    </Link>
  );

  return (
    <div ref={ref} data-native-cursor className="grid h-20 w-[236px] place-items-center self-start rounded-full lg:self-end focus-within:ring-2 focus-within:ring-[var(--accent)]">
      {enabled && nearby ? (
        <Suspense fallback={fallback}>
          {isLight ? (
            <Velour link="/projects" text={label} font={font} fabric="#465e38" textColor="#fffbe9"
              buttonWidth={194} buttonHeight={50} radius={25} drift={0} background="transparent"
              response={{ bulge: 2, wobble: 2, press: 3, release: 0.4 }}
              advanced={{ wrinkles: 55, sheen: 56 }} />
          ) : (
            <Venom href="/projects" label={label} font={{ ...font, minWidth: 194, justifyContent: "center" }} background="#e6e2ef" gooColor="#100e16"
              size={50} reach={32} strands={5} cursor="native" autoplay={false}
              advanced={{ sense: 52, lingerMs: 180, release: 65, drops: 0 }}
              style={{ minWidth: 0, minHeight: 0, borderRadius: 99 }} />
          )}
        </Suspense>
      ) : fallback}
    </div>
  );
}
