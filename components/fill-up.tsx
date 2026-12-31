"use client";

import { useEffect, useRef, useState } from "react";

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const part = (p: number, from: number, to: number) => clamp((p - from) / (to - from));

/** One wave, filled underneath, that repeats sideways. Painted into the word itself. */
const wave = (color: string) => {
  const points = Array.from({ length: 41 }, (_, i) => `${i * 5} ${(10 + Math.sin((i / 40) * Math.PI * 2) * 6.5 + Math.sin((i / 40) * Math.PI * 4 + 1) * 3.5).toFixed(2)}`);
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 20" preserveAspectRatio="none"><path fill="${color}" d="M${points.join("L")}V20H0Z"/></svg>`)}")`;
};

/**
 * The problem and the answer. The words "half empty" are half empty and fill as they arrive.
 * Then the color rises over the screen exactly as far as the page is scrolled, with the answer
 * under its surface. No part of the scroll is spent waiting.
 * Without JavaScript or with reduced motion, the two halves simply follow each other.
 */
export function FillUp() {
  const track = useRef<HTMLElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setLive(true);
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!live || !el) return;
    const [stage, word, front, answer, high, low] = [".fill-stage", ".fill-word", ".fill-front", ".fill-answer", ".edge-top", ".edge-low"].map((s) => el.querySelector<HTMLElement>(s)!);
    word.style.setProperty("--wave", wave(getComputedStyle(el).getPropertyValue("--action").trim()));
    let frame = 0;
    let shown = NaN;
    let chop = 0;
    let last = 0;

    /** Everything below a moving water line, in the pixels of a box `w` by `h`. */
    const below = (level: number, w: number, h: number, height: number, phase: number) => {
      const points = [];
      for (let i = 0; i <= 36; i++) {
        const x = i / 36;
        const y = level + height * (Math.sin(x * 7 + phase) * 0.65 + Math.sin(x * 12.5 - phase * 1.35) * 0.35);
        points.push(`${((x * 1.1 - 0.05) * w).toFixed(1)}px ${y.toFixed(1)}px`);
      }
      return `polygon(${points.join()}, ${w * 1.05}px ${h * 1.4}px, ${w * -0.05}px ${h * 1.4}px)`;
    };

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      // In screens: -1 as the section appears at the bottom, 0 as it fills the screen, 1 as it leaves.
      const target = Math.min(1.2, Math.max(-1.2, -el.getBoundingClientRect().top / stage.clientHeight));
      if (Number.isNaN(shown)) shown = target;
      // The surface keeps up with the scroll, and gets choppy when moved fast.
      const move = (target - shown) * (1 - Math.exp(-dt * 20));
      shown += move;
      chop += (Math.min(1, Math.abs(move / dt) * 0.8) - chop) * (1 - Math.exp(-dt * 4));

      const t = now / 1000;
      const W = stage.clientWidth;
      const H = stage.clientHeight;
      const h = word.offsetHeight;
      const line = parseFloat(getComputedStyle(word).fontSize);
      const rest = h > line * 1.6 ? 0.33 : 0.5; // on two lines, the water laps at the first
      const small = line * (0.075 + chop * 0.07);
      word.style.setProperty("--level", `${(h * rest + Math.sin(t * 1.3) * line * 0.018 - part(shown, -0.2, 0.36) * h * (rest + 0.18)).toFixed(2)}px`);
      word.style.setProperty("--swell", `${small.toFixed(2)}px`);
      word.style.setProperty("--drift", ((t * 0.32) % 1).toFixed(4));

      // One screen of scroll lifts the surface by one screen.
      const box = el.getBoundingClientRect();
      low.classList.toggle("on", shown > 0.14 && box.bottom > innerHeight);
      high.classList.toggle("on", shown > 0.97 && box.bottom > 0);
      const big = Math.min(H * 0.035, W * 0.03) * (0.7 + chop * 1.3);
      const reach = H + big * 2;
      front.style.clipPath = below(H + big - part(shown, 0, 0.9) * reach, W, H, big, t * 1.1);
      answer.style.clipPath = below(H + big - part(shown, 0.06, 1) * reach, W, H, big, t * 1.3 + 2);
    };

    const watch = new IntersectionObserver((all) => {
      cancelAnimationFrame(frame);
      if (!all.at(-1)!.isIntersecting) [high, low].forEach((e) => e.classList.remove("on"));
      // Several can arrive together; the last is the current one.
      if (all.at(-1)!.isIntersecting) frame = requestAnimationFrame(draw);
    }, { rootMargin: "120px 0px" }); // iPhones show a little of the page above the top of the screen
    watch.observe(el);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [live]);

  return (
    <section className={`fill ${live ? "live" : ""}`} ref={track} aria-label="What we do">
      <div className="fill-stage">
        <div className="fill-side">
          <p className="wrap">
            You&apos;re the best place in town, and you&apos;re still{" "}
            <strong className="fill-word">
              <span>half</span> <span>empty</span>
            </strong>{" "}
            on a Friday.
          </p>
        </div>
        <div className="fill-front" aria-hidden="true" />
        <div className="fill-side fill-answer">
          <p className="wrap">
            Nobody picks a place they&apos;ve never heard of. So we get you{" "}
            <strong className="fill-word"><span>talked</span> <span>about.</span></strong>
          </p>
        </div>
      </div>
      <i className="edge edge-top" aria-hidden="true" />
      <i className="edge edge-low" aria-hidden="true" />
    </section>
  );
}
