"use client";

import dynamic from "next/dynamic";

const GlyphMeadow = dynamic(() => import("@/components/originkit/ui/glyph-meadow"), { ssr: false });
const CloudSky = dynamic(() => import("@/components/originkit/ui/cloud-sky"), { ssr: false });
const fit = { minHeight: 0, minWidth: 0 };

export function HeroBackdrop({ light, enabled }: { light: boolean; enabled: boolean }) {
  return (
    <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
      {light && (
        <div className="absolute inset-0 bg-gradient-to-b from-[#a8d8ed] to-[#f4eee5]">
          {enabled && (
            <CloudSky
              style={fit}
              background="#76bde7"
              baseColor="#e7f0ef"
              density={95}
              size={130}
              speed={27}
              clouds={{ softness: 155, cirrus: 45, shadow: 56 }}
              pointer={{ wind: 68, parallax: 48, damping: 36 }}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#f7f3ecca] via-[#f7f3ec60] to-transparent" />
        </div>
      )}
      <div className="absolute inset-0 bg-[linear-gradient(0deg,var(--bg)_3%,transparent_45%)]" />
      {enabled && (
        <div className="absolute inset-0 pointer-events-auto"
          style={{
            // Keep the foreground type and portrait clear as the taller blades sway.
            maskImage: [
              "radial-gradient(ellipse 35% 41% at 21% 44%, transparent 58%, #0002 72%, black)",
              "radial-gradient(ellipse 22% 40% at 77% 40%, #0003 40%, black)",
              "linear-gradient(transparent 5%, #0009 38%, black 65%, black 93%, transparent)",
            ].join(","),
            maskComposite: "intersect",
            filter: light ? "invert(1) hue-rotate(180deg) saturate(1.65) contrast(1.15)" : undefined,
          }}>
          <GlyphMeadow background="transparent" glyphSize={9} scale={70} wind={4}
            placement={{ y: 22, angle: 2 }} field={{ blades: 4, height: 6.5, flowers: 3, fireflies: 6 }}
            brushTarget="#hero"
            interaction={{ brush: true, reach: 3, strength: 0.35, tap: true, brushFloor: 0.76 }}
            colors={light
              ? { grass: "#33e293", tips: "#7fef94", flowers: "#ffa77b", fireflies: "#fabe83", sky: "#54867a" }
              : { grass: "#a065ff", tips: "#ddb3ff", flowers: "#ffafe3", fireflies: "#fbe0ff", sky: "#ac89ff" }}
            look={{ glow: light ? 3 : 5, shimmer: 3, stars: 4 }} advanced={{ maxDpr: 1 }}
            entrance={{ animate: true, duration: 1.65, delay: 0 }} />
        </div>
      )}
    </div>
  );
}
