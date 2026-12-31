"use client";

import Link from "next/link";
import { useEffect, useRef, type CSSProperties } from "react";
import type { Project } from "@/content/site";
import { useTrack } from "@/lib/use-track";
import { Devices, type Cast } from "./devices";

/**
 * What the devices show as each part of the writing is centered, as moments in lib/scene/stage.ts.
 * `enter` is where they stand when the project first appears at the bottom of the screen.
 */
const moments = {
  pair: { enter: 0, guests: 0.17, team: 0.56, phone: 0.84 },
  turn: { enter: -0.12, phone: 0.14, guests: 0.54, team: 0.84 },
};

const clamp = (n: number) => Math.min(1, Math.max(0, n));

/**
 * Where a part of the writing is, `d` parts before (below 0) or after its moment. `low` is 1 at the
 * bottom of the screen and 0 in its place, `gone` is how far it has left, `seen` is its opacity.
 * It slows near its place so there is time to read, but never stops while you scroll.
 */
function rise(d: number, first: boolean) {
  if (d >= 0) return { low: 0, gone: clamp(d / 0.4), seen: 1 - clamp((d - 0.06) / 0.3) };
  // The first part arrives with the section itself, so it only brightens.
  if (first) return { low: 0, gone: 0, seen: clamp(1 + d * 0.9) };
  const u = clamp(1 + d);
  const up = u - (Math.sin(u * Math.PI * 2) / (Math.PI * 2)) * 0.6;
  return { low: 1 - up, gone: 0, seen: up ** 1.3 };
}

/**
 * One project, told by scrolling as a story: a guest plans a night, the team gets
 * ready for them, the guest comes back. The writing scrolls like the rest of the page while the devices stay
 * and act it out, so there is no part of the scroll where nothing moves. With reduced motion
 * all the writing shows at once beside a still picture.
 */
export function ProjectStory({ project: p }: { project: Project }) {
  const move = useRef<((n: number) => void) | null>(null);
  const parts = useRef<HTMLDivElement>(null);
  const { admin } = p.story;
  const steps = p.story.steps.filter((s) => admin || s.shows !== "team");
  const track = useTrack((n) => {
    const last = steps.length - 1;
    const at = n * last;
    const when = moments[p.story.sequence];
    const i = Math.min(last - 1, Math.max(0, Math.floor(at)));
    move.current?.(at < 0 ? when[steps[0].shows] + Math.max(-1, at) * (when[steps[0].shows] - when.enter) : when[steps[i].shows] + (at - i) * (when[steps[i + 1].shows] - when[steps[i].shows]));
    // Small screens: each part of the writing comes up from behind the devices.
    [...(parts.current?.children ?? [])].forEach((el, i) => {
      const { low, gone, seen } = rise(at - i, i === 0);
      const { style } = el as HTMLElement;
      style.setProperty("--low", low.toFixed(4));
      style.setProperty("--gone", gone.toFixed(4));
      style.setProperty("--seen", seen.toFixed(3));
      // Safari draws nearly invisible white text darker than what is behind it.
      el.classList.toggle("away", seen < 0.04);
    });
  });
  // Tells iPhone Safari which color to paint behind its bottom bar, see .edge in globals.css.
  const edge = useRef<HTMLElement>(null);
  useEffect(() => {
    const watch = new IntersectionObserver((all) => edge.current?.classList.toggle("on", all.at(-1)!.isIntersecting), { rootMargin: "-99% 0px 0px" });
    watch.observe(track.current!);
    return () => watch.disconnect();
  }, [track]);
  const cast: Cast = {
    kind: p.story.sequence,
    guest: `${p.story.laptop}-desktop.webp`,
    admin,
    phones: p.story.phones.map((x) => `${x}-phone.webp`),
  };

  return (
    <article className="track story" ref={track} style={{ "--parts": steps.length } as CSSProperties}>
      <div className={p.story.sequence === "pair" ? "pin studio-dark on-brand" : "pin studio"}>
        <Devices
          cast={cast}
          rest={0.57}
          move={move}
          alt={`The ${p.name} website on a laptop${admin ? ", its admin system on a second laptop," : ""} and the site on a phone`}
          plain={cast.guest}
        />
        <div className="wrap story-text">
          <h3>{p.name}</h3>
          <div className="steps" ref={parts}>
            {steps.map((s) => (
              <div key={s.title} className="step">
                <h4>{s.title}</h4>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
          <Link className="text-link" href={`/work/${p.slug}`} aria-label={`See the ${p.name} project`}>See the project</Link>
        </div>
      </div>
      <i className="edge" ref={edge} aria-hidden="true" />
    </article>
  );
}
