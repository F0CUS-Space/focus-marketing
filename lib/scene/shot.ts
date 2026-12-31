import * as THREE from "three";
import { makeLaptop } from "./laptop";
import { makePhone } from "./models";
import { lidIcon, lightStudio } from "./studio";

/** A still close-up of one device. Angles are in degrees. */
export type Shot = {
  /** Saved as public/work/screens/<name>.webp */
  name: string;
  device: "laptop" | "phone";
  screen: string;
  /** How far down the page the screen is, 0 to 1. */
  scroll?: number;
  /** Which way the device is turned. */
  turn: [x: number, y: number, z: number];
  /** Phones: the point the camera looks at, and how much width it takes in. Laptops are framed by their screen. */
  look?: [x: number, y: number, z: number];
  width?: number;
  /** How far above the device the camera is. */
  up: number;
  size: readonly [w: number, h: number];
};

/** Crops the picture to the laptop's lid: a little air above, and only a sliver of keyboard below. */
function frameScreen(camera: THREE.PerspectiveCamera, lid: THREE.Object3D, w: number, h: number) {
  let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity];
  const v = new THREE.Vector3();
  lid.traverse((o) => {
    const at = (o as THREE.Mesh).geometry?.getAttribute("position");
    for (let i = 0; at && i < at.count; i++) {
      v.fromBufferAttribute(at, i).applyMatrix4(o.matrixWorld).project(camera);
      const x = ((v.x + 1) / 2) * w;
      const y = ((1 - v.y) / 2) * h;
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
  });
  const high = Math.max((y1 - y0) / 0.905, ((x1 - x0) / 0.9) * (h / w));
  const wide = high * (w / h);
  camera.setViewOffset(w, h, (x0 + x1 - wide) / 2, y1 + high * 0.025 - high, wide, high);
}

/** Photographs a device with nothing behind it. */
export async function takeShot({ device, screen, scroll = 0, turn, look = [0, 1, -0.6], width = 4, up, size: [w, h] }: Shot) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.setSize(w * 2, h * 2, false); // drawn at twice the size, then scaled down for smooth edges
  const scene = new THREE.Scene();
  lightStudio(renderer, scene);

  const page = await new THREE.TextureLoader().loadAsync(screen);
  page.colorSpace = THREE.SRGBColorSpace;
  page.anisotropy = renderer.capabilities.getMaxAnisotropy();

  const pivot = new THREE.Group();
  let lid: THREE.Object3D | null = null;
  if (device === "laptop") {
    const l = makeLaptop(await lidIcon());
    l.lid.rotation.x = THREE.MathUtils.degToRad(-14);
    l.setPower(1);
    l.display.show(page, true);
    l.display.setScroll(scroll);
    l.group.position.z = -l.depth / 2;
    pivot.add(l.group);
    lid = l.lid;
  } else {
    const p = makePhone();
    p.display.setPower(1);
    p.display.show(page, true);
    p.display.setScroll(scroll);
    pivot.add(p.group);
  }
  pivot.rotation.set(...(turn.map(THREE.MathUtils.degToRad) as [number, number, number]));
  scene.add(pivot);

  const camera = new THREE.PerspectiveCamera(24, w / h, 0.1, 80);
  const target = new THREE.Vector3(...look);
  const far = width / 2 / (Math.tan(THREE.MathUtils.degToRad(12)) * camera.aspect);
  const a = THREE.MathUtils.degToRad(up);
  camera.position.copy(target).add(new THREE.Vector3(0, Math.sin(a) * far, Math.cos(a) * far));
  camera.lookAt(target);
  if (lid) {
    scene.updateMatrixWorld(true);
    camera.updateMatrixWorld(true);
    frameScreen(camera, lid, w, h);
  }
  renderer.render(scene, camera);

  const out = document.createElement("canvas");
  out.width = w;
  out.height = h;
  const c = out.getContext("2d")!;
  c.imageSmoothingQuality = "high";
  c.drawImage(renderer.domElement, 0, 0, w, h);
  renderer.dispose();
  renderer.forceContextLoss();
  return out.toDataURL("image/webp", 0.88);
}
