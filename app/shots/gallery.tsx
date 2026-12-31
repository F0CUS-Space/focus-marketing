"use client";

import { useEffect, useState } from "react";
import { takeShot } from "@/lib/scene/shot";
import { shots } from "./shots";

/** Takes every picture, one after another. Click one to save it. */
export function Gallery() {
  const [done, setDone] = useState<{ name: string; src: string }[]>([]);
  useEffect(() => {
    let stop = false;
    (async () => {
      for (const s of shots) {
        const src = await takeShot(s);
        if (stop) return;
        setDone((d) => [...d, { name: s.name, src }]);
      }
    })();
    return () => {
      stop = true;
      setDone([]);
    };
  }, []);
  return (
    <main className="wrap section studio" data-done={done.length === shots.length}>
      <h1 className="big">Shots</h1>
      <p>Click a picture to save it, then put it in public/work/screens.</p>
      <div className="shots-grid">
        {done.map((d) => (
          <a key={d.name} href={d.src} download={`${d.name}.webp`}>
            <img src={d.src} alt={d.name} />
          </a>
        ))}
      </div>
    </main>
  );
}
