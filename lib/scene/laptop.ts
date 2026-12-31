import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Display, paint, panel } from "./models";

/*
 * A slim 15-inch aluminium notebook, modelled for this site from published
 * dimensions (34.04 x 23.76 x 1.15 cm). 1 unit = 10 cm.
 */
const W = 3.404;
const D = 2.376;
const LID = 2.336;
const LID_T = 0.033;
const R = 0.135;
/** Brings the real size down to the size the scene is framed for. */
const SCALE = 0.9;

type Ring = [number, number][];

/** Outline of a rounded rectangle, with extra points along the bottom edge for the finger scoop. */
function outline(w: number, h: number, top: number, bottom: number): Ring {
  const x = w / 2;
  const y = h / 2;
  const pts: Ring = [];
  const arc = (cx: number, cy: number, r: number, from: number) => {
    for (let i = 0; i <= 14; i++) {
      const a = from + (i / 14) * (Math.PI / 2);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
  };
  arc(x - bottom, -y + bottom, bottom, -Math.PI / 2);
  arc(x - top, y - top, top, 0);
  arc(-x + top, y - top, top, Math.PI / 2);
  arc(-x + bottom, -y + bottom, bottom, Math.PI);
  const n = 90;
  for (let i = 1; i < n; i++) pts.push([-x + bottom + ((w - bottom * 2) * i) / n, -y]);
  return pts;
}

/** Skins a stack of outlines. Each step is [inset, height]; flat caps close both ends. */
function loft(
  w: number,
  h: number,
  top: number,
  bottom: number,
  steps: [number, number][],
  shape?: (p: [number, number], z: number) => [number, number],
) {
  const rings = steps.map(([inset, z]) => {
    const ring = outline(w - inset * 2, h - inset * 2, Math.max(0.004, top - inset), Math.max(0.004, bottom - inset));
    return (shape ? ring.map((p) => shape(p, z)) : ring).map(([x, y]) => new THREE.Vector3(x, y, z));
  });
  const n = rings[0].length;
  const pos: number[] = [];
  const index: number[] = [];
  for (const ring of rings) for (const v of ring) pos.push(v.x, v.y, v.z);
  for (let r = 0; r < rings.length - 1; r++)
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const [a, b, c, d] = [r * n + i, r * n + j, (r + 1) * n + i, (r + 1) * n + j];
      index.push(a, c, b, b, c, d);
    }
  const skin = new THREE.BufferGeometry();
  skin.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  skin.setIndex(index);
  skin.computeVertexNormals();
  const cap = (ring: THREE.Vector3[], up: boolean) => {
    const g = new THREE.ShapeGeometry(new THREE.Shape(ring.map((v) => new THREE.Vector2(v.x, v.y))));
    if (!up) g.rotateX(Math.PI).scale(1, -1, 1).index!.array.reverse();
    g.translate(0, 0, ring[0].z);
    return g;
  };
  return { skin, top: cap(rings[0], true), bottom: cap(rings[rings.length - 1], false) };
}

/* Keyboard: [bottom label, width, top label] */
type Key = [string, number, string?];
const pairs = (s: string): Key[] => s.split(" ").map((p) => [p[1], 1, p[0]]);
const letters = (s: string): Key[] => s.split("").map((c) => [c, 1]);
const ROWS: Key[][] = [
  [["esc", 1.5], ...Array.from({ length: 12 }, (_, i): Key => [`F${i + 1}`, 1, "icon"]), ["touch", 1]],
  [...pairs("~` !1 @2 #3 $4 %5 ^6 &7 *8 (9 )0 _- +="), ["delete", 1.5]],
  [["tab", 1.5], ...letters("QWERTYUIOP"), ...pairs("{[ }] |\\")],
  [["caps lock", 1.75], ...letters("ASDFGHJKL"), ...pairs(":; \"'"), ["return", 1.75]],
  [["shift", 2.25], ...letters("ZXCVBNM"), ...pairs("<, >. ?/"), ["shift ", 2.25]],
  [["fn", 1], ["control", 1, "⌃"], ["option", 1, "⌥"], ["command", 1.25, "⌘"], ["space", 5], ["command ", 1.25, "⌘"], ["option ", 1, "⌥"]],
];

function drawIcon(c: CanvasRenderingContext2D, i: number, x: number, y: number) {
  c.save();
  c.translate(x, y);
  c.lineWidth = 3;
  c.strokeStyle = c.fillStyle;
  const tri = (dx: number, dir: number) => {
    c.beginPath();
    c.moveTo(dx - 7 * dir, -9);
    c.lineTo(dx + 7 * dir, 0);
    c.lineTo(dx - 7 * dir, 9);
    c.fill();
  };
  const ring = (r: number, rays = 0) => {
    c.beginPath();
    c.arc(0, 0, r, 0, 7);
    c.stroke();
    for (let k = 0; k < rays; k++) {
      const a = (k / rays) * Math.PI * 2;
      c.beginPath();
      c.moveTo(Math.cos(a) * (r + 4), Math.sin(a) * (r + 4));
      c.lineTo(Math.cos(a) * (r + 8), Math.sin(a) * (r + 8));
      c.stroke();
    }
  };
  if (i === 0) ring(4, 8);
  else if (i === 1) ring(7, 8);
  else if (i === 2) {
    c.strokeRect(-14, -9, 17, 18);
    c.strokeRect(7, -9, 8, 18);
  } else if (i === 3) {
    c.translate(-3, -3);
    ring(8);
    c.beginPath();
    c.moveTo(6, 6);
    c.lineTo(14, 14);
    c.stroke();
  } else if (i === 4) {
    c.beginPath();
    c.roundRect(-5, -12, 10, 17, 5);
    c.stroke();
    c.beginPath();
    c.moveTo(0, 8);
    c.lineTo(0, 13);
    c.stroke();
  } else if (i === 5) {
    c.beginPath();
    c.arc(0, 0, 10, 0.6, 5);
    c.arc(6, -4, 8, 4.4, 1.2, true);
    c.fill();
  } else if (i === 6) {
    tri(-7, -1);
    tri(7, -1);
  } else if (i === 7) {
    tri(-6, 1);
    c.fillRect(5, -9, 4, 18);
    c.fillRect(12, -9, 4, 18);
  } else if (i === 8) {
    tri(-7, 1);
    tri(7, 1);
  } else {
    c.fillRect(-13, -4, 6, 8);
    tri(-6, -1);
    for (let k = 0; k < i - 9; k++) {
      c.beginPath();
      c.arc(-2, 0, 8 + k * 6, -0.7, 0.7);
      c.stroke();
    }
  }
  c.restore();
}

export function makeLaptop(icon: THREE.Texture) {
  const group = new THREE.Group();
  const body = new THREE.Group();
  body.scale.setScalar(SCALE);
  group.add(body);

  const metal = new THREE.MeshStandardMaterial({ color: 0xcfd0d3, metalness: 1, roughness: 0.36 });
  const edge = new THREE.MeshStandardMaterial({ color: 0xdcdde0, metalness: 1, roughness: 0.26 });
  const black = new THREE.MeshBasicMaterial({ color: 0x030304 });
  const add = (parent: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material) => {
    const mesh = new THREE.Mesh(g, m);
    parent.add(mesh);
    return mesh;
  };

  /* ---- Base: crisp top edge, softly curved underside, scooped front lip ---- */
  const curve: [number, number][] = [[0.005, 0], [0.0015, -0.0015], [0, -0.005], [0, -0.02], [0, -0.038]];
  for (let i = 1; i <= 10; i++) {
    const a = (i / 10) * (Math.PI / 2);
    curve.push([0.055 * (1 - Math.cos(a)), -0.038 - 0.036 * Math.sin(a)]);
  }
  const scoop = (p: [number, number], z: number): [number, number] => {
    if (p[1] > -D / 2 + 0.1) return p;
    const side = THREE.MathUtils.clamp((0.315 - Math.abs(p[0])) / 0.05, 0, 1);
    const depth = THREE.MathUtils.clamp(1 + z / 0.05, 0, 1);
    return [p[0], p[1] + 0.022 * side * side * (3 - 2 * side) * Math.sqrt(depth)];
  };
  const shell = loft(W, D, R, R, curve, scoop);
  const base = new THREE.Group();
  base.rotation.x = -Math.PI / 2;
  base.position.z = D / 2;
  add(base, shell.skin, edge);
  add(base, shell.top, metal);
  add(base, shell.bottom, metal);
  body.add(base);

  const flat = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => {
    const mesh = add(body, g, m);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y, z);
    return mesh;
  };

  for (const x of [-1, 1])
    for (const z of [0.28, D - 0.28]) {
      const foot = add(body, new THREE.CylinderGeometry(0.1, 0.09, 0.016, 40), black);
      foot.position.set(x * (W / 2 - 0.34), -0.079, z);
    }

  /* ---- Keyboard ---- */
  const kw = 2.79;
  const U = kw / 14.5;
  const V = 0.19;
  const kh = V * 6;
  const kz = 0.24;
  flat(panel(kw + 0.028, kh + 0.028, 0.04), black, 0, 0.0008, kz + kh / 2);

  const keyMat = new THREE.MeshStandardMaterial({ color: 0x101012, metalness: 0, roughness: 0.48 });
  const caps = new Map<string, { w: number; h: number; at: [number, number][] }>();
  const cap = (x: number, z: number, w: number, h: number) => {
    const id = `${w.toFixed(3)}x${h.toFixed(3)}`;
    const entry = caps.get(id) ?? { w, h, at: [] };
    entry.at.push([x, z]);
    caps.set(id, entry);
  };
  const gap = 0.02;
  ROWS.forEach((row, r) => {
    let x = -kw / 2;
    for (const [, w] of row) {
      cap(x + (w * U) / 2, kz + (r + 0.5) * V, w * U - gap, V - gap);
      x += w * U;
    }
  });
  // Arrow keys: half height, in an upside-down T
  const half = (V - gap) / 2 - 0.003;
  const ax = kw / 2 - U * 3;
  const low = kz + 6 * V - gap / 2 - half / 2;
  const high = kz + 5 * V + gap / 2 + half / 2;
  for (let i = 0; i < 3; i++) cap(ax + U * (i + 0.5), low, U - gap, half);
  cap(ax + U * 1.5, high, U - gap, half);

  const m4 = new THREE.Matrix4();
  for (const { w, h, at } of caps.values()) {
    const keys = new THREE.InstancedMesh(new RoundedBoxGeometry(w, 0.024, h, 4, 0.0115), keyMat, at.length);
    at.forEach(([x, z], i) => keys.setMatrixAt(i, m4.makeTranslation(x, 0.006, z)));
    body.add(keys);
  }

  const px = 140;
  const legends = paint(Math.round(14.5 * px), 6 * px, (c) => {
    const font = (s: number, w = 500) => (c.font = `${w} ${s}px -apple-system, "SF Pro Text", "Helvetica Neue", Arial, sans-serif`);
    c.fillStyle = "#e6e6ea";
    c.textBaseline = "middle";
    ROWS.forEach((row, r) => {
      let x = 0;
      row.forEach(([label, w, top], i) => {
        const cx = (x + w / 2) * px;
        const cy = (r + 0.5) * px;
        const left = x * px + 20;
        const right = (x + w) * px - 20;
        c.textAlign = "center";
        const name = label.trim();
        if (name === "touch") {
          c.save();
          c.strokeStyle = "rgba(255,255,255,.16)";
          c.lineWidth = 4;
          c.beginPath();
          c.arc(cx, cy, 40, 0, 7);
          c.stroke();
          c.restore();
        } else if (top === "icon") {
          drawIcon(c, i - 1, cx, cy - 18);
          font(21);
          c.fillText(label, cx, cy + 32);
        } else if (name.length > 1 && name !== "space") {
          const onRight = label.endsWith(" ") || name === "delete" || name === "return" || (r === 5 && i > 0 && i < 4);
          font(24);
          c.textAlign = onRight ? "right" : "left";
          c.fillText(name, onRight ? right : left, cy + 36);
          if (top) {
            font(30);
            c.fillText(top, onRight ? right : left, cy - 28);
          }
        } else if (top) {
          font(36);
          c.fillText(top, cx, cy - 27);
          c.fillText(label, cx, cy + 27);
        } else if (name !== "space") {
          font(46);
          c.fillText(label, cx, cy + 2);
        }
        x += w;
      });
    });
    // Arrows
    const arrow = (cx: number, cy: number, turn: number) => {
      c.save();
      c.translate(cx, cy);
      c.rotate(turn);
      c.beginPath();
      c.moveTo(0, -9);
      c.lineTo(10, 8);
      c.lineTo(-10, 8);
      c.fill();
      c.restore();
    };
    const yLow = 5.74 * px;
    arrow(12 * px, yLow, -Math.PI / 2);
    arrow(13 * px, yLow, Math.PI);
    arrow(14 * px, yLow, Math.PI / 2);
    arrow(13 * px, 5.26 * px, 0);
  });
  flat(new THREE.PlaneGeometry(kw, kh), new THREE.MeshBasicMaterial({ map: legends, transparent: true, depthWrite: false }), 0, 0.0186, kz + kh / 2);

  /* ---- Trackpad ---- */
  const tw = 1.6;
  const tz = kz + kh + 0.05;
  const th = D - tz - 0.065;
  flat(panel(tw + 0.008, th + 0.008, 0.05), new THREE.MeshStandardMaterial({ color: 0x77797d, metalness: 1, roughness: 0.5 }), 0, 0.0007, tz + th / 2);
  flat(panel(tw, th, 0.046), new THREE.MeshStandardMaterial({ color: 0xc6c7ca, metalness: 0.9, roughness: 0.42 }), 0, 0.0014, tz + th / 2);

  /* ---- Ports ---- */
  const port = (side: number, z: number, w: number, h: number, r = h / 2) => {
    const rim = add(body, panel(w + 0.008, h + 0.008, r + 0.004), new THREE.MeshStandardMaterial({ color: 0x9a9b9f, metalness: 1, roughness: 0.3 }));
    const hole = add(body, panel(w, h, r), black);
    for (const [m, o] of [[rim, 0.0006], [hole, 0.0012]] as const) {
      m.rotation.y = (side * Math.PI) / 2;
      m.position.set(side * (W / 2 + o), -0.024, z);
    }
  };
  port(-1, 0.36, 0.19, 0.027); // charging
  port(-1, 0.6, 0.092, 0.027);
  port(-1, 0.78, 0.092, 0.027);
  port(1, 0.36, 0.034, 0.034); // headphones

  /* ---- Hinge ---- */
  const barrel = add(body, new THREE.CylinderGeometry(0.017, 0.017, W * 0.79, 28), black);
  barrel.rotation.z = Math.PI / 2;
  barrel.position.set(0, 0, 0.014);

  /* ---- Lid ---- */
  const lid = new THREE.Group();
  lid.position.set(0, 0.01, 0.01);
  const rim: [number, number][] = [[0.009, 0], [0.003, -0.002], [0, -0.008], [0, -LID_T + 0.012], [0.004, -LID_T + 0.004], [0.014, -LID_T]];
  const cover = loft(W, LID, R, 0.1, rim);
  const lidBody = new THREE.Group();
  lidBody.position.y = LID / 2;
  add(lidBody, cover.skin, edge);
  add(lidBody, cover.top, black);
  add(lidBody, cover.bottom, metal);
  lid.add(lidBody);

  const glass = add(lid, panel(W - 0.024, LID - 0.024, [R - 0.012, 0.088]), new THREE.MeshStandardMaterial({ color: 0x020203, roughness: 0.14, metalness: 0, envMapIntensity: 0.55 }));
  glass.position.set(0, LID / 2, 0.001);

  // Screen: a thin, even border, rounded corners and a small camera cut-out
  const sw = W - 0.088;
  const sh = LID - 0.1;
  const top = LID - 0.044;
  const display = new Display(sw, sh, 0.092);
  display.group.position.set(0, top - sh / 2, 0.0022);
  lid.add(display.group);
  const camera = add(lid, panel(0.118, 0.062, 0.031), new THREE.MeshBasicMaterial({ color: 0x000000 }));
  camera.position.set(0, top - 0.062, 0.0052);

  // Polished mark on the back
  const mark = add(lid, new THREE.PlaneGeometry(0.4, 0.4), new THREE.MeshStandardMaterial({ color: 0x0c0c0e, alphaMap: icon, transparent: true, metalness: 0.9, roughness: 0.12 }));
  mark.rotation.y = Math.PI;
  mark.position.set(0, LID / 2, -LID_T - 0.0012);
  body.add(lid);

  return {
    group,
    lid,
    display,
    depth: D * SCALE,
    setPower: (p: number) => display.setPower(p),
  };
}
