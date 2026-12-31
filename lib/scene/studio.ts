import * as THREE from "three";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";

/** A photo studio for reflections: dark room, large soft lights above and to the sides. */
function makeStudio() {
  const scene = new THREE.Scene();
  const room = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.2, 0.2, 0.21), side: THREE.BackSide }));
  scene.add(room);
  // Soft lights: bright in the middle, fading to nothing, so metal shows a gradient and not a hard patch.
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 64);
  g.addColorStop(0, "#fff");
  g.addColorStop(0.45, "#9a9a9a");
  g.addColorStop(1, "#000");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const soft = new THREE.CanvasTexture(c);
  const light = (w: number, h: number, power: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: soft, color: new THREE.Color().setScalar(power), side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }),
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    scene.add(m);
  };
  light(24, 13, 1.25, -3, 11, -7); // overhead softbox
  light(26, 10, 1, -4, 5, -13); // behind the laptop, brightens the keyboard deck
  light(18, 9, 0.8, 0, 9, 9); // front fill
  light(5, 16, 2, -13, 3, 2); // left strip
  light(5, 16, 1.4, 13, 4, -1); // right strip
  light(18, 4, 0.7, 0, 1.5, 14); // low front, catches the front edge
  return scene;
}

/** Sets up the lights and reflections every device is shown under. */
export function lightStudio(renderer: THREE.WebGLRenderer, scene: THREE.Scene) {
  RectAreaLightUniformsLib.init();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(makeStudio(), 0.02);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.2;
  pmrem.dispose();

  // Close softboxes: metal near them turns bright silver and falls away to black.
  const softbox = (w: number, h: number, power: number, from: [number, number, number], to: [number, number, number]) => {
    const l = new THREE.RectAreaLight(0xffffff, power, w, h);
    l.position.set(...from);
    l.lookAt(...to);
    scene.add(l);
  };
  softbox(3.2, 2, 3.4, [2.6, 2.3, -3.6], [0.7, -0.8, 0.6]); // behind right, sweeps across the keyboard deck
  softbox(2.4, 1.6, 2.4, [-3.4, 2.4, -4.2], [-1, -0.4, 0]); // behind left, for the laptop at the back
  softbox(3, 2.2, 3.2, [1.4, 5.5, -2.6], [0.3, 0, 0]); // overhead, for the closed lid
  softbox(7, 0.9, 5, [0, -0.6, 7], [0, -0.7, 0]); // low front line, draws the front edges
  softbox(1, 3.6, 5, [-5, 0.6, 2], [-0.6, -0.5, 0.4]); // left edge
  softbox(1, 3.6, 4, [5.2, 0.4, 2], [0.8, -0.8, 0.4]); // right edge
  return env;
}

/** The mark on the laptop lid. */
export async function lidIcon() {
  const iconImg = new Image();
  iconImg.src = "/logo/focus-marketing-icon-white.svg";
  await iconImg.decode();
  const iconCanvas = document.createElement("canvas");
  iconCanvas.width = iconCanvas.height = 512;
  const ic = iconCanvas.getContext("2d")!;
  ic.fillStyle = "#000"; // used as a mask: white shows, black hides
  ic.fillRect(0, 0, 512, 512);
  ic.drawImage(iconImg, 4, 4, 504, 504);
  const icon = new THREE.CanvasTexture(iconCanvas);
  icon.anisotropy = 8;
  return icon;
}
