/**
 * Abstract building that assembles in four stages as `progress` goes 0 → 1.
 *   0.00–0.25 Foundation · 0.25–0.50 Structure · 0.50–0.75 Envelope · 0.75–1.00 Finished form
 * Low geometry count, Lambert materials, no shadows, renders only when something changes.
 */
import {
  AmbientLight,
  BoxGeometry,
  type BufferGeometry,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  GridHelper,
  Group,
  HemisphereLight,
  type Material,
  Mesh,
  MeshLambertMaterial,
  type Object3D,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from 'three';

export interface BuildSceneApi {
  setProgress(p: number): void;
  dispose(): void;
}

type Mode = 'grow' | 'drop' | 'slide';
interface Piece {
  obj: Object3D;
  start: number;
  end: number;
  mode: Mode;
  home: Vector3;
  offset?: Vector3;
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

export function createBuildScene(container: HTMLElement, onContextLost?: () => void): BuildSceneApi {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);
  renderer.domElement.setAttribute('aria-hidden', 'true');

  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 200);
  const target = new Vector3(0, 4.2, 0);

  scene.add(new HemisphereLight(0xf3efe6, 0x26303c, 1.25));
  scene.add(new AmbientLight(0xffffff, 0.15));
  const sun = new DirectionalLight(0xfff0d8, 1.7);
  sun.position.set(12, 20, 10);
  scene.add(sun);
  const rim = new DirectionalLight(0x9db4cf, 0.55);
  rim.position.set(-14, 8, -10);
  scene.add(rim);

  // ---- materials (few, shared) ----
  const mats = {
    footing: new MeshLambertMaterial({ color: 0x8b8f93 }),
    concrete: new MeshLambertMaterial({ color: 0xcfc9be }),
    slab: new MeshLambertMaterial({ color: 0xe0dbd1 }),
    wall: new MeshLambertMaterial({ color: 0xd9d2c4 }),
    glass: new MeshLambertMaterial({ color: 0x2c3a4b }),
    gold: new MeshLambertMaterial({ color: 0xb5893b }),
    dark: new MeshLambertMaterial({ color: 0x3a434d }),
    green: new MeshLambertMaterial({ color: 0x55705a }),
    paving: new MeshLambertMaterial({ color: 0x9c968c }),
  };
  const geos: BufferGeometry[] = [];
  /** Box with its base at y = 0 so scale.y "grows" it upward. */
  const box = (w: number, h: number, d: number) => {
    const g = new BoxGeometry(w, h, d);
    g.translate(0, h / 2, 0);
    geos.push(g);
    return g;
  };

  const building = new Group();
  scene.add(building);
  const pieces: Piece[] = [];
  const add = (mesh: Object3D, start: number, end: number, mode: Mode, offset?: Vector3) => {
    building.add(mesh);
    pieces.push({ obj: mesh, start, end, mode, home: mesh.position.clone(), offset });
  };

  // ---- ground + blueprint grid ----
  const grid = new GridHelper(36, 36, 0xb5893b, 0x3b4a5c);
  (grid.material as Material).transparent = true;
  (grid.material as Material).opacity = 0.55;
  scene.add(grid);

  // ---- dimensions ----
  const W = 9; // x
  const D = 6; // z
  const FLOORS = 5;
  const H = 1.55;
  const base = 0.62;
  const colX = [-4.5, -1.5, 1.5, 4.5];
  const colZ = [-3, 0, 3];

  // 1. Foundation: footings, then plinth
  let k = 0;
  for (const x of colX)
    for (const z of colZ) {
      const f = new Mesh(box(1.1, 0.32, 1.1), mats.footing);
      f.position.set(x, 0, z);
      add(f, 0.02 + k * 0.008, 0.08 + k * 0.008, 'grow');
      k++;
    }
  const plinth = new Mesh(box(W + 0.9, 0.3, D + 0.9), mats.concrete);
  plinth.position.set(0, 0.32, 0);
  add(plinth, 0.14, 0.23, 'grow');

  // 2. Structure: per floor, columns grow then slab lands
  for (let f = 0; f < FLOORS; f++) {
    const s = 0.26 + f * 0.046;
    for (const x of colX)
      for (const z of colZ) {
        const c = new Mesh(box(0.34, H, 0.34), mats.concrete);
        c.position.set(x, base + f * H, z);
        add(c, s, s + 0.03, 'grow');
      }
    const slab = new Mesh(box(W + 0.5, 0.2, D + 0.5), mats.slab);
    slab.position.set(0, base + (f + 1) * H - 0.2, 0);
    add(slab, s + 0.024, s + 0.046, 'drop', new Vector3(0, 2.2, 0));
  }

  // 3. Envelope: spandrel + glazing per bay, front/back and sides
  const bayX = [-3, 0, 3];
  const bayZ = [-1.5, 1.5];
  for (let f = 0; f < FLOORS; f++) {
    const s = 0.51 + f * 0.044;
    const y0 = base + f * H;
    const faces: { pos: (b: number) => Vector3; rotY: number; bays: number[]; out: Vector3 }[] = [
      { pos: (b) => new Vector3(b, y0, D / 2 + 0.24), rotY: 0, bays: bayX, out: new Vector3(0, 0, 2.2) },
      { pos: (b) => new Vector3(b, y0, -D / 2 - 0.24), rotY: 0, bays: bayX, out: new Vector3(0, 0, -2.2) },
      { pos: (b) => new Vector3(W / 2 + 0.24, y0, b), rotY: Math.PI / 2, bays: bayZ, out: new Vector3(2.2, 0, 0) },
      { pos: (b) => new Vector3(-W / 2 - 0.24, y0, b), rotY: Math.PI / 2, bays: bayZ, out: new Vector3(-2.2, 0, 0) },
    ];
    faces.forEach((face, fi) => {
      face.bays.forEach((b, bi) => {
        const panel = new Group();
        const spandrel = new Mesh(box(2.86, 0.52, 0.16), mats.wall);
        const glass = new Mesh(box(2.86, H - 0.74, 0.08), mats.glass);
        glass.position.y = 0.52;
        const head = new Mesh(box(2.86, 0.02, 0.16), mats.wall);
        head.position.y = H - 0.22;
        panel.add(spandrel, glass, head);
        panel.position.copy(face.pos(b));
        panel.rotation.y = face.rotY;
        const st = s + fi * 0.004 + bi * 0.003;
        add(panel, st, st + 0.03, 'slide', face.out);
      });
    });
  }

  // 4. Finished form: parapet, louvre fins, roof services, landscaping
  const topY = base + FLOORS * H;
  const parapetFront = new Mesh(box(W + 0.5, 0.55, 0.18), mats.wall);
  parapetFront.position.set(0, topY, D / 2 + 0.16);
  add(parapetFront, 0.76, 0.81, 'grow');
  const parapetBack = parapetFront.clone();
  parapetBack.position.set(0, topY, -D / 2 - 0.16);
  add(parapetBack, 0.77, 0.82, 'grow');
  const parapetL = new Mesh(box(0.18, 0.55, D + 0.5), mats.wall);
  parapetL.position.set(-W / 2 - 0.16, topY, 0);
  add(parapetL, 0.78, 0.83, 'grow');
  const parapetR = parapetL.clone();
  parapetR.position.set(W / 2 + 0.16, topY, 0);
  add(parapetR, 0.78, 0.83, 'grow');

  const finGeo = box(0.08, FLOORS * H - 0.1, 0.42);
  const finXs = [-4.05, -3.55, -2.45, -1.95, -1.05, -0.55, 0.55, 1.05, 1.95, 2.45, 3.55, 4.05];
  finXs.forEach((x, i) => {
    const fin = new Mesh(finGeo, mats.gold);
    fin.position.set(x, base + 0.05, D / 2 + 0.5);
    add(fin, 0.8 + i * 0.006, 0.86 + i * 0.006, 'grow');
  });

  const core = new Mesh(box(2.4, 1.1, 1.8), mats.dark);
  core.position.set(1.8, topY, -0.8);
  add(core, 0.86, 0.9, 'grow');
  const tank = new Mesh(box(1.3, 0.6, 1.1), mats.concrete);
  tank.position.set(-2.3, topY, 0.6);
  add(tank, 0.87, 0.91, 'grow');

  const paving = new Mesh(box(W + 5, 0.04, D + 5), mats.paving);
  paving.position.set(0, 0, 0);
  add(paving, 0.88, 0.92, 'grow');
  const trunkGeo = new CylinderGeometry(0.06, 0.08, 0.7, 6);
  trunkGeo.translate(0, 0.35, 0);
  const crownGeo = new ConeGeometry(0.55, 1.4, 7);
  crownGeo.translate(0, 1.35, 0);
  geos.push(trunkGeo, crownGeo);
  [
    [-6.6, 4.2],
    [6.6, 4.2],
    [-6.6, -1],
    [6.6, -1],
  ].forEach(([x, z], i) => {
    const tree = new Group();
    tree.add(new Mesh(trunkGeo, mats.dark), new Mesh(crownGeo, mats.green));
    tree.position.set(x, 0.04, z);
    add(tree, 0.9 + i * 0.015, 0.96 + i * 0.015, 'grow');
  });

  // ---- apply progress ----
  let progress = -1;
  let frame = 0;
  const camPos = new Vector3();

  function apply(p: number) {
    for (const piece of pieces) {
      const t = clamp((p - piece.start) / (piece.end - piece.start));
      const e = easeOut(t);
      const o = piece.obj;
      o.visible = t > 0;
      if (!o.visible) continue;
      if (piece.mode === 'grow') {
        o.scale.set(1, Math.max(0.001, e), 1);
      } else if (piece.mode === 'drop' || piece.mode === 'slide') {
        o.position.copy(piece.home).addScaledVector(piece.offset!, 1 - e);
        o.scale.setScalar(0.85 + 0.15 * e);
      }
    }
    // short orbit + gentle dolly tied to progress
    const az = (-38 + p * 22) * (Math.PI / 180);
    const polar = (64 - p * 4) * (Math.PI / 180);
    const r = 30 - p * 2.5;
    camPos.set(r * Math.sin(polar) * Math.sin(az), r * Math.cos(polar) + target.y, r * Math.sin(polar) * Math.cos(az));
    camera.position.copy(camPos);
    camera.lookAt(target);
  }

  function render() {
    frame = 0;
    renderer.render(scene, camera);
  }
  const requestRender = () => {
    if (!frame) frame = requestAnimationFrame(render);
  };

  function resize() {
    const { clientWidth: w, clientHeight: h } = container;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    requestRender();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(container);

  const onLost = (e: Event) => {
    e.preventDefault();
    onContextLost?.();
  };
  renderer.domElement.addEventListener('webglcontextlost', onLost);

  scene.background = null;

  resize();
  apply(0);
  requestRender();

  return {
    setProgress(p: number) {
      const next = clamp(p);
      if (Math.abs(next - progress) < 0.0005) return;
      progress = next;
      apply(next);
      requestRender();
    },
    dispose() {
      cancelAnimationFrame(frame);
      ro.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', onLost);
      geos.forEach((g) => g.dispose());
      Object.values(mats).forEach((m) => m.dispose());
      grid.geometry.dispose();
      (grid.material as Material).dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
