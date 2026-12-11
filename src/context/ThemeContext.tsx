"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
  startTransition,
} from "react";

export type Theme = "dark" | "light";

export interface ThemeTransitionOrigin {
  x: number;
  y: number;
}

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: (origin?: ThemeTransitionOrigin) => void;
  isMounted: boolean;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: "dark",
  setTheme: () => {},
  toggleTheme: () => {},
  isMounted: false,
});

function applyDomTheme(next: Theme) {
  document.documentElement.setAttribute("data-theme", next);
  if (next === "light") {
    document.documentElement.classList.remove("dark");
    document.documentElement.classList.add("light");
  } else {
    document.documentElement.classList.remove("light");
    document.documentElement.classList.add("dark");
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("dark");
  const [isMounted, setIsMounted] = useState(false);
  const rippleElRef = useRef<HTMLDivElement | null>(null);
  const activeAnimRef = useRef<Animation | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("yashvardhan-theme") as Theme | null;
    const initialTheme: Theme =
      stored === "light" || stored === "dark"
        ? stored
        : ((document.documentElement.getAttribute("data-theme") as Theme | null) || "dark");

    setThemeState(initialTheme);
    applyDomTheme(initialTheme);
    setIsMounted(true);

    return () => {
      activeAnimRef.current?.cancel();
      rippleElRef.current?.remove();
    };
  }, []);

  const persistAndNotify = useCallback((newTheme: Theme) => {
    try {
      localStorage.setItem("yashvardhan-theme", newTheme);
      applyDomTheme(newTheme);
      window.dispatchEvent(new CustomEvent("theme-change", { detail: { theme: newTheme } }));
      window.dispatchEvent(new CustomEvent("sprout-theme-flip", { detail: { theme: newTheme } }));
    } catch {
      // Storage safety
    }
  }, []);

  const setTheme = useCallback(
    (newTheme: Theme) => {
      persistAndNotify(newTheme);
      startTransition(() => {
        setThemeState(newTheme);
      });
    },
    [persistAndNotify]
  );

  const toggleTheme = useCallback(
    (origin?: ThemeTransitionOrigin) => {
      const next: Theme = theme === "dark" ? "light" : "dark";
      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

      // Apply CSS tokens + localStorage immediately without blocking main thread
      persistAndNotify(next);

      // Pure GPU-composited radial ripple overlay (transform + opacity only, zero compositor snapshot stall)
      if (!prefersReducedMotion && typeof document !== "undefined") {
        activeAnimRef.current?.cancel();
        rippleElRef.current?.remove();

        const x = origin?.x ?? window.innerWidth * 0.85;
        const y = origin?.y ?? 36;
        const endRadius = Math.hypot(
          Math.max(x, window.innerWidth - x),
          Math.max(y, window.innerHeight - y)
        );
        const size = endRadius * 2;

        const ripple = document.createElement("div");
        ripple.setAttribute("aria-hidden", "true");
        ripple.style.position = "fixed";
        ripple.style.left = `${x - endRadius}px`;
        ripple.style.top = `${y - endRadius}px`;
        ripple.style.width = `${size}px`;
        ripple.style.height = `${size}px`;
        ripple.style.borderRadius = "9999px";
        ripple.style.pointerEvents = "none";
        ripple.style.zIndex = "9999";
        ripple.style.willChange = "transform, opacity";
        ripple.style.background =
          next === "light"
            ? "radial-gradient(circle, rgba(250, 248, 245, 0.42) 0%, rgba(45, 90, 66, 0.14) 55%, transparent 72%)"
            : "radial-gradient(circle, rgba(168, 85, 247, 0.22) 0%, rgba(5, 6, 10, 0.36) 55%, transparent 72%)";

        document.body.appendChild(ripple);
        rippleElRef.current = ripple;

        const anim = ripple.animate(
          [
            { transform: "scale(0)", opacity: 0.95 },
            { transform: "scale(1)", opacity: 0 },
          ],
          {
            duration: 460,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "forwards",
          }
        );
        activeAnimRef.current = anim;
        anim.onfinish = () => {
          ripple.remove();
          if (rippleElRef.current === ripple) rippleElRef.current = null;
          if (activeAnimRef.current === anim) activeAnimRef.current = null;
        };
      }

      // Defer React subtree updates cleanly so animation stays butter-smooth
      requestAnimationFrame(() => {
        startTransition(() => {
          setThemeState(next);
        });
      });
    },
    [theme, persistAndNotify]
  );

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme, isMounted }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
