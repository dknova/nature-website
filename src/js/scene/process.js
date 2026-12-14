/* "Care in every step": a realistic Three.js diorama, one station per process step. The section is pinned while you scroll: scroll progress moves the camera from station to station (each step dwells, then glides on). Clicking a step scrolls to it. */
(() => {
const host = document.getElementById('proc-stage');
if (!host || !window.THREE) return;
const T = THREE, GAP = 12, NAMES = ['Source', 'Select', 'Prepare', 'Pack', 'Deliver'];
let ren;
try { ren = new T.WebGLRenderer({antialias: true, alpha: true}); } catch (e) { host.style.display = 'none'; return; }
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
ren.setPixelRatio(Math.min(devicePixelRatio, 2)); ren.outputEncoding = T.sRGBEncoding; ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1;
ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; host.prepend(ren.domElement);
const C = h => new T.Color(h).convertSRGBToLinear(); /* hex is sRGB; scene is lit in linear and output as sRGB */
const scene = new T.Scene(); scene.fog = new T.Fog(C(0xecd9b5), 22, 55);
const cam = new T.PerspectiveCamera(36, 1, .1, 100), look = new T.Vector3(0, 1.5, 0);
const G = {sph: new T.SphereGeometry(1, 16, 12), box: new T.BoxGeometry(1, 1, 1), cyl: new T.CylinderGeometry(1, 1, 1, 24)};

/* soft daylight environment for reflections on steel and plastic */
{ const es = new T.Scene(), eg = new T.SphereGeometry(30, 24, 12), p = eg.attributes.position, col = [];
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 30, c = y > 0 ? C(0xfff3dc).lerp(C(0xcfe3f2), y) : C(0xc7b393).lerp(C(0x6b5a40), -y); col.push(c.r, c.g, c.b); }
  eg.setAttribute('color', new T.Float32BufferAttribute(col, 3)); es.add(new T.Mesh(eg, new T.MeshBasicMaterial({vertexColors: true, side: T.BackSide})));
  [[8, 10, 6, 7, .3, 4], [-12, 5, 2, .3, 6, 8]].forEach(([x, y, z, a, b, c]) => { const m = new T.Mesh(G.box, new T.MeshBasicMaterial({color: new T.Color().setScalar(7)})); m.position.set(x, y, z); m.scale.set(a, b, c); es.add(m); });
  scene.environment = new T.PMREMGenerator(ren).fromScene(es, .04).texture; }
scene.add(new T.HemisphereLight(C(0xfff4e0), C(0x9a8a6a), .55));
const sun = new T.DirectionalLight(C(0xffe9c4), 1.7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0005;
Object.assign(sun.shadow.camera, {left: -11, right: 11, top: 9, bottom: -9, near: 1, far: 45}); scene.add(sun, sun.target);

const M = (c, o) => new T.MeshStandardMaterial(Object.assign({color: C(c), roughness: .6}, o || {}));
const add = (g, m, x, y, z, p) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; (p || scene).add(o); return o; };
const box = (c, sx, sy, sz, x, y, z, p, o) => { const m = add(G.box, c.isMaterial ? c : M(c, o), x, y, z, p); m.scale.set(sx, sy, sz); return m; };
const cyl = (c, rx, h, x, y, z, p, o) => { const m = add(G.cyl, c.isMaterial ? c : M(c, o), x, y, z, p); m.scale.set(rx, h, rx); return m; };
const bit = (c, s, x, y, z, p, k) => { const o = add(G.sph, M(c, {roughness: .5}), x, y, z, p); o.scale.set(s, s * (k || 1.4), s * .8); return o; };
const STEEL = {metalness: .9, roughness: .28};
const tex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
const speck = (base, dots) => (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); g.globalAlpha = .3; for (let i = 0; i < 1400; i++) { g.fillStyle = dots[i % dots.length]; g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 3, 2 + Math.random() * 3); } g.globalAlpha = 1; };
const brand = (g, w, h) => { g.fillStyle = '#f3ead7'; g.fillRect(0, 0, w, h); g.fillStyle = '#0f2a22'; g.fillRect(0, h * .72, w, h * .28); g.fillStyle = '#d9a441'; g.fillRect(0, h * .7, w, 8);
  g.textAlign = 'center'; g.fillStyle = '#0f2a22'; g.font = '800 ' + h * .3 + 'px sans-serif'; g.fillText('NATURÉ', w / 2, h * .46); g.font = '600 ' + h * .1 + 'px sans-serif'; g.fillText('the art of good food', w / 2, h * .62); };
const COL = [0xd9a441, 0xe9dcbb, 0x6fae8c, 0xc23a55], clamp = v => Math.min(1, Math.max(0, v));
const st = [0, 1, 2, 3, 4].map(i => { const g = new T.Group(); g.position.x = i * GAP; scene.add(g); return g; });
box(M(0xffffff, {map: tex(256, 256, speck('#b8ae8e', ['#a39a7a', '#cbc2a2', '#8f876a']), [24, 4]), roughness: .95}), 84, .5, 18, 2 * GAP, -.25, 0);

/* 01 Source: wheat on a tilled bed, swaying */
const plants = [], soil = tex(256, 256, speck('#5b3f26', ['#4a3220', '#6b4c30', '#3d2a1a']), [6, 3]);
box(M(0xffffff, {map: soil, roughness: 1}), 9.6, .16, 6, 0, .08, 0, st[0]);
for (let k = 0; k < 24; k++) {
  const g = new T.Group(); g.position.set((k % 6 - 2.5) * 1.45 + Math.sin(k * 3) * .15, .16, (Math.floor(k / 6) - 1.5) * 1.15); st[0].add(g);
  const h = 2.1 + (k * 7 % 5) * .08; add(new T.CylinderGeometry(.018, .04, 1, 6), M(0xb39a45), 0, h / 2, 0, g).scale.y = h;
  for (let j = 0; j < 12; j++) { const s = bit([0xd9a441, 0xcf9a3a, 0xe2b457][j % 3], .07, (j % 2 ? .06 : -.06), h - .5 + j * .09, 0, g, 1.7); s.rotation.z = j % 2 ? -.4 : .4; }
  for (let j = 0; j < 3; j++) { const a = add(G.cyl, M(0xcdaa58), (j - 1) * .035, h + .3, 0, g); a.scale.set(.004, .5, .004); a.rotation.z = (j - 1) * .12; }
  for (let j = 0; j < 2; j++) { const l = add(G.sph, M(0x93a850), (j ? .22 : -.22), .55 + j * .3, 0, g); l.scale.set(.05, .55, .012); l.rotation.z = j ? -.6 : .6; }
  g.userData.ph = k; plants.push(g);
}

/* 02 Select: a rubber belt on a steel frame; pieces that look wrong are flicked into a bin at the gate */
const beltTex = tex(64, 64, (g, w, h) => { g.fillStyle = '#1d2321'; g.fillRect(0, 0, w, h); g.fillStyle = '#2b3330'; g.fillRect(0, 0, 6, h); }, [6, 1]);
box(M(0xffffff, {map: beltTex, roughness: .85}), 10, .18, 1.7, 0, .81, 0, st[1]);
[.97, -.97].forEach(z => box(0xcfd6d4, 10.2, .22, .1, 0, .8, z, st[1], STEEL));
[[-4.6, .88], [-4.6, -.88], [4.6, .88], [4.6, -.88]].forEach(([x, z]) => cyl(0xcfd6d4, .06, .75, x, .4, z * 1.1, st[1], STEEL));
[-5, 5].forEach(x => { const r = cyl(0x9aa3a0, .22, 1.8, x, .81, 0, st[1], STEEL); r.rotation.x = Math.PI / 2; });
[1.05, -1.05].forEach(z => cyl(0xcfd6d4, .07, 1.3, .8, 1.5, z, st[1], STEEL)); box(0xcfd6d4, .14, .14, 2.2, .8, 2.15, 0, st[1], STEEL);
const lamp = add(G.sph, new T.MeshStandardMaterial({color: C(0x601010), emissive: C(0xff2a1a), emissiveIntensity: .3}), .8, 1.95, 0, st[1]); lamp.scale.setScalar(.14);
box(0x2c3330, 2.2, .15, 2, 1.2, .3, -1.7, st[1], STEEL); [[1.2, -.7, 2.2, .1], [1.2, -2.7, 2.2, .1], [.1, -1.7, .1, 2], [2.3, -1.7, .1, 2]].forEach(([x, z, a, b]) => box(0x2c3330, a, .75, b, x, .65, z, st[1], STEEL));
const items = Array.from({length: 12}, (_, k) => { const bad = k % 4 === 2, b = bit(bad ? 0x3b2c1f : [0xc98a43, 0xe3d4a8, 0x8bb27a][k % 3], bad ? .14 : .2, 0, 1, 0, st[1], bad ? 1 : 1.5); b.userData = {k, bad}; return b; });

/* 03 Prepare: ingredients mixed in a stainless bowl */
{ const pts = [], R = 1.9; for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI / 2; pts.push(new T.Vector2(Math.sin(a) * R, 2 - Math.cos(a) * R)); }
  pts.push(new T.Vector2(1.96, 2), new T.Vector2(1.96, 2.05), new T.Vector2(1.89, 2.05));
  for (let i = 14; i >= 0; i--) { const a = i / 14 * Math.PI / 2; pts.push(new T.Vector2(Math.sin(a) * 1.84, 2.06 - Math.cos(a) * 1.84)); }
  add(new T.LatheGeometry(pts, 56), M(0xdde3e1, {metalness: 1, roughness: .2, side: T.DoubleSide}), 0, 0, 0, st[2]); }
cyl(0x4a504e, .9, .1, 0, .05, 0, st[2], STEEL);
const beads = Array.from({length: 54}, (_, k) => { const b = bit([0xe3d4a8, 0xb07a3c, 0x7fae6c, 0xc23a55][k % 4], .15, 0, 0, 0, st[2]); b.userData = {r: .25 + (k * .37 % 1.15), a: k * 2.4, s: .5 + (k % 5) * .12}; return b; });
cyl(0x2c3330, .16, 5, -2.5, 2.5, 0, st[2], STEEL); box(0x2c3330, 2.9, .3, .4, -1.1, 4.8, 0, st[2], STEEL); box(0x39413e, .9, .7, .8, 0, 4.8, 0, st[2], {roughness: .4});
const paddle = new T.Group(); paddle.position.y = 1.05; st[2].add(paddle);
box(0xcfd6d4, 2.3, .1, .28, 0, 0, 0, paddle, STEEL); cyl(0xcfd6d4, .07, 3.7, 0, 1.85, 0, paddle, STEEL);

/* 04 Pack: grains drop into a pouch, then a heated sealer bar slides in and presses the top shut */
const label = tex(512, 768, (g, w, h) => { g.fillStyle = '#f3ead7'; g.fillRect(0, 0, w, h); g.fillStyle = '#0f2a22'; g.fillRect(0, 0, w, 150); g.fillStyle = '#d9a441'; g.fillRect(0, 150, w, 8);
  g.textAlign = 'center'; g.font = '800 82px sans-serif'; g.fillText('NATURÉ', w / 2, 106); g.fillStyle = '#2a1c10'; g.fillRect(90, 220, 332, 290);
  for (let i = 0; i < 220; i++) { g.fillStyle = ['#e3d4a8', '#b07a3c', '#7fae6c', '#c23a55', '#d9a441'][i % 5]; g.beginPath(); g.ellipse(100 + Math.random() * 312, 230 + Math.random() * 270, 12, 8, Math.random() * 3, 0, 7); g.fill(); }
  g.fillStyle = '#0f2a22'; g.font = '800 58px sans-serif'; g.fillText('Original Mix', w / 2, 610); g.font = '600 28px sans-serif'; g.fillText('grains · nuts · seeds · fruit', w / 2, 660); });
const pillow = (w, h, b) => { const g = new T.PlaneGeometry(w, h, 24, 36), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = Math.abs(p.getX(i)) / (w / 2), y = Math.abs(p.getY(i)) / (h / 2); p.setZ(i, b * (1 - Math.pow(x, 2.2)) * (1 - Math.pow(y, 2.2))); } g.computeVertexNormals(); return g; };
const pg = new T.Group(); pg.position.y = 1.72; st[3].add(pg);
const film = o => new T.MeshPhysicalMaterial(Object.assign({color: C(0xffffff), roughness: .38, clearcoat: .6, clearcoatRoughness: .3}, o));
const pf = add(pillow(1.9, 2.7, .3), film({map: label}), 0, 0, 0, pg), pb = add(pillow(1.9, 2.7, .3), film({color: C(0xe9dfc6)}), 0, 0, 0, pg); pb.rotation.y = Math.PI;
const crimp = tex(64, 64, (g, w, h) => { g.fillStyle = '#e6dcc0'; g.fillRect(0, 0, w, h); g.fillStyle = '#b9ac88'; for (let i = 0; i < 64; i += 8) g.fillRect(0, i, w, 3); }, [1, 1]);
[1.4, -1.4].forEach(y => box(M(0xffffff, {map: crimp, roughness: .5}), 1.9, .2, .09, 0, y, 0, pg));
box(0x4a504e, 2.8, .3, 1.6, 0, .2, 0, st[3], {metalness: .5, roughness: .5});
const funnel = add(new T.CylinderGeometry(1, .22, 1.2, 28, 1, true), M(0xdde3e1, {metalness: 1, roughness: .22, side: T.DoubleSide}), 0, 5.2, 0, st[3]);
cyl(0x2c3330, .12, 5.6, 1.9, 2.8, -.8, st[3], STEEL); box(0x2c3330, 2.1, .2, .2, 1, 5.5, -.8, st[3], STEEL);
const fall = Array.from({length: 12}, (_, k) => bit(COL[k % 4], .1, 0, 0, 0, st[3]));
const bar = box(0xb9c2c0, 2.1, .3, .7, 0, 3.3, -3, st[3], STEEL);
box(new T.MeshStandardMaterial({color: C(0x7a2a00), emissive: C(0xff6a1a), emissiveIntensity: 1.6}), 2, .05, .5, 0, -.15, 0, bar);

/* 05 Deliver: the packed product travels on; road and scenery slide past */
box(M(0xffffff, {map: tex(256, 128, speck('#2a2e2d', ['#3b403e', '#1c1f1e', '#4a4f4d']), [8, 1]), roughness: .95}), 30, .12, 3.6, 0, .06, 0, st[4]);
const dashes = Array.from({length: 11}, () => box(0xf3ead7, 1, .02, .14, 0, .13, 0, st[4], {roughness: .7}));
const scenery = Array.from({length: 7}, (_, k) => { const g = new T.Group(); g.position.z = -3.4 - (k % 2) * .8; st[4].add(g);
  if (k % 2) { cyl(0x5a3d22, .1, 1.1, 0, .55, 0, g); [[0, 1.6, 0, .7], [.3, 1.3, .1, .5]].forEach(([x, y, z, s]) => { const c = add(G.sph, M([0x4f8a52, 0x5d9a5a][k % 2], {roughness: .9}), x, y, z, g); c.scale.setScalar(s); }); }
  else { const c = add(G.sph, M(0x5f9a56, {roughness: .9}), 0, .4, 0, g); c.scale.set(.8, .5, .6); } return g; });
const truck = new T.Group(); st[4].add(truck);
const sideM = M(0xffffff, {map: tex(512, 256, brand), roughness: .45}), plain = M(0xf3ead7, {roughness: .45});
/* hollow cargo body with two hinged rear doors */
const sides = [plain, plain, plain, plain, sideM, sideM], inner = M(0x8a7a5e, {roughness: .8});
[.815, -.815].forEach(z => { box(plain, 3.2, 1.9, .07, -.7, 1.65, z, truck).material = sides; });
box(plain, 3.2, .07, 1.7, -.7, 2.565, 0, truck); box(inner, 3.2, .1, 1.7, -.7, .72, 0, truck); box(inner, .07, 1.9, 1.7, .865, 1.65, 0, truck);
const doors = [1, -1].map(s => { const h = new T.Group(); h.position.set(-2.33, 1.65, s * .85); truck.add(h);
  box(plain, .07, 1.9, .845, 0, 0, -s * .425, h); box(0x0f2a22, .09, .3, .845, 0, -.6, -s * .425, h); box(0xcfd6d4, .05, .9, .06, -.06, 0, -s * .72, h, STEEL); h.userData.s = s; return h; });
/* the sealed pack rides a loading belt into the truck */
const parcel = pg.clone(); parcel.scale.setScalar(.5); parcel.visible = false; st[4].add(parcel);
const loader = new T.Group(); st[4].add(loader);
box(M(0x2b3330, {roughness: .85}), 4, .12, 1, -4.45, .65, 0, loader); [.54, -.54].forEach(z => box(0xcfd6d4, 4, .14, .08, -4.45, .65, z, loader, STEEL));
[-6.2, -2.8].forEach(x => [.45, -.45].forEach(z => cyl(0xcfd6d4, .05, .5, x, .36, z, loader, STEEL)));
let load = 0, camOff = 0;
const ease = (a, b) => { const v = clamp((load - a) / (b - a)); return v * v * (3 - 2 * v); };
box(0xd9a441, 1.3, 1.3, 1.6, 1.6, 1.3, 0, truck, {roughness: .35, metalness: .3}); box(0x1b2a33, .05, .6, 1.3, 2.26, 1.6, 0, truck, {roughness: .1, metalness: .6});
[.81, -.81].forEach(z => box(0x1b2a33, .8, .5, .03, 1.7, 1.6, z, truck, {roughness: .1, metalness: .6}));
box(0x2c3330, .25, .3, 1.75, 2.3, .6, 0, truck, STEEL); [.55, -.55].forEach(z => { const l = add(G.sph, new T.MeshStandardMaterial({color: C(0xfff2c0), emissive: C(0xfff2c0), emissiveIntensity: 1.8}), 2.27, .95, z, truck); l.scale.set(.1, .1, .16); });
const wheels = [[-1.6, .85], [-1.6, -.85], [-.2, .85], [-.2, -.85], [1.6, .85], [1.6, -.85]].map(([x, z]) => {
  const w = new T.Group(); w.position.set(x, .5, z); truck.add(w); const s = z > 0 ? 1 : -1;
  const t = add(G.cyl, M(0x141716, {roughness: .9}), 0, 0, 0, w); t.rotation.x = Math.PI / 2; t.scale.set(.5, .34, .5);
  const r = add(G.cyl, M(0xcfd6d4, STEEL), 0, 0, s * .02, w); r.rotation.x = Math.PI / 2; r.scale.set(.3, .36, .3); box(0x39413e, .5, .07, .02, 0, 0, s * .19, w, STEEL); return w; });

/* labels and stepping */
const tag = document.createElement('div'); tag.className = 'proc-tag'; host.appendChild(tag);
const rows = [...document.querySelectorAll('#process .steps li')];
const sec = document.getElementById('process');
let cur = -1, camX = 0, tgtX = 0;
function setStep(i) { if (i === cur) return; cur = i; tag.innerHTML = `<span>0${i + 1}</span> ${NAMES[i]}`; rows.forEach((r, j) => r.classList.toggle('on', j === i)); }
const span = () => Math.max(1, sec.offsetHeight - innerHeight), top0 = () => sec.getBoundingClientRect().top + scrollY;
function go(i) { const y = top0() + (i === 4 ? 4.9 : i + .3) / 6 * span(); if (window.lenis) lenis.scrollTo(y, {duration: 1.3}); else scrollTo({top: y, behavior: calm ? 'auto' : 'smooth'}); }
let dv = 0, sm = 0; /* dv: progress through the last station (load, then drive off) */
function read() { const q = clamp(-sec.getBoundingClientRect().top / span()) * 6; dv = clamp((q - 4) / 1.9);
  const i = Math.min(4, Math.floor(q)), f = i === 4 ? 0 : q - i, e = clamp((f - .6) / .4);
  tgtX = (i + e * e * (3 - 2 * e)) * GAP; setStep(f > .8 ? i + 1 : i); }
rows.forEach((r, i) => { r.tabIndex = 0; r.onclick = () => go(i); r.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(i); } }; });
addEventListener('scroll', read, {passive: true}); addEventListener('resize', read); read(); camX = tgtX;

function size() { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
new ResizeObserver(size).observe(host); size();

const clock = new T.Clock(); let t = 0, vis = false, run = false;
function frame() {
  if (!vis) { run = false; return; } requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), .05); if (!calm) t += dt;
  /* loading and drive-off both follow the scroll position, so they reverse when you scroll up */
  sm += (dv - sm) * (calm ? 1 : .12); if (sm < .002) sm = 0;
  load = calm ? (cur === 4 ? 9 : 0) : clamp(sm / .55) * 3.9;
  const drive = calm ? 0 : clamp((sm - .57) / .43), tx = drive * drive * 14;
  const open = ease(.2, 1) - ease(3.1, 3.9);
  plants.forEach(g => { g.rotation.z = Math.sin(t * 1.4 + g.userData.ph * .7) * .05; });
  let near = 0;
  items.forEach(b => { const {k, bad} = b.userData, x = -4.6 + ((t * 1.1 + k * .8) % 9.6), d = Math.max(0, x - .8);
    if (bad && d) { const u = Math.min(d * 1.3, 1.2); b.position.set(.8 + Math.min(u, .6) * .6 + (k % 3) * .2, Math.max(1.02 - u * u * 3.5, .56 + (k % 3) * .04), -.85 - Math.min(u * 2, 1.4) - (k % 2) * .3); b.rotation.set(u * 2, u, u * 3); }
    else { b.position.set(x, 1.02, 0); b.rotation.set(0, k, 0); }
    if (bad && Math.abs(x - .8) < .6) near = 1; });
  lamp.material.emissiveIntensity = near ? 2.6 : .3; beltTex.offset.x = -(t * 1.1) / (10 / 6);
  beads.forEach(b => { const u = b.userData, a = u.a + t * u.s, r = u.r * 1.15; b.position.set(Math.cos(a) * r, 2.06 - Math.sqrt(3.3856 - r * r) + .17 + Math.sin(a * 2) * .05, Math.sin(a) * r); b.rotation.y = a; });
  paddle.rotation.y = t * 1.6;
  const p = (t % 4) / 4, zin = clamp((p - .5) / .12) - clamp((p - .88) / .12);
  bar.position.z = -3 * (1 - zin); bar.position.y = 3.3 - (zin === 1 ? .12 : 0);
  fall.forEach((b, k) => { b.visible = p < .5; b.position.set(Math.sin(k * 5) * .12, 4.6 - ((t * .9 + k / 12) % 1) * 1.8, 0); });
  pg.scale.y = 1 + (p > .5 && p < .9 ? .02 : 0);
  dashes.forEach((d, k) => { d.position.x = -10 + ((k * 1.8) % 19.8 + 19.8) % 19.8; });
  scenery.forEach((s, k) => { s.position.x = ((k * 4) % 28 + 28) % 28 - 14; });
  truck.position.set(tx, drive ? Math.sin(t * 9) * .02 : 0, 0); wheels.forEach(w => { w.rotation.z = -tx / .5; });
  doors.forEach(d => { d.rotation.y = d.userData.s * 1.9 * open; });
  parcel.visible = load > 0 && load < 3.9; parcel.position.set(-5.8 + 4.3 * ease(.9, 2.9), 1.52, 0); pg.visible = !load;
    camOff += ((cur === 4 ? -6 * (1 - clamp((sm - .5) / .1)) : 0) - camOff) * (calm ? 1 : .06);
  camX += (tgtX - camX) * (calm ? 1 : .15);
  const dist = 10.5 * Math.max(1, 1.7 / cam.aspect);
  cam.position.set(camX + camOff + Math.sin(t * .25) * 1.4 * (cur === 4 ? 0 : 1), 4.4 + (dist - 10.5) * .2, dist); look.set(camX + camOff * .25, 1.6, 0); cam.lookAt(look);
  sun.position.set(camX + 6, 13, 7); sun.target.position.set(camX, 0, 0);
  ren.render(scene, cam);
}
new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis && !run) { run = true; frame(); } }, {threshold: 0}).observe(sec);
})();
