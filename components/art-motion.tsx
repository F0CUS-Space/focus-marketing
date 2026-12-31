import type { CSSProperties, ReactNode } from "react";

/** Curves: things arrive and settle, or move from one place to another. */
export const settle = "cubic-bezier(.16, 1, .3, 1)";
export const travel = "cubic-bezier(.65, 0, .35, 1)";

/** Seconds given to building the drawing before its story starts. */
const lead = 0.45;

type Move = { k: string; base?: boolean; quick?: boolean; d: number; t?: number; e?: string; o?: string; pivot?: readonly [number, number]; x?: number; y?: number; r?: number; n?: string };

/** Keyframes that end with nothing on screen. */
const leaves = new Set(["art-gone", "art-out", "art-flash", "art-float", "art-steam", "art-lock", "art-find"]);

/**
 * A group that moves: keyframes, delay and length in seconds, curve, origin, distance, turn, repeats.
 * `base` parts build first. `pivot` turns around a point in the drawing, like a shoulder.
 * `quick` parts may leave faster than the rest, so they are gone before what they hang from moves.
 */
export function M({ k, base, quick, d, t = 0.7, e = settle, o = "center", pivot, x = 0, y = 0, r = 0, n = "1", children }: Move & { children: ReactNode }) {
  const style = {
    "--k": k, "--d": `${+(base ? d : d + lead).toFixed(3)}s`, "--t": `${t}s`, "--e": e, "--x": `${x}px`, "--y": `${y}px`, "--r": `${r}deg`, "--n": n,
    "--o": pivot ? `${pivot[0]}px ${pivot[1]}px` : o,
    ...(pivot && { transformBox: "view-box" }),
  } as CSSProperties;
  return <g className={`m${leaves.has(k) ? " leaves" : ""}${quick ? " quick" : ""}`} style={style}>{children}</g>;
}
