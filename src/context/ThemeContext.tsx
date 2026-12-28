"use client";

import { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";

export type Theme = "dark" | "light";
interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: (origin?: { x: number; y: number }) => void;
  isMounted: boolean;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: "dark",
  setTheme: () => {},
  toggleTheme: () => {},
  isMounted: false,
});

function applyTheme(next: Theme) {
  const root = document.documentElement;
  root.dataset.theme = next;
  root.classList.toggle("dark", next === "dark");
  root.classList.toggle("light", next === "light");
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, update] = useState<Theme>("dark");
  const [isMounted, setIsMounted] = useState(false);
  const current = useRef<Theme>("dark");

  useEffect(() => {
    // The layout script has already read the saved theme before first paint.
    current.current = document.documentElement.dataset.theme === "light" ? "light" : "dark";
    applyTheme(current.current);
    update(current.current);
    setIsMounted(true);
  }, []);

  const setTheme = useCallback((next: Theme) => {
    if (next === current.current) return;
    current.current = next;
    // All surfaces start their transitions on the same frame. CSS can reverse
    // a running transition when someone switches back before it finishes.
    applyTheme(next);
    update(next);
    try { localStorage.setItem("yashvardhan-theme", next); } catch {}
    window.dispatchEvent(new CustomEvent("theme-change", { detail: { theme: next } }));
    window.dispatchEvent(new CustomEvent("sprout-theme-flip", { detail: { theme: next } }));
  }, []);
  const toggleTheme = useCallback(() => {
    setTheme(current.current === "dark" ? "light" : "dark");
  }, [setTheme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme, isMounted }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
