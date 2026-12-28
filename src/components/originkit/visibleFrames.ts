// Keep the shader and its clock alive across scrolls, with no frames offscreen.
export function visibleFrames(canvas: HTMLCanvasElement, render: FrameRequestCallback) {
  let raf = 0;
  let inView = false;
  let last = -Infinity;
  canvas.style.transition = "opacity 360ms ease-out";
  const frame = (time: number) => {
    raf = requestAnimationFrame(frame);
    // Avoid rendering the full viewport at 120/144 Hz on fast monitors.
    if (time - last < 1000 / 60 - 1) return;
    last = time;
    render(time);
    if (canvas.style.opacity !== "1") canvas.style.opacity = "1";
  };
  const sync = () => {
    cancelAnimationFrame(raf);
    if (inView && !document.hidden) raf = requestAnimationFrame(frame);
  };
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    sync();
  });
  observer.observe(canvas);
  document.addEventListener("visibilitychange", sync);
  return () => {
    cancelAnimationFrame(raf);
    observer.disconnect();
    document.removeEventListener("visibilitychange", sync);
  };
}
