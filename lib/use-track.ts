import { useEffect, useRef } from "react";

/**
 * Reports how far a tall section has been scrolled, 0 to 1, while its content holds still.
 * Goes slightly below 0 as the section arrives. Does nothing when motion is reduced.
 */
export function useTrack(report: (p: number) => void) {
  const track = useRef<HTMLDivElement>(null);
  const latest = useRef(report);
  useEffect(() => {
    latest.current = report;
  });
  useEffect(() => {
    const el = track.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.classList.add("live");
    let frame = 0;
    const draw = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      if (r.bottom < -innerHeight * 0.5 || r.top > innerHeight * 1.5) return;
      latest.current(Math.min(1, -r.top / (r.height - innerHeight)));
    };
    const queue = () => {
      frame ||= requestAnimationFrame(draw);
    };
    draw();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
      el.classList.remove("live");
    };
  }, []);
  return track;
}
