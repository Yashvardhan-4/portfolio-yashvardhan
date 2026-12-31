"use client";

import { useState, useEffect } from "react";
import { ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { usePathname } from "next/navigation";
import { PaperFlight } from "./PaperFlight";
import "./navigation.css";

const links = [["work", "Work"], ["about", "Milestones"], ["contact", "Contact"]];

export function MinimalEditorialNav() {
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const home = usePathname() === "/";
  useEffect(() => {
    let previous: boolean | undefined;
    const sync = () => {
      const solid = window.scrollY > 25;
      if (solid !== previous) setScrolled(solid);
      previous = solid;
    };
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => window.removeEventListener("scroll", sync);
  }, []);
  return (
    <header className={`folio-nav${scrolled || menu || !home ? " solid" : ""}`}>
      <div className="nav-inside">
        <a className="wordmark" href="/#hero" aria-label="Yashvardhan Borude, home" onClick={() => setMenu(false)}>
          yb<span>.</span>
          <PaperFlight fly={home} />
        </a>
        <nav aria-label="Main" className={menu ? "menu-open" : ""} onClick={() => setMenu(false)}>
          {links.map(([id, label]) => <a key={id} href={"/#" + id}>{label}</a>)}
          <button type="button" onClick={() => window.dispatchEvent(new Event("open-resume-modal"))}>Résumé <ArrowUpRight size={14} /></button>
          <button type="button" className="md:hidden" onClick={() => window.dispatchEvent(new Event("open-sprout-ai"))}>Sprout AI</button>
        </nav>
        <div className="flex items-center gap-2">
          <button type="button" className="day-button" onClick={() => toggleTheme()}
            aria-label={`Switch to ${theme === "dark" ? "Petrichor Light Mode" : "Obsidian Dark Mode"}`}>
            <Sun size={19} /><Moon size={18} />
          </button>
          <button type="button" className="md:hidden p-3" aria-label={menu ? "Close menu" : "Open menu"}
            aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X size={20}/> : <Menu size={20}/>}</button>
        </div>
      </div>
    </header>
  );
}

export default MinimalEditorialNav;
