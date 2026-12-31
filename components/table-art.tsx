import { useId, type ReactNode } from "react";
import { armchair, her, him, shell, table } from "@/lib/cafe-shapes";
import { M, settle } from "./art-motion";

/* Events: one empty table slides past another, faster and faster, and the last one is full. */

const P = ({ c, d }: { c: string; d: string }) => <path className={c} d={d} />;

function Armchair({ lit }: { lit?: boolean }) {
  return (
    <>
      <P c={lit ? "c-dark" : "c-plain2"} d={armchair.legs} />
      <P c={lit ? "c-chair" : "c-plain2"} d={armchair.back} /><P c={lit ? "c-mid" : "c-ground"} d={armchair.face} /><P c={lit ? "c-mid" : "c-ground"} d={armchair.seat} />
    </>
  );
}

function Shell({ lit }: { lit?: boolean }) {
  return (
    <>
      <P c={lit ? "c-chair" : "c-plain2"} d={shell.shell} /><P c={lit ? "c-mid" : "c-ground"} d={shell.face} />
      <P c={lit ? "c-pink" : "c-mid"} d={shell.rim} /><P c={lit ? "c-dark" : "c-plain2"} d={shell.legs} />
    </>
  );
}

function Table({ lit }: { lit?: boolean }) {
  return <><P c={lit ? "c-dark" : "c-mid"} d={table.legs} /><P c={lit ? "c-white" : "c-pink"} d={table.top} /></>;
}

const arch = "M50 801V345A410 410 0 0 1 870 345V801Z";

/** A table nobody booked. The first one builds itself piece by piece. */
function Empty({ first }: { first?: boolean }) {
  const parts: [string, ReactNode, number][] = [
    ["arch", <P key="p" c="c-plain" d={arch} />, 0],
    ["armchair", <Armchair key="p" />, 0.2],
    ["shell", <g key="p"><P c="c-plain2" d={shell.in} /><Shell /></g>, 0.28],
    ["table", <Table key="p" />, 0.1],
  ];
  return parts.map(([name, part, d], i) => first
    ? <M base key={name} k={i ? "art-build" : "art-up"} d={d} t={0.55} o={i ? "center" : "bottom"}>{part}</M>
    : <g key={name}>{part}</g>);
}

/*
 * The table stops, they do not: bodies carry on to the left, then come back. Whatever is
 * further from the chair moves more and later, so it runs hip, head, hair.
 */
const herHead = { k: "art-inertia", d: 2.2, t: 1.7, pivot: [204, 232], r: -8 } as const;
const herHair = { k: "art-inertia", d: 2.32, t: 1.9, pivot: [194, 84], r: 6 } as const;
const hisBody = { k: "art-inertia", d: 2.13, t: 1.6, pivot: [770, 420], r: -4.5 } as const;
const hisArms = { k: "art-inertia", d: 2.13, t: 1.6, x: -9.5 } as const;
const hisHead = { k: "art-inertia", d: 2.23, t: 1.75, pivot: [640, 128], r: -8 } as const;

function Full() {
  return (
    <>
      <P c="c-plain" d={arch} />
      <M k="art-in" d={2.25} t={0.6} e="ease-out"><P c="c-action" d={arch} /></M>
      <Armchair lit />

      <P c="c-dark" d={her.shoe} />
      <M {...herHead}><M {...herHair}><P c="c-hair" d={her.hair} /></M></M>
      <P c="c-dress" d={her.dress} />
      <P c="c-ink" d={her.hem} /><P c="c-skin1b" d={her.leg2} /><P c="c-skin" d={her.leg} />
      <P c="c-skin" d={her.arm2} /><P c="c-mid" d={her.crease} /><P c="c-ink" d={her.sleeve2} />
      <M {...herHead}><P c="c-skin" d={her.neck} /><P c="c-skin1b" d={her.chin} /><P c="c-skin" d={her.face} /></M>
      <P c="c-white" d={her.mug} /><P c="c-skin" d={her.arm} /><P c="c-mid" d={her.fingers} /><P c="c-dress" d={her.sleeve} />

      <P c="c-chair" d={shell.in} />
      <P c="c-skin3" d={him.ankle2} /><P c="c-pink2" d={him.shoe2} /><P c="c-dark" d={him.pants2} /><P c="c-ink" d={him.pants} />
      <P c="c-white" d={him.shoe} /><P c="c-skin3" d={him.ankle} /><P c="c-ink" d={him.cuff} />
      <Table lit />

      {/* His arms rest on the table, so they slide along it while his body leans. */}
      <M {...hisArms}>
        <M k="art-drink" d={4.15} t={5.2} e="ease-in-out" pivot={[512, 340]} n="infinite">
          <M k="art-inertia" d={2.27} t={1.7} pivot={[512, 340]} r={-7}><P c="c-white" d={him.mug} /><P c="c-skin3" d={him.forearm} /></M>
        </M>
        <P c="c-skin3" d={him.upperarm} /><P c="c-skin3b" d={him.arm2shade} />
      </M>
      <M {...hisBody}><P c="c-pink2" d={him.sleeve2} /></M>
      <M {...hisArms}><P c="c-skin3" d={him.arm} /><P c="c-skin3b" d={him.armshade} /></M>
      <M {...hisBody}>
        <P c="c-skin3" d={him.neck} /><P c="c-skin3b" d={him.neckshade} />
        <P c="c-white" d={him.shirt} /><P c="c-pink" d={him.fold} />
        <M {...hisHead}><P c="c-skin3" d={him.face} /><P c="c-hair" d={him.hair} /></M>
      </M>
      <Shell lit />
    </>
  );
}

/** How much each passing table is smeared. The middle ones go by at full speed. */
const smear = [0, 0, 18, 60, 110, 90, 36, 10];
const gap = 920;
const run = smear.length * gap;

export function TableArt() {
  const id = useId();
  const place = (x: number) => `translate(${x + 32} 65.2) scale(.8)`;
  return (
    <>
      <defs>
        {[...new Set(smear)].filter(Boolean).map((s) => (
          <filter key={s} id={`${id}${s}`} x="-40%" width="180%" y="0" height="100%" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation={`${s} 0`} /></filter>
        ))}
      </defs>
      <M k="art-from" d={0.3} t={2.5} e="cubic-bezier(.5, 0, .32, 1)" x={run}>
        {smear.map((s, i) => (
          <g key={i} transform={place(i * gap - run)} filter={s ? `url(#${id}${s})` : undefined}><Empty first={i === 0} /></g>
        ))}
        <g transform={place(gap)}><Empty /></g>
        <g transform={place(0)}><Full /></g>
      </M>
      <M base k="art-wide" d={0} t={0.6} e={settle}><rect className="c-ground" x="-800" y="706" width="2400" height="7" /></M>
    </>
  );
}
