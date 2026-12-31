/** Finished moments that would only flicker if they ran backwards. */
const skip = new Set(["art-gone", "art-flash", "art-lock", "art-find", "art-step", "art-press"]);

/** Seconds of building at the start of every drawing, before its story. */
const build = 0.8;

/**
 * Takes a drawing apart: its entrance backwards, last piece first, in about half a second.
 * It starts from wherever each piece is now, so leaving halfway through never jumps.
 * Returns how long that takes, in milliseconds.
 */
export function leave(el: Element): number {
  const all = el.getAnimations({ subtree: true }).filter((a): a is CSSAnimation => a instanceof CSSAnimation);
  const parts = all.map((a) => {
    const { delay = 0, duration, iterations = 1 } = a.effect!.getTiming();
    return { a, start: delay, length: Number(duration), loops: iterations, now: Number(a.currentTime ?? 0) };
  });
  const once = parts.filter((p) => p.loops === 1 && !skip.has(p.a.animationName));
  if (!once.length) return 0;

  // The story is squeezed hard, the building less, so the last pieces still read.
  const knee = build * 1000;
  const end = Math.max(...once.map((p) => p.start + p.length));
  const squeeze = (t: number) => (t <= knee ? t * 0.34 : knee * 0.34 + ((Math.min(t, end) - knee) / Math.max(1, end - knee)) * 300);
  // A finished piece stops counting, so the clock is whichever has run longest.
  const now = squeeze(Math.max(...parts.map((p) => p.now)));

  const plan = once
    .filter((p) => p.now > p.start)
    .map((p) => {
      const quick = (p.a.effect as KeyframeEffect).target!.classList.contains("quick");
      const length = Math.max(quick ? 110 : 180, squeeze(p.start + p.length) - squeeze(p.start));
      const done = Math.min(1, (p.now - p.start) / p.length);
      const start = done < 0.999 ? now - done * length : Math.min(squeeze(p.start + p.length), now) - length;
      return { a: p.a, start, length };
    });
  const shift = Math.max(0, ...plan.map((p) => -p.start));
  const total = now + shift;

  for (const p of parts) {
    // Pieces that never arrived stay away.
    p.a.pause();
    if (p.loops === 1 && !skip.has(p.a.animationName)) continue;
    // Steam and hearts fade out. A part of the picture that only sways, like an arm, leaves with the rest.
    const target = (p.a.effect as KeyframeEffect).target!;
    if (p.loops !== Infinity || !target.classList.contains("leaves")) continue;
    const fade = target.animate({ opacity: [getComputedStyle(target).opacity, "0"] }, { duration: 140, fill: "forwards" });
    // Let go once the drawing is away, or the part would still be hidden the next time it plays.
    setTimeout(() => fade.cancel(), total + 60);
  }
  for (const p of plan) {
    const delay = p.start + shift;
    // Every piece ends at the same moment; otherwise a browser starts each from its own end, all at once.
    p.a.effect!.updateTiming({ delay, duration: p.length, endDelay: Math.max(0, total - delay - p.length) });
    p.a.currentTime = total;
    p.a.playbackRate = -1;
    p.a.play();
  }
  return total;
}
