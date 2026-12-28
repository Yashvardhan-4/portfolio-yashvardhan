import { lazy, Suspense, useMemo } from "react";
import { DARK_PALETTE, LIGHT_PALETTE, SPROUT_FRAMES } from "../mascot/sprout-frames";
import { SproutPixelArt } from "../mascot/SproutPixelArt";
import { useMaterialMotion } from "../originkit/useMaterialMotion";

const PlushTile = lazy(() => import("../originkit/ui/plush-tile"));

// Feed the same pixel frame to the fur shader without a second artwork asset.
function sproutImage(p: typeof LIGHT_PALETTE) {
  const colors: Record<string, string> = {
    O: p.outline, B: p.body, S: p.bodyShade, H: p.bodyHighlight, L: p.leaves,
    G: p.leafHighlight, T: p.leafTip, P: p.blush, E: p.eyes, W: p.eyeShine, M: p.mouth,
  };
  const pixels = SPROUT_FRAMES.HAPPY.map((row, y) =>
    Array.from(row, (code, x) => colors[code]
      ? `<rect x="${x}" y="${y}" width="1" height="1" fill="${colors[code]}"/>`
      : "").join("")
  ).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="260" height="260" viewBox="0 0 26 26" shape-rendering="crispEdges">${pixels}</svg>`;
  return "data:image/svg+xml," + encodeURIComponent(svg);
}

export function SproutTile({ dark }: { dark: boolean }) {
  const enabled = useMaterialMotion();
  const palette = dark ? DARK_PALETTE : LIGHT_PALETTE;
  const image = useMemo(() => sproutImage(palette), [palette]);
  const fallback = <SproutPixelArt state="HAPPY" palette={palette} facing="right"
    pupilOffset={{ x: 0, y: 0 }} size={42} isDarkMode={dark} />;
  const background = dark ? "#21182f" : "#e5ebdd";
  return (
    <div data-native-cursor aria-hidden="true" className="grid h-full w-full shrink-0 place-items-center overflow-hidden rounded-2xl" style={{ background }}>
      {enabled ? (
        <Suspense fallback={fallback}>
          <PlushTile image={image} background={background} furColor={dark ? "#b5a0d5" : "#ccdfbe"}
            fur={{ length: 1.2, frizz: 2, density: 4, lift: 3 }}
            artwork={{ size: 94 }} breeze={2.4} entrance={{ animate: true, duration: .65, delay: 0 }}
            response={{ reach: 6, parallax: 6, strength: 5 }} />
        </Suspense>
      ) : fallback}
    </div>
  );
}
