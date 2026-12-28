import { useEffect, useRef } from "react";

// A small strip of animated type for devices too slow for the WebGL meadow.
// Glyphs are seeded once. Only this strip repaints, never the sky.
export function MeadowBreeze() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const hero = canvas?.closest("#hero");
    const g = canvas?.getContext("2d");
    if (!canvas || !g || !hero) return;
    let seed=318;
    const random = () => (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
    const blades = Array.from({ length: 1150 }, () => {
      const x=random(), depth=random(), offset=random()*6;
      return {x, y: .78 + depth*.34 - Math.pow(Math.abs(x*2-1),2)*.5, offset,
        flower:random()<.055, opacity:.3+random()*.7};
    });
    let frame=0, last=0, pointer=-1, visible=false;
    function paint(now:number) {
      frame=requestAnimationFrame(paint);
      if(now-last<40) return;
      last=now;
      const w=canvas!.width,h=canvas!.height;
      g!.clearRect(0,0,w,h);
      g!.font="10px monospace";
      g!.fillStyle="#fff4cc";
      for (const b of blades){
        const delta=(b.x-pointer)*25;
        const brush=delta*Math.exp(-delta*delta)*12;
        const wave=Math.sin(b.x*16+now*.0015+b.offset*.3)+brush*.2;
        g!.globalAlpha=b.opacity;
        const char=b.flower?"✳":wave>.4?"/":wave<-.4?"\\":"|";
        g!.fillText(char,b.x*w+wave*4,b.y*h+Math.sin(b.offset+now*.001)*3);
      }
    }
    function sync() {
      if (visible && !document.hidden) {
        if (!frame) frame=requestAnimationFrame(paint);
      } else {
        cancelAnimationFrame(frame);
        frame=0;
      }
    }
    const resize = new ResizeObserver(()=>{
      canvas.width=Math.min(1920,canvas.clientWidth);
      canvas.height=canvas.clientHeight;
    });
    const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting; sync()});
    const move=(e:Event)=>{pointer=(e as PointerEvent).clientX/innerWidth};
    const leave=()=>{pointer=-1};
    observer.observe(canvas);
    resize.observe(canvas);
    hero.addEventListener("pointermove",move);
    hero.addEventListener("pointerleave",leave);
    document.addEventListener("visibilitychange",sync);
    return ()=>{
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      hero.removeEventListener("pointermove",move);
      hero.removeEventListener("pointerleave",leave);
      document.removeEventListener("visibilitychange",sync);
    };
  },[]);
  return <canvas ref={ref} className="breeze" />;
}
