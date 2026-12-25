// EXPLORATORY integration test. It runs the game's real Renderer3D (terrain, water, sun,
// fog, camera) without changing it, and adds two things the game doesn't have yet:
//   1. plain stand-ins for buildings, trees and props, at their real map positions
//   2. the base human as a 2D sprite standing in the scene
import * as THREE from "three";
import { Renderer3D } from "../../../../client/src/render3d";
import { ELEV_SCALE } from "../../../../client/src/render3d/coords";
import terrainSettings from "../../../../client/src/assets/terrain-settings.json";
import { Tile } from "../../../../shared/protocol";

declare const TOWN: any; declare const ATLAS: string;

const c = terrainSettings.colors as Record<string, string>;
const COLORS: Record<number, string> = {
  [Tile.Water]: c.water, [Tile.FreshWater]: c.freshwater, [Tile.Sand]: c.sand, [Tile.Grass]: c.grass,
  [Tile.Forest]: c.forest, [Tile.Hill]: c.hill, [Tile.Rock]: c.rock, [Tile.Road]: c.road, [Tile.Dock]: c.dock,
};
const PERSON = 1.72;            // the height of the game's present 3D figure, in tiles
const UNIT = PERSON / 40;       // so one art pixel is this many tiles

const hud = document.querySelector("canvas")!;
const r3d = new Renderer3D(hud, COLORS);
const scene: THREE.Scene = (r3d as any).scene;
const cam = r3d.camera;
r3d.setMap(TOWN);
r3d.setWaterline(12);

// ---- ground height -----------------------------------------------------------------------
const elev = (x: number, y: number) => TOWN.elevation[Math.max(0, Math.min(255, y)) * 256 + Math.max(0, Math.min(255, x))];
/** What the game uses to place people: the nearest tile's height, in steps. */
const gameHeight = (x: number, y: number) => elev(Math.floor(x + 0.5), Math.floor(y + 0.5)) * ELEV_SCALE;
const corner = (x: number, y: number) => (elev(x - 1, y - 1) + elev(x, y - 1) + elev(x - 1, y) + elev(x, y)) * 0.25 * ELEV_SCALE;
/** The height of the ground that is drawn: the same two triangles per tile as terrain.ts. */
function meshHeight(x: number, y: number) {
  const tx = Math.floor(x), ty = Math.floor(y), u = x - tx, v = y - ty;
  const a = corner(tx, ty), b = corner(tx + 1, ty), d = corner(tx, ty + 1), e = corner(tx + 1, ty + 1);
  return u + v <= 1 ? a + (b - a) * u + (d - a) * v : e + (d - e) * (1 - u) + (b - e) * (1 - v);
}

// ---- stand-ins ---------------------------------------------------------------------------
const mat = (hex: string) => new THREE.MeshLambertMaterial({ color: hex, flatShading: true });
const props = new THREE.Group(); scene.add(props);
function box(w: number, h: number, d: number, hex: string, x: number, y: number, z: number, rot = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(hex));
  m.position.set(x, y + h / 2, z); m.rotation.y = rot; props.add(m); return m;
}
const WALLS = ["#8c8375", "#7d8a8c", "#94785f", "#a09a8a", "#6f7f74"];
TOWN.buildings.forEach((b: any, i: number) => {
  if (b.w < 3) return;
  let lo = 1e9, hi = -1e9;
  for (let y = b.y; y <= b.y + b.h; y++) for (let x = b.x; x <= b.x + b.w; x++) { const h = corner(x, y); lo = Math.min(lo, h); hi = Math.max(hi, h); }
  const cx = b.x + b.w / 2, cz = b.y + b.h / 2, floor = meshHeight(cx, b.y + b.h), wall = 2.7;
  const top = Math.max(floor, hi - 0.6) + wall;
  box(b.w - 0.3, top - lo + 0.4, b.h - 0.3, WALLS[i % 5], cx, lo - 0.4, cz);
  const s = new THREE.Shape([new THREE.Vector2(-b.h / 2 - 0.2, 0), new THREE.Vector2(b.h / 2 + 0.2, 0), new THREE.Vector2(0, b.h * 0.33)]);
  const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: b.w + 0.3, bevelEnabled: false }), mat("#4b4a4a"));
  roof.rotation.y = Math.PI / 2; roof.position.set(cx - b.w / 2 - 0.15, top, cz); props.add(roof);
  const face = b.y + b.h - 0.13;
  box(0.95, 2.05, 0.08, "#4a3c33", cx, floor, face);            // a door: 2.05 tall, so it checks scale
  for (const dx of [-b.w * 0.3, b.w * 0.3]) box(0.95, 0.9, 0.08, "#33424c", cx + dx, floor + 1.05, face);
});
const BROAD = new Set(["bigleafmaple", "redalder", "arbutus"]);
for (const t of TOWN.trees) {
  const x = t.x + 0.5, z = t.y + 0.5, y = meshHeight(x, z) - 0.1, k = 0.85 + ((t.x * 7 + t.y * 13) % 10) / 25;
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * k, 0.26 * k, 3 * k, 6), mat("#54453a"));
  trunk.position.set(x, y + 1.5 * k, z); props.add(trunk);
  if (BROAD.has(t.variety)) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1.7 * k, 0), mat("#587042")); m.position.set(x, y + 4 * k, z); props.add(m);
  } else for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(new THREE.ConeGeometry((1.75 - i * 0.36) * k, 2.5 * k, 7), mat(i % 2 ? "#35513d" : "#2f4938"));
    m.position.set(x, y + (2.7 + i * 1.45) * k, z); m.rotation.y = i; props.add(m);
  }
}
function crate(x: number, z: number, s = 0.6, up = 0) { box(s, s, s, "#8b7355", x, meshHeight(x, z) + up, z, x); }
function post(x: number, z: number, h = 1.1) { box(0.16, h, 0.16, "#6b5a49", x, meshHeight(x, z) - 0.05, z); }

// ---- the sprite --------------------------------------------------------------------------
const tex = new THREE.Texture(); const img = new Image(); img.src = ATLAS;
tex.magFilter = tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false; tex.flipY = false;

/** upright: a plain vertical card. facing: tall enough to undo the camera's squash.
 *  crisp: as facing, but every art pixel is a whole number of screen pixels.
 *  fit: as crisp, but as tall on screen as a real 3D person would be from this angle. */
export type Mode = "upright" | "facing" | "crisp" | "fit";
const VERT = `
  uniform vec3 foot, nudge; uniform vec3 right; uniform vec2 view; uniform float mode, unit, stretch, px, cell, flip;
  varying vec2 vUv;
  void main() {
    vec2 p = vec2(position.x * 32.0, position.y * 48.0);      // art pixels, from the left and top
    vec2 o = vec2(p.x - 16.0, 46.0 - p.y);                    // from the feet
    vUv = vec2((cell + (flip > 0.5 ? 1.0 - position.x : position.x)) / 8.0, position.y);
    mat4 pv = projectionMatrix * viewMatrix;
    vec4 card = pv * vec4(foot + right * o.x * unit + vec3(0.0, o.y * unit * stretch, 0.0), 1.0);
    if (mode < 1.5) { gl_Position = card; return; }
    vec4 f = pv * vec4(foot, 1.0);
    card = pv * vec4(foot + nudge + right * o.x * unit + vec3(0.0, o.y * unit * stretch, 0.0), 1.0);
    vec2 s = floor((f.xy / f.w * 0.5 + 0.5) * view + 0.5) + o * px;
    gl_Position = vec4(s / view * 2.0 - 1.0, card.z / card.w, 1.0);   // the card's depth, so walls hide it properly
  }`;
const FRAG = `uniform sampler2D map; uniform vec3 tint; varying vec2 vUv;
  void main() { vec4 t = texture2D(map, vUv); if (t.a < 0.5) discard; gl_FragColor = vec4(t.rgb * tint, 1.0); }`;

export class Person {
  mesh: THREE.Mesh; shadow: THREE.Mesh; u: any; x = 0; y = 0; h: number | null = null;
  constructor() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute([0, 1, 0, 1, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0], 3));
    this.u = { map: { value: tex }, foot: { value: new THREE.Vector3() }, nudge: { value: new THREE.Vector3() }, right: { value: new THREE.Vector3() }, view: { value: new THREE.Vector2() },
      mode: { value: 2 }, unit: { value: UNIT }, stretch: { value: 1 }, px: { value: 4 }, cell: { value: 0 }, flip: { value: 0 }, tint: { value: new THREE.Vector3(1, 1, 1) } };
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 3; scene.add(this.mesh);
    this.shadow = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0x10181c, transparent: true, opacity: 0.38, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide }));
    this.shadow.renderOrder = 2; this.shadow.frustumCulled = false; scene.add(this.shadow);
  }
  /** heading: radians in map terms, 0 east, positive turning south, as the game uses. */
  place(x: number, y: number, heading: number, o: { mode?: Mode; shadow?: boolean; stepped?: boolean; light?: boolean } = {}) {
    this.x = x; this.y = y;
    const { mode = "fit", shadow = true, stepped = false, light = true } = o;
    const gy = stepped ? gameHeight(x, y) : meshHeight(x, y), b = cam.basis(), C = cam.cam;
    const pitch = Math.asin(-new THREE.Vector3(0, 0, -1).applyQuaternion(C.quaternion).y);
    this.u.mode.value = mode === "crisp" || mode === "fit" ? 2 : 0;
    this.u.stretch.value = mode === "upright" ? 1 : 1 / Math.max(0.35, Math.cos(pitch));
    this.u.right.value.set(b.rx, 0, b.ry);
    this.u.foot.value.set(x, gy, y);
    // depth only, not position: a step towards the camera, so rising ground can't cut the boots
    this.u.nudge.value.set(C.position.x - x, 0, C.position.z - y).normalize().multiplyScalar(0.3);
    const H = r3d.canvas.height, W = r3d.canvas.width; this.u.view.value.set(W, H);
    const depth = -new THREE.Vector3(x, gy, y).applyMatrix4(C.matrixWorldInverse).z;
    const exact = H / (2 * Math.tan((C.fov * Math.PI) / 360) * depth) * UNIT, cos = Math.max(0.35, Math.cos(pitch));
    this.u.px.value = Math.max(1, Math.round(exact * (mode === "fit" ? cos : 1)));
    if (mode === "crisp" || mode === "fit") this.u.stretch.value = this.u.px.value / (exact * cos);
    // which of the eight views faces the camera: 0 front, 2 facing screen right, 4 back, 6 left
    const dx = Math.cos(heading), dy = Math.sin(heading);
    const sr = dx * b.rx + dy * b.ry, sf = dx * b.fx + dy * b.fy;
    let cell = (Math.round(Math.atan2(sr, -sf) / (Math.PI / 4)) + 8) % 8, flip = 0;
    // the sun sits at (-40, 70, 26). If it is on the screen's right, use the mirrored set.
    if (light && -40 * b.rx + 26 * b.ry > 0) { cell = (8 - cell) % 8; flip = 1; }
    this.u.cell.value = cell; this.u.flip.value = flip;
    this.shadow.visible = shadow;
    if (shadow) {
      const p: number[] = [], pt = (a: number, k: number) => { const X = x + Math.cos(a) * 0.31 * k, Z = y + Math.sin(a) * 0.26 * k; p.push(X, meshHeight(X, Z) + 0.05, Z); };
      for (let i = 0; i < 16; i++) {
        const a = i * Math.PI / 8, b2 = a + Math.PI / 8;
        pt(0, 0); pt(a, 0.5); pt(b2, 0.5);                                  // two rings, so it bends with the ground
        pt(a, 0.5); pt(a, 1); pt(b2, 1); pt(a, 0.5); pt(b2, 1); pt(b2, 0.5);
      }
      this.shadow.geometry.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    }
    return { cell, flip, px: this.u.px.value, gap: gameHeight(x, y) - meshHeight(x, y) };
  }
  hide() { this.mesh.visible = false; this.shadow.visible = false; }
  show() { this.mesh.visible = true; }
}

// ---- driving it from the capture script --------------------------------------------------
const people: Person[] = [];
export interface Shot {
  at: [number, number]; yaw?: number; pitch?: number; dist?: number; w?: number; h?: number; dt?: number;
  people?: { x: number; y: number; dir: number; mode?: Mode; shadow?: boolean; stepped?: boolean; light?: boolean }[];
  rigs?: { x: number; y: number; dir: number }[];
}
let last = { yaw: 0, pitch: 0.75, dist: 9 };
(window as any).T = {
  ready: () => img.decode().then(() => { tex.image = img; tex.needsUpdate = true; }),
  crate, post, meshHeight, gameHeight, TOWN,
  shot(s: Shot) {
    const w = s.w ?? 1200, h = s.h ?? 900;
    if (r3d.canvas.width !== w || r3d.canvas.height !== h) r3d.resize(w, h);
    const yaw = s.yaw ?? 0, pitch = s.pitch ?? 0.75, dist = s.dist ?? 9;
    cam.yawBy(yaw - last.yaw); cam.pitchBy(pitch - last.pitch); cam.zoomBy(dist - last.dist); last = { yaw, pitch, dist };
    const e = meshHeight(s.at[0], s.at[1]) / ELEV_SCALE;
    r3d.syncPlayers((s.rigs ?? []).map((q, i) => ({ id: "r" + i, x: q.x, y: q.y, heading: q.dir, state: "idle" as const, speed: 0, elevation: meshHeight(q.x, q.y) / ELEV_SCALE, colors: { shirt: "#5d6a58", pants: "#565149", accent: "#332a28", hair: "#3d3836", skin: "#c39a7c" } })), 1);
    cam.update(s.dt ?? 1, s.at[0], s.at[1], e); cam.cam.updateMatrixWorld();
    while (people.length < (s.people?.length ?? 0)) people.push(new Person());
    people.forEach((p) => p.hide());
    const info = (s.people ?? []).map((q, i) => { people[i].show(); return people[i].place(q.x, q.y, q.dir, q); });
    r3d.render(0, s.at[0], s.at[1], e);
    return { info, png: r3d.canvas.toDataURL("image/png") };
  },
};
