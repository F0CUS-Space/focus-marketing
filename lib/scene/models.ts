import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

/* Units: 1 = 10 cm. Everything here is modelled for this site; no outside assets. */

function roundedShape(w: number, h: number, r: number | [number, number]) {
  const [top, bottom] = typeof r === "number" ? [r, r] : r;
  const x = w / 2;
  const y = h / 2;
  const s = new THREE.Shape();
  s.moveTo(-x + bottom, -y);
  s.lineTo(x - bottom, -y);
  s.absarc(x - bottom, -y + bottom, bottom, -Math.PI / 2, 0, false);
  s.lineTo(x, y - top);
  s.absarc(x - top, y - top, top, 0, Math.PI / 2, false);
  s.lineTo(-x + top, y);
  s.absarc(-x + top, y - top, top, Math.PI / 2, Math.PI, false);
  s.lineTo(-x, -y + bottom);
  s.absarc(-x + bottom, -y + bottom, bottom, Math.PI, Math.PI * 1.5, false);
  return s;
}

/** Flat rounded panel with UVs running 0 to 1 across it. */
export function panel(w: number, h: number, r: number | [number, number]) {
  const g = new THREE.ShapeGeometry(roundedShape(w, h, r), 24);
  const p = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
}

/** Rounded slab, softly bevelled, centred on its thickness. */
function slab(w: number, h: number, depth: number, r: number, bevel: number) {
  const g = new THREE.ExtrudeGeometry(roundedShape(w - bevel * 2, h - bevel * 2, r - bevel), {
    depth: depth - bevel * 2,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 5,
    curveSegments: 24,
  });
  g.translate(0, 0, -depth / 2 + bevel);
  return g;
}

export function paint(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!);
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** A lit display. It gives off its own light, so the studio lights skip it. Pages cross-fade, and scroll by sliding the texture. */
export class Display {
  readonly group = new THREE.Group();
  private readonly mats: THREE.MeshBasicMaterial[];
  private fade = 1;
  private scroll = 0;

  constructor(
    private readonly w: number,
    private readonly h: number,
    r: number | [number, number],
  ) {
    const g = panel(w, h, r);
    this.mats = [0, 1].map((i) => {
      const m = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: i === 1 });
      const mesh = new THREE.Mesh(g, m);
      mesh.position.z = i * 0.0012;
      mesh.renderOrder = i;
      this.group.add(mesh);
      return m;
    });
    this.group.children[1].visible = false;
  }

  show(t: THREE.Texture, instant = false) {
    const [under, over] = this.mats;
    if (under.map === t && this.fade === 1) return;
    if (instant || !under.map) {
      under.map = t;
      under.needsUpdate = true;
      this.fade = 1;
      this.group.children[1].visible = false;
    } else {
      if (this.fade < 1 && over.map) under.map = over.map;
      over.map = t;
      over.needsUpdate = true;
      over.opacity = 0;
      this.fade = 0;
      this.group.children[1].visible = true;
    }
    this.setScroll(this.scroll);
  }

  setScroll(s: number) {
    this.scroll = s;
    for (const m of this.mats) {
      const t = m.map;
      if (!t) continue;
      const img = t.image as { width: number; height: number };
      // Share of the page visible at once, with the page filling the width.
      const seen = Math.min(1, this.h / this.w / (img.height / img.width));
      const travel = Math.min(1 - seen, seen * 1.7);
      t.repeat.set(1, seen);
      t.offset.set(0, 1 - seen - travel * s);
    }
  }

  setPower(p: number) {
    for (const m of this.mats) m.color.setScalar(p);
  }

  /** Returns true while a cross-fade is running. */
  tick(dt: number) {
    if (this.fade >= 1) return false;
    this.fade = Math.min(1, this.fade + dt / 0.45);
    const [under, over] = this.mats;
    over.opacity = this.fade * this.fade * (3 - 2 * this.fade);
    if (this.fade === 1) {
      under.map = over.map;
      under.needsUpdate = true;
      this.group.children[1].visible = false;
    }
    return true;
  }
}

export function makePhone() {
  const W = 0.74;
  const H = 1.53;
  const T = 0.085;
  const group = new THREE.Group();
  const frame = new THREE.MeshStandardMaterial({ color: 0x8b8a88, metalness: 0.95, roughness: 0.28 });
  group.add(new THREE.Mesh(slab(W, H, T, 0.125, 0.018), frame));

  const front = T / 2;
  const glass = new THREE.Mesh(panel(W - 0.022, H - 0.022, 0.114), new THREE.MeshStandardMaterial({ color: 0x030304, roughness: 0.12, metalness: 0.1, envMapIntensity: 0.6 }));
  glass.position.z = front + 0.0006;
  group.add(glass);

  const sw = W - 0.062;
  const sh = H - 0.062;
  const bar = 0.105;
  const display = new Display(sw, sh - bar, [0.0001, 0.094]);
  display.group.position.set(0, -bar / 2, front + 0.0014);
  group.add(display.group);

  const status = paint(680, Math.round((680 * bar) / sw), (c) => {
    const h = c.canvas.height;
    c.fillStyle = "#101011";
    c.fillRect(0, 0, 680, h);
    c.fillStyle = "#000";
    c.beginPath();
    c.roundRect(680 / 2 - 98, h * 0.26, 196, h * 0.52, 40);
    c.fill();
    c.fillStyle = "#fff";
    c.font = "600 34px system-ui, sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("9:41", 132, h * 0.55);
    c.strokeStyle = "#fff";
    c.lineWidth = 3;
    c.beginPath();
    c.roundRect(526, h * 0.4, 48, 24, 8);
    c.stroke();
    c.beginPath();
    c.roundRect(531, h * 0.4 + 5, 38, 14, 4);
    c.fill();
  });
  const top = new THREE.Mesh(panel(sw, bar, [0.094, 0.0001]), new THREE.MeshBasicMaterial({ map: status, toneMapped: false }));
  top.position.set(0, sh / 2 - bar / 2, front + 0.0014);
  group.add(top);

  for (const [side, y, h] of [[1, 0.24, 0.24], [-1, 0.36, 0.13], [-1, 0.19, 0.13], [-1, 0.5, 0.07]]) {
    const b = new THREE.Mesh(new RoundedBoxGeometry(0.014, h, 0.032, 3, 0.006), frame);
    b.position.set(side * (W / 2 + 0.003), y, 0);
    group.add(b);
  }
  return { group, display, width: W, height: H };
}
