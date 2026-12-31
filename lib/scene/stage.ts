import * as THREE from "three";
import { makeLaptop } from "./laptop";
import { makePhone } from "./models";
import { lidIcon, lightStudio } from "./studio";

/**
 * What a scene shows.
 * pair: the guest laptop opens, the admin laptop joins it, then both leave and two phones take over.
 * turn: a phone comes first, then two laptops stand back to back and turn round to show the admin.
 */
export type Cast = { kind: "pair" | "turn"; guest: string; admin: string | null; phones: string[] };

const mix = THREE.MathUtils.lerp;
const rad = THREE.MathUtils.degToRad;
/** 0 before `a`, 1 after `b`, eased between. */
const span = (v: number, a: number, b: number) => THREE.MathUtils.smoothstep(v, a, b);
const steady = (v: number, a: number, b: number) => THREE.MathUtils.clamp((v - a) / (b - a), 0, 1);
/** For coming in: on the move from the first moment, then slowing into place. */
const glide = (v: number, a: number, b: number) => 1 - (1 - steady(v, a, b)) ** 1.7;

/** Waits for a quiet moment in the browser. */
export const idle = () =>
  new Promise<void>((done) => ("requestIdleCallback" in window ? requestIdleCallback(() => done(), { timeout: 200 }) : setTimeout(done, 60)));

type Pose = { x: number; y: number; z: number; rx: number; ry: number; rz?: number };
const place = (o: THREE.Object3D, a: Pose, b: Pose, t: number) => {
  o.position.set(mix(a.x, b.x, t), mix(a.y, b.y, t), mix(a.z, b.z, t));
  o.rotation.set(rad(mix(a.rx, b.rx, t)), rad(mix(a.ry, b.ry, t)), rad(mix(a.rz ?? 0, b.rz ?? 0, t)));
};
const between = (a: Pose, b: Pose, t: number): Pose => ({
  x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), z: mix(a.z, b.z, t),
  rx: mix(a.rx, b.rx, t), ry: mix(a.ry, b.ry, t), rz: mix(a.rz ?? 0, b.rz ?? 0, t),
});

/** Draws the devices. Movement glides to its target instead of jumping with each scroll step. */
export async function createStage(canvas: HTMLCanvasElement, cast: Cast, still: boolean) {
  // Without a real graphics chip this throws, and visitors get a screenshot instead of a crawling page.
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance", failIfMajorPerformanceCaveat: true });
  const gl = renderer.getContext();
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  if (/swiftshader|llvmpipe|software|basic render/i.test(String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)))) {
    renderer.dispose();
    throw new Error("No graphics chip");
  }
  renderer.toneMapping = THREE.NeutralToneMapping;

  const scene = new THREE.Scene();
  const env = lightStudio(renderer, scene);

  const camera = new THREE.PerspectiveCamera(22, 1, 0.1, 80);
  // Decodes images off the main thread, so loading never interrupts a scroll.
  const loader = new THREE.ImageBitmapLoader();
  loader.setOptions({ imageOrientation: "flipY", premultiplyAlpha: "none" });
  let dead = false;
  const cache = new Map<string, Promise<THREE.Texture>>();
  const page = (src: string) => {
    let t = cache.get(src);
    if (!t) {
      t = loader.loadAsync(src).then(async (bitmap) => {
        const tex = new THREE.Texture(bitmap as unknown as HTMLImageElement);
        tex.flipY = false;
        tex.needsUpdate = true;
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        await idle();
        if (!dead) renderer.initTexture(tex); // upload now, not when first shown
        return tex;
      });
      cache.set(src, t);
    }
    return t;
  };

  const icon = await lidIcon();

  /** A device on its own pivot, turning about its middle. */
  const mount = (o: THREE.Object3D, z = 0) => {
    const pivot = new THREE.Group();
    o.position.z = z;
    pivot.add(o);
    scene.add(pivot);
    return pivot;
  };
  const laptop = () => {
    const l = makeLaptop(icon);
    return { ...l, pivot: mount(l.group, -l.depth / 2) };
  };
  const handset = () => {
    const p = makePhone();
    p.display.setPower(1);
    return { ...p, pivot: mount(p.group) };
  };

  const guest = laptop();
  const admin = cast.admin ? laptop() : null;
  await idle();
  const phones = cast.phones.map(handset);
  const displays = [guest.display, ...(admin ? [admin.display] : []), ...phones.map((p) => p.display)];

  let wide = 1;
  /** How far the canvas goes past the box the devices rest in, in box heights. */
  let over = 0;
  let under = 0;
  let target = 0;
  let now = 0;
  const aim = { x: 0, y: 0 };
  const lean = { x: 0, y: 0 };

  /** Points the camera so a frame of the given size fits, from `up` degrees above. */
  const film = (fw: number, fh: number, up: number) => {
    const t = Math.tan(rad(camera.fov / 2));
    const dist = Math.max(fh / 2 / t, fw / 2 / (t * camera.aspect * wide));
    const a = rad(up);
    camera.position.set(0, Math.sin(a) * dist, Math.cos(a) * dist);
    camera.lookAt(0, 0, 0);
  };
  /**
   * How far from the middle a device has to be to have left the canvas completely, in a frame of the
   * given size. `share` is `over` or `under`, `room` is for the device itself.
   */
  const past = (share: number, fw: number, fh: number, room = 2.1) => (0.5 + share) * Math.max(fh, fw / (camera.aspect * wide)) * 1.12 + room;
  // turn: both laptops stand on one turntable, backs together
  const table = new THREE.Group();
  if (cast.kind === "turn") {
    table.add(guest.pivot);
    if (admin) table.add(admin.pivot);
    scene.add(table);
  }
  const lift = (l: { lid: THREE.Group; setPower(p: number): void }, o: number) => {
    l.lid.rotation.x = mix(rad(90), rad(-14), o);
    l.setPower(span(o, 0.35, 0.85));
  };

  const pose = () => {
    const sway = (o: THREE.Object3D, k: number) => {
      o.rotation.y += lean.x * 0.08 * k;
      o.rotation.x += lean.y * 0.05 * k;
    };
    if (cast.kind === "turn") {
      // A phone swings in from edge on
      const enter = span(now, -0.12, 0.13);
      const leave = span(now, 0.33, 0.5);
      const p = phones[0];
      p.pivot.scale.setScalar(1.95);
      p.pivot.visible = leave < 0.999;
      place(p.pivot, between({ x: 0.5, y: -0.9, z: 0, rx: 10, ry: -98, rz: -16 }, { x: 0, y: 0, z: 0, rx: 0, ry: -20, rz: 0 }, enter), { x: 1.6, y: past(over, 6.1, 3.9), z: 0.6, rx: -10, ry: 70, rz: 14 }, leave);
      p.display.setScroll(steady(now, 0.12, 0.38));
      sway(p.pivot, 1.4);

      // The laptops slide up together, opening as they come, while the camera steps back for them
      const rise = span(now, 0.29, 0.5);
      const come = glide(now, 0.27, 0.53);
      const fw = mix(3.4, 6.1, rise);
      const fh = mix(3.45, 3.9, rise);
      const turn = admin ? span(now, 0.62, 0.82) : 0;
      table.visible = come > 0;
      table.position.set(0.22 * Math.cos(turn * Math.PI * 2), mix(-past(under, fw, fh, 1.5), -0.82, come), 0);
      table.rotation.set(lean.y * 0.05, rad(mix(mix(-62, -24, come), 158, turn)) + lean.x * 0.08, 0);
      lift(guest, span(now, 0.33, 0.5));
      place(guest.pivot, { x: admin ? -0.3 : 0, y: 0, z: admin ? 1.95 : 0, rx: 0, ry: 0 }, { x: 0, y: 0, z: 0, rx: 0, ry: 0 }, 0);
      guest.display.setScroll(steady(now, 0.5, 0.68) * 0.6);
      if (admin) {
        lift(admin, span(now, 0.36, 0.53));
        place(admin.pivot, { x: 0.3, y: 0, z: -1.95, rx: 0, ry: 180 }, { x: 0, y: 0, z: 0, rx: 0, ry: 0 }, 0);
        admin.display.setScroll(steady(now, 0.72, 0.86) * 0.3);
      }
      const side = Math.sin(turn * Math.PI); // seen from the side, the pair is widest
      film(fw + side * 1.2, fh, mix(4, 13, rise) + side * 9);
      return;
    }

    const open = span(now, 0.01, 0.18);
    const join = admin ? span(now, 0.33, 0.5) : 0;
    const come = admin ? glide(now, 0.33, 0.52) : 0;
    const swap = span(now, 0.64, 0.8);
    const fw = mix(mix(4.2, 6, join), 3.6, swap);
    const fh = mix(mix(3.2, 5.4, join), 3.5, swap);

    // The guest site opens, then steps back to make room for the admin
    lift(guest, open);
    const opened: Pose = { x: -0.08, y: -0.85, z: 0, rx: 0, ry: -26 };
    const back: Pose = { x: -1.25, y: -0.5, z: -2.3, rx: 0, ry: -28 };
    place(guest.pivot, between(between({ x: 0, y: 0, z: 0, rx: 24, ry: -46 }, opened, open), back, join), { x: -1.5, y: past(over, 6, 5.4) + 1, z: -2.3, rx: -12, ry: -48 }, swap);
    guest.pivot.visible = swap < 0.999;
    guest.display.setScroll(steady(now, 0.16, 0.66) * 0.7);

    if (admin) {
      lift(admin, span(now, 0.36, 0.52));
      place(admin.pivot, between({ x: 4.6, y: -2.6, z: 1.6, rx: 16, ry: 62 }, { x: 0.98, y: -1.28, z: 0.7, rx: 0, ry: 30 }, come), { x: 1.3, y: past(over, 6, 5.4), z: 0.75, rx: -12, ry: 50 }, swap);
      admin.pivot.visible = come > 0 && swap < 0.999;
      admin.display.setScroll(steady(now, 0.5, 0.66));
    }

    phones.forEach((p, i) => {
      const t = glide(now, 0.62 + i * 0.03, 0.81 + i * 0.03);
      p.pivot.scale.setScalar(1.7);
      p.pivot.visible = t > 0;
      place(
        p.pivot,
        i ? { x: 1.1, y: -past(under, fw, fh, 2.3), z: 0.5, rx: 14, ry: 46, rz: -10 } : { x: -1, y: -past(under, fw, fh, 2.3), z: 0, rx: 14, ry: -46, rz: 10 },
        i ? { x: 0.78, y: -0.12, z: 0.3, rx: 0, ry: -24 } : { x: -0.78, y: 0.12, z: -0.2, rx: 0, ry: 24 },
        t,
      );
      p.display.setScroll(steady(now, 0.7, 0.86) * 0.1); // a nudge, so what the writing talks about stays in view
      sway(p.pivot, 1.4);
    });
    sway(guest.pivot, 1);
    if (admin) sway(admin.pivot, 1);

    film(
      fw,
      fh,
      mix(mix(16, 25, join), 4, swap),
    );
  };

  const size = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    // Sharp, but never more pixels than an ordinary graphics chip can redraw 60 times a second.
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2, Math.max(1, Math.sqrt(2.9e6 / (w * h)))));
    renderer.setSize(w, h, false);
    // The devices rest inside the canvas's parent. The canvas can be larger, so they have room to come and go.
    const box = canvas.parentElement!;
    const top = -canvas.offsetTop;
    over = top / box.clientHeight;
    under = (h - top - box.clientHeight) / box.clientHeight;
    camera.aspect = box.clientWidth / box.clientHeight;
    // Beside text, the devices keep to the right of the canvas.
    const beside = matchMedia("(min-width: 60rem)").matches;
    wide = beside ? 0.66 : 1;
    camera.setViewOffset(box.clientWidth, box.clientHeight, beside ? -w * 0.165 : 0, -top, w, h);
    camera.updateProjectionMatrix();
    wake();
  };

  let frame = 0;
  let last = 0;
  let visible = false;
  const draw = (t: number) => {
    frame = 0;
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 1 / 60;
    last = t;
    let moving = false;
    const d = target - now;
    if (Math.abs(d) > 0.0001) {
      now += d * (still ? 1 : 1 - Math.exp(-dt * 14));
      moving = true;
    } else now = target;
    for (const n of ["x", "y"] as const) {
      const e = aim[n] - lean[n];
      if (Math.abs(e) > 0.002) {
        lean[n] += e * (1 - Math.exp(-dt * 4));
        moving = true;
      }
    }
    const fading = displays.map((x) => x.tick(dt)).some(Boolean);
    pose();
    renderer.render(scene, camera);
    if (moving || fading) wake();
    else last = 0;
  };
  function wake() {
    if (!frame && visible && !dead) frame = requestAnimationFrame(draw);
  }

  const [g, a, ...rest] = await Promise.all([
    page(cast.guest),
    cast.admin ? page(cast.admin) : null,
    ...cast.phones.map(page),
  ]);
  guest.display.show(g, true);
  if (a) admin?.display.show(a, true);
  rest.forEach((t, i) => t && phones[i].display.show(t, true));

  const sized = new ResizeObserver(size);
  sized.observe(canvas);
  const seen = new IntersectionObserver((all) => {
    visible = all.at(-1)!.isIntersecting; // several can arrive together; the last is the current one
    last = 0;
    wake();
  }, { rootMargin: "15%" });
  seen.observe(canvas);
  const point = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || still) return;
    aim.x = (e.clientX / innerWidth) * 2 - 1;
    aim.y = (e.clientY / innerHeight) * 2 - 1;
    wake();
  };
  addEventListener("pointermove", point, { passive: true });

  // Compile and draw each part once up front, so the first scroll is smooth.
  size();
  await renderer.compileAsync(scene, camera);
  for (const at of [0.57, 0.72, 0.9, 0]) {
    if (dead) break;
    await idle();
    now = at;
    pose();
    renderer.render(scene, camera);
  }
  return {
    set(p: number) {
      target = p;
      wake();
    },
    destroy() {
      dead = true;
      cancelAnimationFrame(frame);
      sized.disconnect();
      seen.disconnect();
      removeEventListener("pointermove", point);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        for (const mat of m.material ? [m.material].flat() : []) {
          (mat as THREE.MeshStandardMaterial).map?.dispose();
          mat.dispose();
        }
      });
      cache.forEach((t) => t.then((x) => x.dispose(), () => {}));
      env.dispose();
      renderer.dispose();
    },
  };
}
