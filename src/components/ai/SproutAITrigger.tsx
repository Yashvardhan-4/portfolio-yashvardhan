"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "@/context/ThemeContext";
import { SproutTile } from "./SproutTile";

export function SproutAITrigger({ isOpen, onToggle }: { isOpen: boolean; onToggle: () => void }) {
  const { theme } = useTheme();
  const button = useRef<HTMLButtonElement>(null);
  const openedHere = useRef(false);
  useEffect(() => {
    if (isOpen || !openedHere.current) return;
    openedHere.current = false;
    button.current?.focus({ preventScroll: true });
  }, [isOpen]);

  if (isOpen) return null;
  return (
    <button ref={button} type="button" onClick={() => { openedHere.current = true; onToggle(); }}
      aria-label="Ask Sprout AI" aria-haspopup="dialog"
      data-native-cursor title="Ask Sprout (Ctrl+/)"
      className="sprout-launcher hidden lg:block fixed bottom-5 right-5 z-40 size-[76px] rounded-2xl shadow-xl ring-1 ring-[var(--border)] motion-safe:transition-transform motion-safe:duration-300 motion-safe:hover:scale-110 motion-safe:active:scale-95">
      <SproutTile dark={theme === "dark"} />
    </button>
  );
}

export default SproutAITrigger;
