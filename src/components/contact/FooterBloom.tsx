"use client";

import { lazy, Suspense, type RefObject } from "react";
import { useInView } from "framer-motion";
import { useMaterialMotion } from "../originkit/useMaterialMotion";

const LightBloom = lazy(() => import("../originkit/ui/light-bloom"));

interface Props {
  target: RefObject<HTMLElement>;
  light: boolean;
}

export function FooterBloom({ target, light }: Props) {
  const nearby = useInView(target, { once: true, margin: "180px" });
  const enabled = useMaterialMotion();
  const background = light ? "#f5efeb" : "#000000";
  const baseColor = light ? "#659779" : "#7940cd";
  const accentColor = light ? "#fff4bf" : "#e5cfff";

  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[52%] [mask-image:linear-gradient(transparent,black_58%)]"
      style={{ background: `radial-gradient(ellipse at bottom, ${baseColor}, ${background} 75%)` }}>
      {nearby && enabled && (
        <Suspense fallback={null}>
          <LightBloom pointerTarget={target}
            background={background} baseColor={baseColor} accentColor={accentColor}
            speed={30} hover={58} light={{ rise: 74, spread: 96 }}
            shafts={{ count: 12, amount: 54, drift: 55 }} finish={{ grain: 7, vignette: 4 }}
            style={{ background: "transparent" }} />
        </Suspense>
      )}
    </span>
  );
}
