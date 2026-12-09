// Cone Wheels on a Curve: a 15 s Storybook Diorama explainer. render(t) is a pure function of t.
import { THREE, PAL, mat, rb, shaded, blotchTexture, lighting, diorama, tufts, tree, cloud, bird, butterfly, petals, drawOn, circlePoints } from './engine.js';
import { clamp, lerp, seg, ss, eio, eo, back, track, mulberry, TAU } from '/core/lib.js';
import { DUR, CAPS, T } from './timeline.js';

const W = innerWidth, H = innerHeight;
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.setClearColor(0x000000, 0);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
document.getElementById('stage').appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(28, W / H, .5, 140);
lighting(scene);

// ---------- track path: straight, a 90° left bend, straight. P(s) is the centre line by arc length ----------
const R = 6, LA = 9, LB = 5.5, G = 1.3, P0 = [-11, 3];
const LARC = Math.PI / 2 * R, LT = LA + LARC + LB, C = [P0[0] + LA, P0[1] - R];
function P(s) {
  let x, z, psi;
  if (s <= LA) { x = P0[0] + s; z = P0[1]; psi = 0; }
  else if (s <= LA + LARC) { const th = (s - LA) / R; x = C[0] + R * Math.sin(th); z = C[1] + R * Math.cos(th); psi = th; }
  else { x = C[0] + R; z = C[1] - (s - LA - LARC); psi = Math.PI / 2; }
  const dx = Math.cos(psi), dz = -Math.sin(psi);
  return { x, z, psi, dx, dz, nx: -dz, nz: dx };          // n = outer side of the bend
}
const rel = (s, out, fwd, up) => { const p = P(s); return [p.x + p.nx * out + p.dx * fwd, up, p.z + p.nz * out + p.dz * fwd]; };
const pathPts = []; for (let s = -2; s <= LT + 2; s += .5) pathPts.push(P(s));
const nearTrack = (x, z) => pathPts.some(p => Math.hypot(p.x - x, p.z - z) < 2.4);
const arcFactor = s => ss(seg(s, LA - .4, LA + .4)) * (1 - ss(seg(s, LA + LARC - .4, LA + LARC + .4)));

// ---------- the diorama ----------
const BASE = { cx: .8, cz: -.6, W: 28, D: 20.2 };
diorama(scene, BASE);
const ballastMat = mat('#FFFFFF', { map: blotchTexture(PAL.ballast, 11) });
(function ballast() {
  const prof = [[-1.45, 0], [-1.3, .09], [-1.1, .17], [1.1, .17], [1.3, .09], [1.45, 0]], K = prof.length, ds = .15;
  const s0 = -1.8, s1 = LT + 1.8, n = Math.ceil((s1 - s0) / ds), pos = [], uv = [], idx = [];
  for (let i = 0; i <= n; i++) { const s = s0 + i * ds, p = P(s); prof.forEach(([u, y], k) => { pos.push(p.x + p.nx * u, y, p.z + p.nz * u); uv.push(s * .25, k / (K - 1)); }); }
  for (let i = 0; i < n; i++) for (let k = 0; k < K - 1; k++) { const a = i * K + k, b = a + 1, c = a + K, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, ballastMat); m.castShadow = m.receiveShadow = true; scene.add(m);
})();
(function sleepers() {
  const geo = shaded(rb(.28, .1, 2.0, .045, mat(PAL.wood))).geometry, list = [];
  for (let s = -1.2; s < LT + 1.2; s += .7) list.push(s);
  const im = new THREE.InstancedMesh(geo, mat(PAL.wood), list.length), o = new THREE.Object3D();
  list.forEach((s, i) => { const p = P(s); o.position.set(p.x, .22, p.z); o.rotation.set(0, p.psi, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
  im.castShadow = im.receiveShadow = true; scene.add(im);
})();
const railPts = (off, s0 = -1.5, s1 = LT + 1.5, ds = .3) => { const a = []; for (let s = s0; s <= s1 + 1e-6; s += ds) { const p = P(s); a.push(new THREE.Vector3(p.x + p.nx * off, .33, p.z + p.nz * off)); } return a; };
[G / 2, -G / 2].forEach(off => {
  const c = new THREE.CatmullRomCurve3(railPts(off), false, 'centripetal');
  scene.add(shaded(new THREE.Mesh(new THREE.TubeGeometry(c, 240, .06, 8), mat(PAL.steel, { roughness: .7 }))));
});
// teaching strips on the bend: blue = inner rail, red = outer rail (same meaning all film)
const stripS = [LA - 1, LA + LARC + 1];
const blueStrip = drawOn(railPts(-G / 2, stripS[0], stripS[1], .25), .08, PAL.blue);
const redStrip = drawOn(railPts(G / 2, stripS[0], stripS[1], .25), .08, PAL.red);
scene.add(blueStrip, redStrip);

const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
// ---------- wheels: cone-shaped treads (exaggerated), flange on the inner side ----------
const rO = .37, SLOPE = .227, TREAD = .44, rcAt = a => rO + SLOPE * a;
const WG = new THREE.LatheGeometry([[0, 0], [.34, 0], [rO, .03], [rcAt(TREAD), TREAD], [.6, TREAD + .005], [.625, .47], [.625, .5], [.6, .52], [0, .52]].map(([r, a]) => new THREE.Vector2(r, a)), 56);
const stripeLine = [.02, .42].map(a => new THREE.Vector2(rcAt(a) + .014, a));
const steelM = mat('#AEB8C4', { roughness: .8, emissive: '#5B6573', emissiveIntensity: .22 }), limeM = mat(PAL.lime, { emissive: PAL.lime, emissiveIntensity: .45, side: THREE.DoubleSide });
function wheelset(hero) {
  const g = new THREE.Group(); g.rotation.order = 'YXZ'; const spins = [], o = { g, spins, hero };
  const axle = shaded(new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, G + .62, 12), steelM)); axle.rotation.x = Math.PI / 2; g.add(axle);
  g.add(at(rb(.3, .24, .3, .08, mat(PAL.wood)), 0, .13, 0));      // bearing block the chassis rests on
  [1, -1].forEach(sd => {
    const spin = new THREE.Group(); spin.position.z = sd * (G / 2 + .2);
    const w = shaded(new THREE.Mesh(WG, steelM)); w.rotation.x = -sd * Math.PI / 2; spin.add(w);
    if (hero) { const st = new THREE.Mesh(new THREE.LatheGeometry(stripeLine, 8, 0, .24), limeM); st.rotation.x = -sd * Math.PI / 2; spin.add(st); (o.stripes = o.stripes || []).push(st); }
    g.add(spin); spins.push(spin);
  });
  if (hero) { o.ringO = drawOn(circlePoints(.4), .03, PAL.red); o.ringI = drawOn(circlePoints(.4), .03, PAL.blue); g.add(o.ringO, o.ringI); }
  scene.add(g); return o;
}
// state of a wheelset at arc length s: lateral shift toward the outer rail, and rolling angle
function setWheelset(w, s, shift, ang, t) {
  const p = P(s), sh = shift * arcFactor(s);
  w.g.position.set(p.x + p.nx * sh, .39 + .415, p.z + p.nz * sh);
  w.g.rotation.y = p.psi; w.g.rotation.x = -Math.atan((.454 * sh) / G);
  w.spins.forEach(sp => sp.rotation.z = -ang);
  if (w.hero) {
    const rOut = rcAt(.2 + sh), rIn = rcAt(.2 - sh);
    w.ringO.position.z = G / 2 - sh; w.ringO.scale.setScalar((rOut + .018) / .4);
    w.ringI.position.z = -G / 2 - sh; w.ringI.scale.setScalar((rIn + .018) / .4);
    w.ringO.set(eo(seg(t, ...T.redRing))); w.ringI.set(eo(seg(t, ...T.blueRing)));
    const k = ss(seg(t, ...T.dots)); w.stripes.forEach(st => { st.scale.y = Math.max(.001, k); st.visible = k > 0; });
  }
}

// ---------- vehicles: locomotive (body lifts off) and a log wagon ----------
const bodyM = mat(PAL.body), woodM = mat(PAL.wood), darkM = mat('#6E7782', { roughness: .8 });
function loco() {
  const g = new THREE.Group(), lid = new THREE.Group(); g.add(lid);
  g.add(at(rb(3.3, .16, .34, .06, darkM), 0, 1.0, 0));
  lid.add(at(rb(3.1, .16, 1.3, .07, woodM), 0, 1.58, 0));
  const boiler = shaded(new THREE.Mesh(new THREE.CapsuleGeometry(.5, 1.0, 8, 20), bodyM)); boiler.rotation.z = Math.PI / 2; boiler.position.set(.55, 2.2, 0); lid.add(boiler);
  [.05, .95].forEach(x => { const b = shaded(new THREE.Mesh(new THREE.CylinderGeometry(.515, .515, .1, 20), woodM)); b.rotation.z = Math.PI / 2; b.position.set(x, 2.2, 0); lid.add(b); });
  lid.add(at(rb(1.0, 1.2, 1.15, .14, bodyM), -.95, 2.26, 0));
  lid.add(at(rb(1.25, .14, 1.35, .07, woodM), -.95, 2.93, 0));
  const ch = shaded(new THREE.Mesh(new THREE.CylinderGeometry(.14, .17, .5, 14), woodM)); ch.position.set(1.0, 2.88, 0); lid.add(ch);
  lid.add(at(shaded(new THREE.Mesh(new THREE.SphereGeometry(.22, 14, 10), woodM)), .3, 2.72, 0));
  lid.add(at(shaded(new THREE.Mesh(new THREE.SphereGeometry(.15, 12, 10), mat(PAL.cream, { emissive: PAL.cream, emissiveIntensity: .4 }))), 1.58, 2.2, 0));
  scene.add(g); return { g, lid };
}
function wagon() {
  const g = new THREE.Group();
  g.add(at(rb(2.7, .16, .34, .06, darkM), 0, 1.0, 0));
  g.add(at(rb(2.6, .16, 1.3, .07, woodM), 0, 1.58, 0));
  g.add(at(rb(2.4, .75, 1.15, .12, bodyM), 0, 2.03, 0));
  [-.65, 0, .65].forEach(x => { const l = shaded(new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, .95, 14), mat(PAL.log))); l.rotation.x = Math.PI / 2; l.position.set(x, 2.58, 0); g.add(l); });
  scene.add(g); return { g };
}
const L = loco(), WG1 = wagon();
const link = rb(.7, .1, .16, .04, darkM); scene.add(link);
const wsL = [wheelset(true), wheelset(false)], wsW = [wheelset(false), wheelset(false)];     // [front, rear]
const WB_L = 1.9, WB_W = 1.5, GAP = 3.4;
function placeBody(grp, sf, sr) {
  const a = P(sf), b = P(sr), dx = a.x - b.x, dz = a.z - b.z;
  grp.position.set((a.x + b.x) / 2, 0, (a.z + b.z) / 2); grp.rotation.y = Math.atan2(-dz, dx); return { dx, dz };
}

// ---------- the timeline of the action ----------
const sC = t => {                                   // arc length of the locomotive's centre
  if (t <= 2.4) return 1.6 + 2.6 * t;
  if (t <= 3.2) { const u = (t - 2.4) / .8; return 7.84 + 2.08 * (u - u * u / 2); }
  if (t <= T.roll1[0]) return 8.88;
  if (t <= T.roll1[1]) return 8.88 + 1.0 * eio((t - T.roll1[0]) / (T.roll1[1] - T.roll1[0]));
  if (t <= T.roll2) return 9.88;
  const u = t - T.roll2; return 9.88 + (u < .8 ? 1.875 * u * u : 3.0 * (u - .4));
};
const lidY = t => 2.4 * back(seg(t, ...T.lift), 1.2) * (1 - ss(seg(t, ...T.lower)));
const shiftG = t => .12 * eio(seg(t, ...T.slide));

// ---------- ambient life ----------
const grassBox = { cx: BASE.cx, cz: BASE.cz, hx: BASE.W / 2 - .9, hz: BASE.D / 2 - .9 };
const tf = tufts(360, 21, grassBox, nearTrack); scene.add(tf);
const trees = [[8.5, -7, 1.1], [11.8, -3.5, 1.3], [9.5, 1.8, 1.0], [-9, -7.4, 1.2], [-4.5, -8.6, .95], [12.6, 4.6, 1.1], [-12, -3.4, .9], [6.5, -9, .9], [12.4, 8.0, 1.0], [-12, 8.4, .9]]
  .map(([x, z, s], i) => { const t = tree(30 + i, s); t.position.set(x, 0, z); scene.add(t); return t; });
const clouds = [[-7, 5.5, -13.5, 1.2, 2], [6, 6.5, -15, 1.5, 3], [17.5, 6, -4, 1.1, 4], [-17, 5.5, 3, 1.3, 5], [15.5, 6, 12.5, 1.2, 6]]
  .map(([x, y, z, s, sd]) => { const c = cloud(sd, s); c.position.set(x, y, z); c.userData.x0 = x; scene.add(c); return c; });
const flowers = new THREE.Group(); { const R_ = mulberry(5); for (let i = 0; i < 26; i++) { const f = shaded(new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), mat(i % 3 ? '#FFF6DA' : '#FFE9A8', { emissive: '#FFF0C8', emissiveIntensity: .6 }))); f.position.set(-10.3 + (R_() - .5) * 2.6, .22, 7.6 + (R_() - .5) * 1.4); flowers.add(f); } } scene.add(flowers);
const fly = butterfly([-10.3, .2, 7.6]); scene.add(fly);
const pet = petals(40, 9, { x0: -13, w: 28, y0: .8, h: 3.6, z0: -10, d: 15 }); scene.add(pet);
const brd = bird(); scene.add(brd);

// ---------- camera: smooth keyframed glide ----------
const sF = 8.88 + .95;                            // front wheelset of the locomotive while it stands
const camPos = track([
  [0, [-6.5, 22, 9.4]], [2.0, [-3.8, 22, 8.9]], [3.75, [-.4, 19.5, 8.0]], [5.6, [1.0, 16, 9.0]], [7.5, [3.2, 8.5, 10.4]],
  [8.5, rel(sF, 10.5, 3.5, 6.0)], [9.4, rel(sF, 3.8, 4.6, 2.9)], [10.4, rel(sF + .05, .9, 6.2, 3.1)], [11.25, rel(sF + 1, 1.3, 6.6, 3.5)],
  [12.8, [1.0, 11.5, 9.5]], [15, [1.8, 22, 8.5]],
]);
const camLook = track([
  [0, [-6.5, 0, 4.9]], [2.0, [-3.8, 0, 4.4]], [3.75, [-.4, 0, 3.8]], [5.6, [1.6, 0, 1.2]], [7.5, [.2, .6, 1.8]],
  [8.5, rel(sF - .4, 0, 0, 2.2)], [9.4, rel(sF, 0, 0, .95)], [10.4, rel(sF + .05, 0, 0, .9)], [11.25, rel(sF + 1, 0, 0, .9)],
  [12.8, [.6, 0, 2.0]], [15, [1.2, 0, .6]],
]);

// ---------- captions: cream on a soft dark pill, bottom third ----------
const capEls = CAPS.map(c => { const e = document.createElement('div'); e.className = 'cap'; e.textContent = c.text; document.getElementById('caps').appendChild(e); return e; });
function captions(t) {
  CAPS.forEach((c, i) => {
    const a = Math.min(seg(t, c.t0, c.t0 + .35), 1 - seg(t, c.t1 - .3, c.t1)), e = capEls[i];
    e.style.opacity = a.toFixed(3); e.style.transform = `translateX(-50%) translateY(${((1 - eo(Math.min(1, a * 1.0))) * 14).toFixed(1)}px)`;
  });
}

function update(t) {
  const sc = sC(t), sh = shiftG(t), ang = (sc - 3) / .415;
  tf.sway(t); trees.forEach(x => x.sway(t)); pet.drift(t); fly.fly(t);
  clouds.forEach((c, i) => c.position.x = c.userData.x0 + t * (.22 + i * .03));
  brd.position.set(lerp(-6, 10, seg(t, ...T.bird)), 5.2 + Math.sin(t * 2) * .12, lerp(-3.8, -2.2, seg(t, ...T.bird))); brd.rotation.y = -.15; brd.flap(t); brd.visible = t >= T.bird[0] && t <= T.bird[1];
  // locomotive
  const sfL = sc + WB_L / 2, srL = sc - WB_L / 2, sw = sc - GAP, sfW = sw + WB_W / 2, srW = sw - WB_W / 2;
  placeBody(L.g, sfL, srL); L.lid.position.y = lidY(t);
  placeBody(WG1.g, sfW, srW);
  setWheelset(wsL[0], sfL, sh, ang, t); setWheelset(wsL[1], srL, sh, ang, t);
  setWheelset(wsW[0], sfW, sh, ang, t); setWheelset(wsW[1], srW, sh, ang, t);
  // coupling link between the two chassis ends
  const pa = P(sc - 1.65), pb = P(sw + 1.35), mx = (pa.x + pb.x) / 2, mz = (pa.z + pb.z) / 2, d = Math.hypot(pa.x - pb.x, pa.z - pb.z);
  link.position.set(mx, 1.0, mz); link.rotation.y = Math.atan2(-(pa.z - pb.z), pa.x - pb.x); link.scale.x = (d + .3) / .7;
  blueStrip.set(eo(seg(t, ...T.blueStrip))); redStrip.set(eo(seg(t, ...T.redStrip)));
  const cp = camPos(t), cl = camLook(t); camera.position.set(...cp); camera.up.set(0, 1, 0); camera.lookAt(...cl);
}
window.DUR = DUR;
window.render = t => { update(t); renderer.render(scene, camera); captions(t); };
window.TEXTS = t => CAPS.map((c, i) => ({ c, e: capEls[i] })).filter(({ c }) => t >= c.t0 && t <= c.t1)
  .map(({ c, e }) => ({ id: c.id, text: c.text, x0: e.offsetLeft - e.offsetWidth / 2, y0: e.offsetTop, x1: e.offsetLeft + e.offsetWidth / 2, y1: e.offsetTop + e.offsetHeight }));
window.EV = [
  { t: 0, type: 'roll', on: 1 }, { t: T.stop, type: 'stop' }, { t: T.blueStrip[1], type: 'pluck', n: 0 }, { t: T.redStrip[1], type: 'pluck', n: 1 },
  { t: T.lift[0], type: 'lift' }, { t: T.lift[1], type: 'tap' }, { t: T.slide[0], type: 'slide' }, { t: T.redRing[1], type: 'tick', n: 0 }, { t: T.blueRing[1], type: 'tick', n: 1 },
  { t: T.dots[0], type: 'dots' }, { t: T.roll1[0], type: 'roll', on: 1 }, { t: T.roll1[1], type: 'roll', on: 0 }, { t: T.lower[0], type: 'lower' }, { t: T.lower[1], type: 'thud' }, { t: T.roll2, type: 'roll', on: 1 }, { t: T.bird[0], type: 'bird' },
];
await document.fonts.load("600 58px 'Fredoka'"); await document.fonts.ready;
render(0); window.READY = true;
