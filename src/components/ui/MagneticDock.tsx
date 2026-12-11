"use client";

import React, { useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform, MotionValue } from "framer-motion";

export interface DockActionItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  href?: string;
  external?: boolean;
  onClick?: () => void;
}

interface DockIconProps {
  item: DockActionItem;
  mouseX: MotionValue<number>;
}

function DockIcon({ item, mouseX }: DockIconProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);

  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const sizeSync = useTransform(distance, [-130, 0, 130], [40, 56, 40]);
  const size = useSpring(sizeSync, { mass: 0.15, stiffness: 220, damping: 16 });

  const innerContent = (
    <motion.div
      ref={ref}
      style={{ width: size, height: size }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative flex items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg)] text-[var(--fg-muted)] hover:text-[var(--accent)] hover:border-[var(--accent)] shadow-sm transition-colors cursor-pointer"
    >
      {hovered && (
        <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-md border border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] font-mono text-[10px] whitespace-nowrap shadow-md">
          {item.label}
        </span>
      )}
      {item.icon}
    </motion.div>
  );

  if (item.href) {
    return (
      <a
        href={item.href}
        target={item.external ? "_blank" : undefined}
        rel={item.external ? "noopener noreferrer" : undefined}
        aria-label={item.label}
      >
        {innerContent}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={item.onClick}
      aria-label={item.label}
      className="focus-visible:outline-none"
    >
      {innerContent}
    </button>
  );
}

export function MagneticDock({ items }: { items: DockActionItem[] }) {
  const mouseX = useMotionValue(Infinity);

  return (
    <div
      onMouseMove={(e) => mouseX.set(e.pageX)}
      onMouseLeave={() => mouseX.set(Infinity)}
      className="flex flex-wrap sm:flex-nowrap items-end justify-center gap-2 sm:gap-2.5 px-3 sm:px-4 py-2 rounded-2xl border border-[var(--border)] bg-[var(--surface-card)]/90 backdrop-blur-md shadow-lg"
    >
      {items.map((item) => (
        <DockIcon key={item.id} item={item} mouseX={mouseX} />
      ))}
    </div>
  );
}

export default MagneticDock;
