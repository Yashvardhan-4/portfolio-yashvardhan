"use client";

import { useEffect, useRef } from "react";

// The mark follows document distance in both directions. The logo keeps its
// layout slot while the non-interactive paper folds travel above the page.
type Pose = [scroll: number, x: number, y: number, roll: number, size: number];
export function PaperFlight({ fly }: { fly: boolean }) {
  const slot = useRef<HTMLSpanElement>(null);
  const plane = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const start = slot.current;
    const wing = plane.current;
    const work = document.getElementById("work");
    const about = document.getElementById("about");
    const stamp = document.querySelector<HTMLElement>("[data-air-mail]");
    const hero = document.getElementById("hero");
    if (!fly || !start || !wing || !work || !about || !hero || !stamp) return;

    const media = matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
    let stops: Pose[] = [];
    let frame = 0;
    let left = 0, top = 0, height = 1;
    let lastY = window.scrollY, lastDrop = -1, nextDot = 0;
    const parallax = hero.querySelectorAll<HTMLElement>(".sky-day, .sky-night, .kites, .horizon-fade, .byline");
    const dots = start.querySelectorAll<HTMLElement>(".plane-trace");
    function travel() {
      frame = 0;
      if (!stops.length) return;
      const y = Math.max(0,window.scrollY);
      let i = 1;
      while (i < stops.length-1 && stops[i][0] < y) i++;
      const a = stops[i-1], b = stops[i];
      const t = Math.min(1, (y-a[0])/(b[0]-a[0]));
      const smooth = t*t*(3-2*t);
      const mix = (k: number, f = smooth) => a[k]+(b[k]-a[k])*f;
      const x = mix(1) - left;
      const dy = mix(2, i === stops.length - 1 ? t : t*.65+smooth*.35) - top;
      const bank = Math.sin(t*Math.PI) * Math.min(.55, Math.abs(b[1]-a[1])/600);
      wing!.style.transform = `translate3d(${x}px,${dy}px,0) rotate(${mix(3)}deg) scale(${mix(4)},${mix(4)*(1-bank)})`;
      // A short, fading trail only appears in flight. No permanent frame loop.
      if (dots.length && Math.abs(y-lastY) > 1 && Math.abs(b[1]-a[1]) > 100 && Math.abs(lastDrop-y) > 13) {
        const dot = dots[nextDot++ % dots.length];
        dot.style.transform = `translate(${x+16}px,${dy+16}px)`;
        dot.animate([{ opacity: .7 }, { opacity: 0 }], { duration: 380 });
        lastDrop = y;
      }
      if (y <= height || lastY <= height) {
        const progress = String(Math.min(1, y / height));
        parallax.forEach(node => node.style.setProperty("--travel", progress));
      }
      lastY = y;
    }
    function measure() {
      if (!media.matches) {
        wing!.style.removeProperty("transform");
        parallax.forEach(node => node.style.removeProperty("--travel"));
        stops = [];
        return;
      }
      const box = start!.getBoundingClientRect();
      left = box.left + box.width/2;
      top = box.top + box.height/2;
      const w = document.documentElement.clientWidth, h = innerHeight;
      const edge = Math.max(31,(w-1152)/4);
      const workY = work!.getBoundingClientRect().top+scrollY;
      height = workY;
      const honors = about!.getBoundingClientRect().top+scrollY;
      const post = stamp!.getBoundingClientRect();
      const landing = post.top+scrollY+post.height/2;
      const clear = Math.min(h*.19, 132);
      const base = Math.min(landing-h*.74, honors + about!.offsetHeight*.58);
      // Lift off, skim the mountain ridge, bank into the page margin,
      // then follow the project rows to the stamp on the postcard.
      stops = [
        [0,left,top,0,1],
        [workY*.26,w*.098,h*.38,54,1.5],
        [workY*.52,w*.67,h*.32,5,2.3],
        [workY*.65,w*.71,h*.18,-118,1.68],
        [workY-clear,edge,clear,-184,1],
        [workY+60,edge,h*.32,-231,.87],
        [honors-h*.67,edge,h*.68,-291,1.03],
        [honors-h*.39,w*.38,h*.393,-360,1.5],
        [honors-h*.14,w-edge,h*.16,-324,.91],
        [base,w-edge,Math.min(h*.71,landing-base-80),-246,1.12],
        [landing-h*.47,w*.45,h*.365,-153,1.53],
        [landing-h*.31,post.left-28,h*.31,-5,.96],
      ];
      // When the stamp is in reach, it and the plane scroll as one.
      stops.push([landing, post.left-28, 0,-5,.96]);
      travel();
    }
    const scroll = () => { if (!frame && stops.length) frame = requestAnimationFrame(travel); };
    const resize = new ResizeObserver(measure);
    [start,hero,work,about,stamp,document.body].forEach(node=>resize.observe(node));
    window.addEventListener("scroll",scroll,{passive:true});
    window.addEventListener("resize",measure);
    media.addEventListener("change", measure);
    measure();
    return () => {
      resize.disconnect();
      window.removeEventListener("scroll",scroll);
      window.removeEventListener("resize",measure);
      media.removeEventListener("change", measure);
      cancelAnimationFrame(frame);
    };
  }, [fly]);

  return (
    <span className="flight-slot" ref={slot} aria-hidden="true">
      {fly && Array.from({length: 12}, (_, i) => <i key={i} className="plane-trace" />)}
      <svg ref={plane} className="paper-wing" viewBox="0 0 48 48" fill="none">
        <path className="wing-back" d="M14 24 17 40 44 6Z"/>
        <path className="wing-fold" d="M17 40 21 28 44 6Z"/>
        <path className="wing-top" d="M1 16 44 6 14 25Z"/>
        <path className="wing-front" d="M18 28 44 6 32 40Z"/>
      </svg>
    </span>
  );
}
