"use client";

import { useState } from "react";
import { ArrowDown } from "lucide-react";
import { SitePreloader } from "@/components/ui/SitePreloader";
import { HeroBackdrop } from "./HeroBackdrop";
import { TitleSignature } from "./TitleSignature";
import "@fontsource/cormorant-garamond/latin-600.css";
import "./scene.css";

export function MonumentalHero() {
  const [ready, setReady] = useState(false);
  return (
    <>
      <SitePreloader onReadyChange={setReady} />
      <section id="hero" tabIndex={-1} aria-labelledby="hero-name" data-chapter="" className={ready ? "landscape awake" : "landscape"}>
        <HeroBackdrop enabled={ready} />
        <div className="byline">
          <p className="location"><span />Open to internships<i />Pune, India</p>
          <h1 id="hero-name" className={ready ? "hero-title is-ready" : "hero-title"}>
            <span className="given-name">
              <span className="sr-only">Yashvardhan</span>
              <span aria-hidden="true">{"Yashvardhan".split("").map((letter, i) => (
                <span key={i} style={{ animationDelay: i * 42 + "ms" }}>{letter}</span>
              ))}</span>
            </span>{" "}<TitleSignature />
          </h1>
          <p className="role-line">I build web apps and train AI models.</p>
          <a href="#work" className="discover">View work <ArrowDown size={18} /></a>
        </div>
      </section>
    </>
  );
}

export default MonumentalHero;
