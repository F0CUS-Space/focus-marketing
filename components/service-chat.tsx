"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Service } from "@/content/site";
import { leave } from "@/lib/leave";
import { ServiceArt, type ArtName } from "./service-art";

type Message = { from: "you" | "us"; topic: number; text: string; title?: boolean; art?: ArtName };

/** A message is sent once it reaches this far down the screen. Higher on small ones, so there is room to see it open. */
const line = () => (innerWidth < 1024 ? 0.6 : 0.66);

function Dots() {
  return <span className="dots" aria-hidden="true"><i /><i /><i /></span>;
}

/**
 * You say, we do. The chat types until you scroll far enough, then sends. On large
 * screens a drawing stays beside the chat and changes as each reply lands. On small ones
 * the drawings are sent in the chat.
 * Every message keeps its space, so nothing on the page jumps.
 * Without JavaScript or with reduced motion, the whole chat simply shows.
 */
export function ServiceChat({ topics, closing, head, foot }: { topics: Service[]; closing: string; head: ReactNode; foot: ReactNode }) {
  const root = useRef<HTMLOListElement>(null);
  const [live, setLive] = useState(false);
  const [sent, setSent] = useState(0);
  const [reading, setReading] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  const [playing, setPlaying] = useState(0);
  const [leaving, setLeaving] = useState(-1);
  const wanted = useRef(0);
  const busy = useRef(false);

  const messages: Message[] = topics.flatMap((t, topic): Message[] => [
    { from: "you", topic, text: t.says },
    { from: "us", topic, text: t.name, title: true },
    { from: "us", topic, text: t.description, art: t.art },
  ]);
  messages.push({ from: "us", topic: topics.length - 1, text: closing });
  const total = messages.length;

  useEffect(() => {
    const el = root.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setLive(true);
    const slots = [...el.children].slice(0, total);
    let count = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const check = () => {
      // Anything already high on the screen was sent long ago, so a fast scroll never finds it empty.
      let next = count;
      while (next < slots.length && slots[next].getBoundingClientRect().top < innerHeight * 0.4) next++;
      if (timer && next === count) return;
      clearTimeout(timer);
      timer = undefined;
      if (next < slots.length && slots[next].getBoundingClientRect().top < innerHeight * line()) next++;
      if (next === count) return;
      count = next;
      setSent(count);
      if (count === slots.length) return stop();
      // A short beat, so a fast scroll still reads as one message after another.
      timer = setTimeout(() => {
        timer = undefined;
        check();
      }, 650);
    };
    const stop = () => {
      removeEventListener("scroll", check);
      removeEventListener("resize", check);
      clearTimeout(timer);
    };
    addEventListener("scroll", check, { passive: true });
    addEventListener("resize", check);
    check();
    return stop;
  }, [total]);

  // Which service is being read, in both directions.
  useEffect(() => {
    const names = [...(root.current?.querySelectorAll(".msg-title") ?? [])];
    let frame = 0;
    const read = () => {
      frame = 0;
      setReading(Math.max(0, names.filter((n) => n.getBoundingClientRect().top < innerHeight * line()).length - 1));
    };
    const ask = () => {
      frame ||= requestAnimationFrame(read);
    };
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    ask();
    return () => {
      removeEventListener("scroll", ask);
      removeEventListener("resize", ask);
      cancelAnimationFrame(frame);
    };
  }, [topics.length]);

  // The picture changes as the reply lands, not before.
  const on = live ? Math.min(reading, Math.max(0, Math.floor((sent - 2) / 3))) : reading;

  // One drawing takes itself apart, then the next builds as the last pieces go.
  // Scrolling past several goes straight to the one being read.
  useEffect(() => {
    wanted.current = on;
    if (on === playing || busy.current) return;
    if (playing < 0) return setPlaying(on);
    const time = leave(stage.current!.children[playing]);
    if (!time) return setPlaying(on);
    busy.current = true;
    setTimeout(() => {
      const back = wanted.current === playing;
      setTimeout(() => {
        setLeaving(-1);
        if (back) {
          busy.current = false;
          setPlaying(-1);
        }
      }, time * 0.12);
      if (back) return;
      busy.current = false;
      setLeaving(playing);
      setPlaying(wanted.current);
    }, time * 0.88);
  }, [on, playing]);

  // Drawings hold still while nobody can see them.
  useEffect(() => {
    const watch = new IntersectionObserver((all) => setSeen(all.at(-1)!.isIntersecting), { threshold: 0.35 });
    watch.observe(stage.current!);
    return () => watch.disconnect();
  }, []);

  return (
    <div className="say-do">
      <div className="say">
        {head}
        <ol className={`chat ${live ? "live" : ""}`} ref={root}>
          {messages.map((m, i) => {
            const first = messages[i - 1]?.from !== m.from;
            const last = messages[i + 1]?.from !== m.from;
            return (
              <li key={i} className={`msg msg-${m.from} ${m.title ? "msg-title" : ""} ${first ? "first" : ""} ${last ? "last" : ""} ${i < sent ? "sent" : ""}`}>
                {first && <span className="who">{m.from === "us" ? "Focus Marketing" : "You"}</span>}
                <div className="slot">
                  <div className={`text ${m.title ? "text-title" : ""}`}>
                    {m.art && <div className="inline-art"><ServiceArt name={m.art} play={live && i < sent} /></div>}
                    {m.title ? <h3>{m.text}</h3> : <p>{m.text}</p>}
                  </div>
                  {live && (i === sent || i === sent - 1) && <Dots />}
                </div>
              </li>
            );
          })}
          <li className="msg msg-you first last ending" aria-hidden="true">
            <div className="slot">{(!live || sent === total) && <Dots />}</div>
          </li>
        </ol>
        {foot}
      </div>

      <div className="we-do">
        <div className={`stage ${seen ? "" : "held"}`} ref={stage}>
          {topics.map((t, i) => (
            <div key={t.name} className={`layer ${i === playing || i === leaving ? "on" : ""}`}>
              <ServiceArt name={t.art} play={live && (i === playing || i === leaving)} />
            </div>
          ))}
        </div>
        <nav aria-label="Services">
          <ul className="jump">
            {topics.map((t, i) => (
              <li key={t.name}>
                <button type="button" aria-current={i === on || undefined} onClick={() => root.current?.children[i * 3]?.scrollIntoView({ block: "start" })}>
                  {t.name}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
