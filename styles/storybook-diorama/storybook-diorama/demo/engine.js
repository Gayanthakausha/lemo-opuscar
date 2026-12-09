// Storybook Diorama 3D: reusable kit. Everything here is a pure function of t and a seed (no Math.random, no Date).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mulberry, clamp, TAU } from '/core/lib.js';
export { THREE };

// Example palette (STYLE.md §3). Accents are teaching colours only.
export const PAL = {
  grass: '#7ED957', ballast: '#D8CFC4', wood: '#8B5A3C', steel: '#8A94A0',
  red: '#FF4B3A', lime: '#C8F52A', blue: '#3B82F6',
  shadow: '#3A3470', cream: '#FFF4DC', leaf: '#52AE5C', soil: '#7B5B45', body: '#F0E2C6', log: '#A97550',
};

// Matte clay / toy material: no gloss, no metalness.
export const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .9, metalness: 0, ...o });

// Rounded box mesh (bevel r is clamped to the box).
export function rb(w, h, d, r, m) {
  const k = Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001);
  const x = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, k), m);
  x.castShadow = x.receiveShadow = true; return x;
}
export const shaded = (mesh) => { mesh.castShadow = mesh.receiveShadow = true; return mesh; };

// Soft painterly blotches on a flat colour (deterministic canvas texture).
export function blotchTexture(base, seed, size = 512, n = 240) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'), R = mulberry(seed);
  g.fillStyle = base; g.fillRect(0, 0, size, size);
  for (let i = 0; i < n; i++) {
    const x = R() * size, y = R() * size, r = 24 + R() * 70, lite = R() < .5;
    const rgb = lite ? '255,255,225' : '70,120,80', a = .05 + R() * .07;
    for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) {
      const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
      gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = gr; g.fillRect(x + ox - r, y + oy - r, 2 * r, 2 * r);
    }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4; return t;
}

// One warm key from one side (casts soft shadows), one cool sky fill. Shadows stay blue-violet because the fill is cool.
export function lighting(scene, { dir = [-9, 15, 7], area = 18 } = {}) {
  const hemi = new THREE.HemisphereLight('#CFDCFF', '#A89FE0', 1.7); scene.add(hemi);
  const key = new THREE.DirectionalLight('#FFD79A', 2.0); key.position.set(...dir); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  const c = key.shadow.camera; c.left = -area * 1.25; c.right = area * 1.25; c.top = area; c.bottom = -area; c.near = 1; c.far = 70;
  key.shadow.radius = 4; key.shadow.bias = -.0005; key.shadow.normalBias = .03;
  scene.add(key, key.target); return { key, hemi };
}

// The model: a grass slab on a rounded earth base, plus a catcher that drops a violet shadow on the backdrop.
export function diorama(scene, { cx, cz, W, D }) {
  const tex = blotchTexture(PAL.grass, 7); tex.repeat.set(W / 10, D / 10);
  const grass = rb(W - .5, .4, D - .5, .2, mat('#FFFFFF', { map: tex })); grass.position.set(cx, -.2, cz);
  const soil = rb(W, 1.1, D, .35, mat(PAL.soil)); soil.position.set(cx, -.9, cz);
  const catcher = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.ShadowMaterial({ color: PAL.shadow, opacity: .3 }));
  catcher.rotation.x = -Math.PI / 2; catcher.position.y = -1.45; catcher.receiveShadow = true;
  scene.add(grass, soil, catcher); return { grass, soil };
}

// Swaying grass: tufts of three leaning blades, instanced; sway(t) is deterministic.
export function tufts(n, seed, box, avoid, colors = ['#A6EE74', '#8FE060', '#B6F286']) {
  const R = mulberry(seed);
  const blade = (rx, rz) => new THREE.ConeGeometry(.1, .42, 5).translate(0, .21, 0).rotateX(rx).rotateZ(rz);
  const geo = mergeGeometries([blade(0, 0), blade(.35, .2), blade(-.3, -.35)]);
  const m = new THREE.InstancedMesh(geo, mat('#FFFFFF', { emissive: '#6FBF4C', emissiveIntensity: .35 }), n), data = [];
  for (let i = 0; i < n; i++) {
    let x, z, tries = 0;
    do { x = box.cx + (R() * 2 - 1) * box.hx; z = box.cz + (R() * 2 - 1) * box.hz; } while (avoid(x, z) && ++tries < 50);
    data.push({ x, z, ph: R() * TAU, h: .7 + R() * .6, w: .8 + R() * .5, ry: R() * TAU });
    m.setColorAt(i, new THREE.Color(colors[(R() * colors.length) | 0]));
  }
  const o = new THREE.Object3D();
  m.sway = t => {
    data.forEach((d, i) => {
      o.position.set(d.x, 0, d.z);
      o.rotation.set(Math.sin(t * 1.4 + d.ph) * .13, d.ry, Math.cos(t * 1.1 + d.ph * 1.3) * .13);
      o.scale.set(d.w, d.h, d.w); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  };
  m.sway(0); return m;
}

// Rounded tree: trunk plus stacked crown balls. sway(t) leans it a little.
export function tree(seed, s = 1) {
  const R = mulberry(seed), g = new THREE.Group();
  const trunk = shaded(new THREE.Mesh(new THREE.CylinderGeometry(.2, .3, 1.2, 10), mat(PAL.wood))); trunk.position.y = .6;
  g.add(trunk);
  const cols = ['#4FA95A', '#5BB862', '#47A054'];
  [[1.25, 1.9], [.95, 2.7], [.65, 3.35]].forEach(([r, y], i) => {
    const b = shaded(new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), mat(cols[i]))); b.position.set((R() - .5) * .2, y, (R() - .5) * .2); g.add(b);
  });
  g.scale.setScalar(s); g.userData.ph = R() * TAU;
  g.sway = t => { g.rotation.z = Math.sin(t * .9 + g.userData.ph) * .018; g.rotation.x = Math.cos(t * .7 + g.userData.ph) * .012; };
  return g;
}

// Cream puff cloud; drifts with t.
export function cloud(seed, s = 1) {
  const R = mulberry(seed), g = new THREE.Group(), m = mat(PAL.cream, { emissive: PAL.cream, emissiveIntensity: .35 });
  for (let i = 0; i < 5; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(.9 + R() * .7, 16, 12), m);
    b.position.set((i - 2) * 1.0, (R() - .3) * .5, (R() - .5) * .8); b.scale.y = .7; b.castShadow = true; g.add(b);
  }
  g.scale.setScalar(s); return g;
}

// A small bird; flap(t) beats its wings.
export function bird() {
  const g = new THREE.Group(), m = mat('#6B5B7B');
  const body = shaded(new THREE.Mesh(new THREE.SphereGeometry(.28, 14, 10), m)); body.scale.set(1.3, .8, .8);
  const head = shaded(new THREE.Mesh(new THREE.SphereGeometry(.16, 12, 10), m)); head.position.set(.34, .08, 0);
  const beak = shaded(new THREE.Mesh(new THREE.ConeGeometry(.05, .16, 6), mat('#E8B060'))); beak.rotation.z = -Math.PI / 2; beak.position.set(.52, .06, 0);
  const wing = () => { const w = rb(.14, .03, .62, .015, m); const p = new THREE.Group(); w.position.z = .31; p.add(w); return p; };
  const wl = wing(), wr = wing(); wr.scale.z = -1; g.add(body, head, beak, wl, wr);
  g.flap = t => { const a = Math.sin(t * 16) * .8; wl.rotation.x = a; wr.rotation.x = -a; };
  return g;
}

// A butterfly that flutters in a small loop.
export function butterfly(c0, seed = 3) {
  const g = new THREE.Group(), m = mat('#FFE9A8', { emissive: '#FFE9A8', emissiveIntensity: .25 });
  const w = () => { const s = shaded(new THREE.Mesh(new THREE.SphereGeometry(.18, 10, 8), m)); s.scale.set(1, .12, 1.1); const p = new THREE.Group(); s.position.z = .17; p.add(s); return p; };
  const l = w(), r = w(); r.scale.z = -1; g.add(l, r, shaded(new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), mat(PAL.wood))));
  g.fly = t => {
    const a = t * .8 + seed;
    g.position.set(c0[0] + Math.cos(a) * 1.1, c0[1] + .6 + Math.sin(t * 1.9) * .15, c0[2] + Math.sin(a * 1.3) * .8);
    g.rotation.y = -a + Math.PI / 2; const f = Math.sin(t * 22) * .9; l.rotation.x = f; r.rotation.x = -f;
  };
  return g;
}

// Floating petals / dust, instanced and wrapped, driven by t.
export function petals(n, seed, box) {
  const R = mulberry(seed), geo = new THREE.SphereGeometry(.06, 6, 4);
  const m = new THREE.InstancedMesh(geo, mat('#FFF0D6', { emissive: '#FFF0D6', emissiveIntensity: .5 }), n), d = [];
  for (let i = 0; i < n; i++) d.push({ x: R(), z: R(), y: R(), vx: .25 + R() * .25, ph: R() * TAU });
  const o = new THREE.Object3D();
  m.drift = t => {
    d.forEach((p, i) => {
      const x = ((p.x * box.w + t * p.vx) % box.w + box.w) % box.w;
      o.position.set(box.x0 + x + Math.sin(t * .8 + p.ph) * .4, box.y0 + ((p.y * box.h + t * .12) % box.h) + Math.sin(t * 1.3 + p.ph) * .15, box.z0 + p.z * box.d);
      o.scale.set(1, .4, 1); o.rotation.set(t * .6 + p.ph, 0, t * .5); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  };
  m.drift(0); return m;
}

// Highlight strip that draws on along a path. strip.set(0..1) shows that fraction (give it an eased value).
export function drawOn(points, radius, color, minSegs = 64) {
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal');
  const segs = Math.max(minSegs, Math.round(curve.getLength() * 14)), radial = 8;
  const geo = new THREE.TubeGeometry(curve, segs, radius, radial, false);
  const mesh = new THREE.Mesh(geo, mat(color, { emissive: color, emissiveIntensity: .22 }));
  mesh.castShadow = true;
  mesh.set = f => { f = clamp(f); geo.setDrawRange(0, Math.floor(f * segs) * radial * 6); mesh.visible = f > 0; };
  mesh.set(0); return mesh;
}
export const circlePoints = (r, n = 96) => Array.from({ length: n + 1 }, (_, i) => new THREE.Vector3(Math.cos(i / n * TAU) * r, Math.sin(i / n * TAU) * r, 0));
