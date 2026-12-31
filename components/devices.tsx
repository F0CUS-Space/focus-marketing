"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Cast } from "@/lib/scene/stage";

type Stage = Awaited<ReturnType<typeof import("@/lib/scene/stage").createStage>>;
export type { Cast };
/** Tells the scene how far through its scroll it is, 0 to 1. */
export type Move = React.RefObject<((p: number) => void) | null>;

/** Scenes are built one at a time. */
let queue: Promise<unknown> = Promise.resolve();

/** 3D laptops and phones. Built well before they are reached, with a plain screenshot if 3D isn't available. */
export function Devices({ cast, rest, move, alt, plain }: {
  cast: Cast;
  /** Where the scene stands when motion is reduced. */
  rest: number;
  move: Move;
  alt: string;
  plain: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  const latest = useRef(0);
  const first = useRef(cast);
  const [state, setState] = useState<"waiting" | "ready" | "failed">("waiting");

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) latest.current = rest;
    move.current = (p) => {
      latest.current = p;
      stage.current?.set(p);
    };
    let gone = false;
    const near = new IntersectionObserver(async (all) => {
      if (!all.some((e) => e.isIntersecting)) return;
      near.disconnect();
      try {
        const { createStage, idle } = await import("@/lib/scene/stage");
        const build = queue.then(async () => {
          await idle();
          return gone ? null : createStage(el, first.current, still);
        });
        queue = build.catch(() => {});
        const s = await build;
        if (!s) return;
        if (gone) return s.destroy();
        stage.current = s;
        s.set(latest.current);
        setState("ready");
      } catch {
        if (!gone) setState("failed");
      }
    }, { rootMargin: "800% 0px" });
    near.observe(el);
    return () => {
      gone = true;
      near.disconnect();
      move.current = null;
      stage.current?.destroy();
      stage.current = null;
    };
  }, [move, rest]);

  return (
    <div className="devices">
      {state === "failed" ? (
        <Image className="devices-plain" src={plain} alt={alt} width={1800} height={1125} sizes="70vw" />
      ) : (
        <canvas ref={canvas} className={state} role="img" aria-label={alt} />
      )}
    </div>
  );
}
