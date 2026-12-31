import { useId, type ReactNode } from "react";
import { M, travel } from "./art-motion";
import { TableArt } from "./table-art";

export type ArtName = "street" | "website" | "table" | "calendar" | "photo";

/**
 * Five drawings for the services, one per line in the chat. Each builds itself, plays its
 * story once, then rests with one quiet movement.
 * lib/leave.ts takes each apart again. What is drawn here is the finished picture; the movement
 * only says where each part comes from, so reduced motion and no JavaScript show it complete.
 */

/** The Focus mark, exactly as in public/logo, always one solid color. */
const mark = "M0 50A50 50 0 1 1 50 100H0Z";
const heart = "M0 7C-3-4-20-5-20 9C-20 21-6 29 0 35C6 29 20 21 20 9C20-5 3-4 0 7Z";

/* Brand: a street where every front looks the same, until one does not. */

function Front({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 250)`}>
      <rect className="c-plain" width="220" height="370" />
      <g className="c-dark">
        <rect x="32" y="40" width="62" height="84" /><rect x="126" y="40" width="62" height="84" />
        <rect x="24" y="228" width="104" height="104" /><rect x="146" y="228" width="50" height="142" />
      </g>
      <rect className="c-plain2" x="12" y="172" width="196" height="38" />
    </g>
  );
}

function Person({ x, from, d, body }: { x: number; from: number; d: number; body: string }) {
  return (
    <g transform={`translate(${x} 706)`}>
      <M k="art-from" d={d} t={2} e={travel} x={from}>
        <M k="art-step" d={d} t={0.25} e="ease-in-out" n="8">
          <circle className={body} cy="-88" r="15" />
          <path className={body} d="M-19 0V-46A19 19 0 0 1 19-46V0Z" />
        </M>
      </M>
    </g>
  );
}

function Street() {
  return (
    <g transform="translate(-80 -88) scale(1.2)">
      {[-654, -418, -182, 54, 290, 526, 762, 998, 1234].map((x, i) => (
        <M base key={x} k="art-up" d={Math.abs(i - 4) * 0.06} t={0.6} o="bottom"><Front x={x} /></M>
      ))}
      <M k="art-up" d={0.9} t={0.9} e={travel} o="bottom">
        <rect className="c-white" x="290" y="250" width="220" height="370" />
      </M>
      {[322, 416].map((x, i) => (
        <M key={x} k="art-up" d={1.45 + i * 0.08} o="bottom"><path className="c-action" d={`M${x} 374V321A31 31 0 0 1 ${x + 62} 321V374Z`} /></M>
      ))}
      <M k="art-up" d={1.55} o="bottom"><rect className="c-pink" x="314" y="470" width="104" height="112" /></M>
      <M k="art-up" d={1.63} o="bottom"><path className="c-action" d="M436 620V503A25 25 0 0 1 486 503V620Z" /><circle className="c-white" cx="475" cy="562" r="4" /></M>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <M key={i} k="art-down" d={1.75 + i * 0.06} o="top">
          <path className={i % 2 ? "c-pink" : "c-action"} d={`M${274 + i * 42} 412H${316 + i * 42}V460A21 21 0 0 1 ${274 + i * 42} 460Z`} />
        </M>
      ))}
      <M k="art-pop" d={2.15} t={0.8} o="0% 100%"><path className="c-white" transform="translate(345 126) scale(1.1)" d={mark} /></M>
      <M base k="art-wide" d={0} t={0.6}><rect className="c-ground" x="-800" y="620" width="2400" height="7" /></M>
      <Person x={228} from={-460} d={1.7} body="c-pink" />
      <Person x={176} from={-460} d={2} body="c-mid" />
      <Person x={562} from={460} d={1.85} body="c-white" />
      <Person x={612} from={460} d={2.2} body="c-pink" />
    </g>
  );
}

/* Website: last year's menu leaves, today's arrives, and someone books. */

function Website() {
  const rows = [
    { w: 170, sub: 120, dish: <><circle className="c-action" r="13" /><circle className="c-white" cx="4" cy="-3" r="4" /></> },
    { w: 140, sub: 150, dish: <path className="c-action" d="M-14 3H14A14 14 0 0 1-14 3ZM-9-1A9 9 0 0 1 9-1Z" /> },
    { w: 186, sub: 96, dish: <path className="c-action" d="M-12-12H12L2 1V10H8V14H-8V10H-2V1Z" /> },
  ];
  return (
    <>
      <M base k="art-build" d={0} t={0.55}><rect className="c-white" x="100" y="150" width="600" height="540" rx="30" /></M>
      <M base k="art-build" d={0.08} t={0.55}><path className="c-pink" d="M100 206V180A30 30 0 0 1 130 150H670A30 30 0 0 1 700 180V206Z" />
      <g className="c-mid"><circle cx="134" cy="178" r="7" /><circle cx="158" cy="178" r="7" /><circle cx="182" cy="178" r="7" /></g>
      <rect className="c-white" x="260" y="166" width="280" height="24" rx="12" /></M>
      <M base k="art-build" d={0.14} t={0.55}><text className="t-big c-ink" x="148" y="282">Menu</text></M>
      {rows.map((r, i) => (
        <g key={i} transform={`translate(148 ${322 + i * 84})`}>
          <M base k="art-build" d={0.18 + i * 0.05} t={0.5}>
            <M k="art-gone" d={0.8 + i * 0.1} t={0.5} e="cubic-bezier(.7, 0, .84, 0)" y={-26}>
            <g><rect className="c-old" y="8" width="230" height="14" rx="7" /><rect className="c-old" y="34" width="150" height="10" rx="5" /></g>
          </M>
          </M>
          <M k="art-from" d={1.3 + i * 0.12} t={0.8} y={40}>
            <M k="art-in" d={1.3 + i * 0.12} t={0.4} e="ease-out">
              <circle className="c-pink" cx="28" cy="26" r="28" />
              <g transform="translate(28 26)">{r.dish}</g>
              <rect className="c-ink" x="74" y="8" width={r.w} height="14" rx="7" />
              <rect className="c-mid" x="74" y="34" width={r.sub} height="10" rx="5" />
            </M>
          </M>
        </g>
      ))}
      <M base k="art-build" d={0.16} t={0.55}><rect className="c-pink" x="456" y="238" width="196" height="404" rx="24" /></M>
      <M k="art-up" d={1.5} t={0.9} e={travel} o="bottom"><rect className="c-action" x="456" y="238" width="196" height="404" rx="24" /></M>
      <g transform="translate(554 440)">
        <M k="art-pop" d={2} t={0.8}><circle className="c-white" r="76" /><circle className="c-pink" r="56" /></M>
        <M k="art-pop" d={2.12} t={0.8}><path className="c-action" d="M-40 6C-40-26 0-42 26-24C48-8 38 30 6 34C-20 38-40 28-40 6Z" /></M>
        <M k="art-pop" d={2.24} t={0.8}><g className="c-white"><circle cx="-14" cy="0" r="7" /><circle cx="10" cy="-12" r="7" /><circle cx="8" cy="14" r="7" /></g></M>
      </g>
      <g transform="translate(148 580)">
        <M base k="art-build" d={0.3} t={0.5}>
        <M k="art-press" d={3.35} t={0.45} e="ease-in-out">
          <rect className="c-ink" width="236" height="62" rx="31" />
          <M k="art-gone" d={3.55} t={0.2} e="ease-in"><text className="t-small c-white" x="118" y="39" textAnchor="middle">Book a table</text></M>
          <M k="art-in" d={3.7} t={0.4} e="ease-out">
            <path className="s-white" d="M58 32L68 42L86 22" /><text className="t-small c-white" x="104" y="39">Booked</text>
          </M>
        </M>
        </M>
      </g>
      <M k="art-in" d={2.1} t={0.2} e="ease-out">
      <M k="art-from" d={2.3} t={1.1} e={travel} x={330}>
        <M k="art-from" d={2.3} t={1.1} e="cubic-bezier(.3, 0, .2, 1)" y={150}>
          <M k="art-press" d={3.35} t={0.45} e="ease-in-out" o="0% 0%">
            <path className="cursor" transform="translate(22 12)" d="M346 616V662L357 652L365 670L374 666L366 648H381Z" />
          </M>
        </M>
      </M>
      </M>
    </>
  );
}

/* Social: two forgotten posts become a steady week, and one of them takes off. */

const posts = [0, 1, 2, 3].flatMap((row) => [1, 3, 4, 5].map((col) => ({ row, col })));
const glyphs = [
  <path key="glass" d="M-13-14H13L2 1V11H9V15H-9V11H-2V1Z" />,
  <path key="play" d="M-9-13L14 0L-9 13Z" />,
  <path key="bowl" d="M-16 1H16A16 14 0 0 1-16 1ZM-10-3A10 10 0 0 1 10-3Z" />,
];

function Calendar() {
  return (
    <>
      <M base k="art-build" d={0} t={0.55}><rect className="c-white" x="90" y="130" width="620" height="462" rx="32" /></M>
      <M base k="art-in" d={0.18} t={0.35} e="ease-out">{["M", "T", "W", "T", "F", "S", "S"].map((l, i) => <text key={i} className="t-day c-ink" x={160 + i * 80} y="190" textAnchor="middle">{l}</text>)}</M>
      {[0, 1, 2, 3].flatMap((r) => [0, 1, 2, 3, 4, 5, 6].map((c) => (
        <M base key={`${r}${c}`} k="art-pop" d={0.12 + (r + c) * 0.028} t={0.4}><rect className={(r === 0 && c === 0) || (r === 2 && c === 6) ? "c-mid" : "c-pink"} x={126 + c * 80} y={216 + r * 86} width="68" height="74" rx="16" /></M>
      )))}
      {posts.map(({ row, col }, i) => (
        <g key={i} transform={`translate(${160 + col * 80} ${253 + row * 86})`}>
          <M k="art-from" d={0.8 + i * 0.1} t={0.75} y={-46}>
            <M k="art-in" d={0.8 + i * 0.1} t={0.3} e="ease-out">
              <rect className={i % 3 === 1 ? "c-ink" : "c-action"} x="-34" y="-37" width="68" height="74" rx="16" />
              <g className="c-white">{glyphs[i % 3]}</g>
            </M>
          </M>
        </g>
      ))}
      <M k="art-pop" d={2.75} t={0.9} o="24% -4%">
        <rect className="c-shade" x="416" y="376" width="258" height="344" rx="30" />
        <rect className="c-white" x="416" y="362" width="258" height="344" rx="30" />
        <rect className="c-action" x="434" y="380" width="222" height="224" rx="18" />
        <circle className="c-ink" cx="545" cy="492" r="82" />
        <path className="c-pink" d="M492 436H598L551 498V538H573V550H517V538H539V498Z" />
        <path className="c-action" d="M509 452H581L545 494Z" />
        <circle className="c-white" cx="590" cy="434" r="15" />
      </M>
      <M k="art-in" d={3.3} t={0.5} e="ease-out"><rect className="c-pink" x="500" y="632" width="120" height="13" rx="6.5" /><rect className="c-pink" x="500" y="657" width="76" height="13" rx="6.5" /></M>
      <g transform="translate(462 634)"><M k="art-pop" d={3.5} t={0.7}><path className="c-action" d={heart} /></M></g>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${[728, 756, 738][i]} 640)`}>
          <M k="art-float" d={3.9 + i * 1.3} t={3.9} e="linear" n="infinite" x={[14, -12, 10][i]}>
            <path className={["c-white", "c-pink", "c-mid"][i]} d={heart} />
          </M>
        </g>
      ))}
    </>
  );
}

/* Photo: find the table, hold focus, press once, and the room looks like itself. */

function Photo() {
  const clip = useId();
  return (
    <>
      <M k="art-in" d={2.7} t={0.06} e="ease-out">
      <M k="art-from" d={2.75} t={1} e={travel} x={200}>
        <rect className="c-white" x="36" y="356" width="230" height="270" rx="20" />
        <rect className="c-mid" x="50" y="370" width="202" height="242" rx="10" />
        <path className="c-white" d="M78 414H150L120 460V536H138V548H90V536H108V460Z" /><path className="c-action" d="M90 426H138L114 456Z" />
      </M>
      <M k="art-from" d={2.87} t={1} e={travel} x={-200}>
        <rect className="c-white" x="534" y="176" width="230" height="270" rx="20" />
        <rect className="c-ink" x="548" y="190" width="202" height="242" rx="10" />
        <path className="s-pink" d="M684 193V262" /><circle className="c-white" cx="684" cy="306" r="12" /><path className="c-pink" d="M640 306A44 44 0 0 1 728 306Z" />
      </M>
      </M>
      <M k="art-pop-soft" d={2.2} t={0.7}><rect className="c-white" x="186" y="106" width="428" height="610" rx="28" /></M>
      <clipPath id={clip}><rect x="206" y="126" width="388" height="506" rx="14" /></clipPath>
      <M base k="art-build" d={0} t={0.55}>
      <g clipPath={`url(#${clip})`}>
        <rect className="c-action" x="206" y="126" width="388" height="506" />
        {/* The lamp comes down first, then it is switched on: the beam leaves it as wide as the shade
            and opens as it falls. Leaving, it is off before the lamp goes up. */}
        <M base quick k="art-in" d={0.9} t={1.15}><circle className="c-mid" cx="400" cy="300" r="150" opacity=".45" /></M>
        <M base quick k="art-beam" d={0.9} t={1.15}><M k="art-breathe" d={3.4} t={2.6} e="ease-in-out" n="infinite"><path className="c-pink" d="M352 268H448L560 500H240Z" opacity=".5" /></M></M>
        <M base k="art-from" d={0.28} t={0.55} y={-170}><path className="s-ink" d="M400 126V210" /><circle className="c-white" cx="400" cy="268" r="16" /><path className="c-ink" d="M340 268A60 60 0 0 1 460 268Z" /></M>
        <M base k="art-from" d={0.08} t={0.55} y={140}><rect className="c-ink" x="206" y="500" width="388" height="132" /></M>
        <M base k="art-from" d={0.18} t={0.6} y={240}>
        <ellipse className="c-white" cx="372" cy="512" rx="112" ry="24" /><ellipse className="c-pink" cx="372" cy="508" rx="84" ry="15" />
        <path className="c-ink" d="M306 504A66 58 0 0 1 438 504Z" /><path className="c-mid" d="M316 494C330 470 352 474 366 482C384 468 414 474 428 494Z" />
        <path className="c-white" d="M494 420H552L542 508H504Z" /><path className="c-mid" d="M496.9 446H549.1L542 508H504Z" /></M>
        {[346, 372, 398].map((x, i) => (
          <M key={x} k="art-steam" d={3.2 + i * 0.7} t={3} e="ease-in-out" n="infinite"><path className="s-steam" d={`M${x} 434C${x - 12} 420 ${x + 12} 406 ${x} 390`} /></M>
        ))}
        <M k="art-out" d={2.2} t={0.5} e="ease-out"><rect className="c-dull" x="206" y="126" width="388" height="506" /></M>
        <M k="art-flash" d={2.05} t={0.6} e="ease-out"><rect className="c-white" x="206" y="126" width="388" height="506" /></M>
      </g>
      </M>
      <M k="art-in" d={2.7} t={0.5} e="ease-out"><rect className="c-pink" x="206" y="656" width="150" height="14" rx="7" /><rect className="c-pink" x="206" y="680" width="92" height="12" rx="6" /></M>
      <M k="art-lock" d={0.4} t={1.7} e="linear">
        <path className="s-frame" d="M230 196V150H276M524 150H570V196M570 562V608H524M276 608H230V562" />
      </M>
      <M k="art-find" d={0.8} t={1.3} e="linear">
        <path className="s-focus" d="M312 462V440H334M410 440H432V462M432 520V542H410M334 542H312V520" />
      </M>
    </>
  );
}

const scenes: Record<ArtName, () => ReactNode> = { street: Street, website: Website, table: TableArt, calendar: Calendar, photo: Photo };

export function ServiceArt({ name, play }: { name: ArtName; play: boolean }) {
  const Scene = scenes[name];
  return (
    <svg className={`art ${play ? "play" : ""}`} viewBox="0 0 800 800" aria-hidden="true">
      <Scene />
    </svg>
  );
}
