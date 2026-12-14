/* what each pack shows when it is brought forward: general ingredient information, in VARS order */
const INFO = [
 {tag:'Inside: grain flakes', about:'Wholegrains keep the bran and germ, so they hold more fibre than refined grains.', uses:['Breakfast bowl with milk or yoghurt','Crunchy topping for fruit and curd','Base for homemade snack bars'], note:'Store sealed, somewhere cool and dry.', pair:'curd, banana and honey'},
 {tag:'Inside: almonds', about:'Almonds provide unsaturated fats, protein, fibre and vitamin E.', uses:['A handful as a midday snack','Chopped over porridge or salads','Ground into sauces, chutneys or bakes'], note:'Contains tree nuts, a common allergen.', pair:'dates, cocoa and figs'},
 {tag:'Inside: pumpkin seeds', about:'Pumpkin seeds supply plant protein, magnesium and zinc.', uses:['Sprinkled on salads and soups','Kneaded into dough or batter','Lightly toasted with a pinch of salt'], note:'Store sealed, away from heat.', pair:'lemon, herbs and roasted vegetables'},
 {tag:'Inside: dried berries', about:'Drying concentrates a fruit’s flavour and fibre, and its sugars too, so a little goes a long way.', uses:['Mixed into breakfast cereal','Folded into cakes and muffins','Paired with nuts as a trail mix'], note:'Reseal after opening to keep them soft.', pair:'almonds, oats and dark chocolate'}];
const fEl = document.getElementById('focus'), fq = s => fEl.querySelector(s), headTop = document.querySelector('#products .top'), headCap = document.querySelector('#products .cap');
let fIdx = -1;
function fillInfo(i){ fIdx = i; const d = INFO[i];
  fq('h3').textContent = VARS[i].n; fEl.style.setProperty('--ac', THEME[i].ac);
  fEl.querySelectorAll('.fn span').forEach((s, n) => s.classList.toggle('cur', n === i)); fq('.tag').textContent = d.tag; fq('.about').textContent = d.about; fq('.note2').textContent = d.note; fq('.pair').textContent = 'Pairs well with ' + d.pair + '.';
  [...fEl.querySelectorAll('li')].forEach((li, n) => li.textContent = d.uses[n]); }
document.fonts.ready.then(() => { if (mode === 'products') layout(); });
/* black backdrop inside the 3D scene: it sits in front of the row and behind the pack that is brought forward */
/* per-product stage: deep brand colour, spotlight, floor shadow and a giant category word, painted to a canvas */
const THEME = [{w:'GRAINS', a:'#a87c22', b:'#3d2a07', ac:'#ffd978'}, {w:'NUTS', a:'#a8561a', b:'#3b1a05', ac:'#ffc27a'}, {w:'SEEDS', a:'#1d7a60', b:'#05271e', ac:'#b9e88a'}, {w:'FRUITS', a:'#a32a50', b:'#35081a', ac:'#ffb3c4'}];
const bgCache = {};
fillInfo(0); /* must run after THEME is declared */
function stageTex(i){ const a = innerWidth / innerHeight, W2 = 1600, H2 = Math.round(W2 / a), key = i + ':' + H2;
  if (bgCache[key]) return bgCache[key];
  const c = cvs(W2, H2), x = c.getContext('2d'), t = THEME[i];
  const g = x.createRadialGradient(W2/2, H2*.48, 0, W2/2, H2*.48, Math.max(W2, H2)*.62); g.addColorStop(0, t.a); g.addColorStop(1, t.b); x.fillStyle = g; x.fillRect(0, 0, W2, H2);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 100px "Bricolage Grotesque", sans-serif';
  x.font = '800 ' + Math.min(100 * W2 * .92 / x.measureText(t.w).width, H2 * .36) + 'px "Bricolage Grotesque", sans-serif';
  x.fillStyle = 'rgba(255,244,220,.13)'; x.fillText(t.w, W2/2, H2 * (a < 1 ? .15 : .26));
  x.save(); x.translate(W2/2, H2 * (a < 1 ? .5 : .92)); x.scale(1, .13); const r = W2 * (a < 1 ? .34 : .2), s = x.createRadialGradient(0, 0, 0, 0, 0, r); s.addColorStop(0, 'rgba(0,0,0,.55)'); s.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = s; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.restore();
  const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding; return bgCache[key] = tex; }
const dim = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({color:0xffffff, map:new THREE.Texture(), transparent:true, opacity:0, depthWrite:false, toneMapped:false}));
dim.position.z = 1.5; dim.visible = false; shelf.add(dim);
/* products: one pile per category is settled in a private physics world, sized to sit inside a pack. Each pack then holds its own category (white = grains, gold = nuts, green = seeds, red = fruits) */
const PACKCAT = [0, 1, 2, 3], PILE_N = [78, 56, 120, 48], pile = [], pw = new CANNON.World();
pw.gravity.set(0, -9.8, 0); pw.solver.iterations = 10; pw.allowSleep = true; pw.addContactMaterial(new CANNON.ContactMaterial(pm, pm, {friction:.4, restitution:.2}));
(function settlePiles(){ let ci = 0;
  (function next(){
    if (ci >= 4) { ensureExtras(); pilesReady = true; return; }
    const k = CATS[ci], N = PILE_N[ci], perm = [...Array(N).keys()].sort(() => Math.random() - .5), liveOf = {}; perm.slice(0, 40).forEach((slot, i) => liveOf[slot] = i);
    const walls = [box(.9,.5,.6,0,FLOOR-.5,0), box(.3,3,.6,-.92,1.5,0), box(.3,3,.6,.92,1.5,0), box(.9,3,.3,0,1.5,-.52), box(.9,3,.3,0,1.5,.52)], list = [];
    walls.forEach(b => pw.addBody(b));
    for (let j = 0; j < N; j++) { const li = liveOf[j], sc = li !== undefined ? k.items[li].sc : (.9 + Math.random() * .2) * 1.3, b = new CANNON.Body({mass:.1, material:pm, linearDamping:.05, angularDamping:.2, allowSleep:true});
      b.addShape(k.bx ? new CANNON.Box(new CANNON.Vec3(k.bx[0] * sc, k.bx[1] * sc, k.bx[2] * sc)) : new CANNON.Sphere(k.r * sc));
      const layer = Math.floor(j / 6); b.position.set(-.5 + (j % 6) * .2 + (layer % 2) * .05, FLOOR + .2 + layer * .17, j % 2 ? .1 : -.1); b.quaternion.setFromEuler(Math.random() * 6, Math.random() * 6, Math.random() * 6); pw.addBody(b); list.push({b, sc, li}); }
    let steps = 0;
    (function tick(){ for (let i = 0; i < 12; i++) pw.step(1 / 60); steps += 12; if (steps < 360) return setTimeout(tick, 0);
      pile[ci] = list.map(({b, sc, li}) => ({p:new THREE.Vector3().copy(b.position), q:new THREE.Quaternion(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w), sc, li}));
      pile[ci].live = []; pile[ci].forEach(s => { if (s.li !== undefined) pile[ci].live[s.li] = s; });
      list.forEach(({b}) => pw.removeBody(b)); walls.forEach(b => pw.removeBody(b)); ci++; setTimeout(next, 0); })();
  })();
})();
/* the 40 live ingredients of a category fly into their pack; the rest of the pile is decorative and grows in behind them */
function ensureExtras(){ PACKCAT.forEach((ci, pi) => { const pack = shelfPacks[pi], k = CATS[ci]; pile[ci].forEach((s, n) => { if (s.li !== undefined) return;
  const m = new THREE.Mesh(k.geos[n % 2], k.mat); m.position.copy(s.p); m.quaternion.copy(s.q); m.scale.setScalar(.001); m.visible = false; pack.fill.add(m); pack.extras.push({m, slot:s, d:Math.random() * 500}); }); }); }
const place = (it, pack, slot) => { pack.fill.add(it.mesh); it.mesh.position.copy(slot.p); it.mesh.quaternion.copy(slot.q); it.mesh.scale.setScalar(slot.sc); it.mesh.visible = true; };
const tV = new THREE.Vector3(), tM = new THREE.Vector3(), tE = new THREE.Vector3(), tS = new THREE.Vector3(), tQ = new THREE.Quaternion(), qQ = new THREE.Quaternion();
let fillP = 0;
CATS.forEach((k, ci) => k.items.forEach(it => { it.d = Math.random() * .12; it.rx = (Math.random() - .5) * .14; it.ry = Math.random() * .08; }));
/* the fall: f goes 0 -> 1 as the products section scrolls up into view. Ingredients drop from where they rest,
   meet the open packs rising from below, go in through the mouth, and the packs carry them up and seal. */
function updFill(){
  const box = SEC[3][1].getBoundingClientRect(), top = box.top / innerHeight, raw = reduce ? 1 : clamp(1 - top);
  fillP += (raw - fillP) * (Math.abs(raw - fillP) > .5 ? 1 : .25); const f = fillP;
  shelf.position.y = shelfBase - (reduce ? 0 : clamp(top) - clamp(1 - box.bottom / innerHeight)) * 2 * camZ * TAN; /* packs move with their section */
  if (!pilesReady) return;
  cam.updateMatrixWorld(true); shelf.updateMatrixWorld(true);
  const a0 = innerWidth / innerHeight, k0 = camZ * TAN * a0 / (3.33 * (a0 < 1 ? .8 : 1.5)); /* same on-screen size as in the universe section */
  const seal = ss(.68, .82, f);
  shelfPacks.forEach(p => p.setSeal(seal));
  PACKCAT.forEach((ci, pi) => { const pack = shelfPacks[pi]; CATS[ci].items.forEach((it, i) => {
    const slot = pile[ci].live[i], m = it.mesh, a = clamp((f - it.d) / .38), b = clamp((f - it.d - .38) / .14);
    m.visible = true;
    if (b >= 1) { if (m.parent !== pack.fill) pack.fill.add(m); m.position.copy(slot.p); m.quaternion.copy(slot.q); m.scale.setScalar(slot.sc); return; }
    if (m.parent !== flyRig) flyRig.add(m);
    const sn = it.sn || {x:(ci - 1.5) * .375 + it.rx, y:-.66 + it.ry, z:0};
    tV.set(sn.x, sn.y, .5).unproject(cam).sub(cam.position).normalize(); tS.copy(cam.position).addScaledVector(tV, (sn.z - cam.position.z) / tV.z);
    tM.set(slot.p.x * .6, H/2 + .2, slot.p.z).applyMatrix4(pack.matrixWorld); tE.copy(slot.p).applyMatrix4(pack.matrixWorld);
    if (b <= 0) m.position.set(lerp(tS.x, tM.x, ease(a)), lerp(tS.y, tM.y, a * a), lerp(tS.z, tM.z, a));
    else m.position.set(lerp(tM.x, tE.x, b), lerp(tM.y, tE.y, b * b), lerp(tM.z, tE.z, b));
    pack.getWorldQuaternion(tQ).multiply(slot.q); qQ.copy(sn.q || slot.q); m.quaternion.slerpQuaternions(qQ, tQ, ease(a));
    m.scale.setScalar(lerp(it.sc * k0, slot.sc * pack.sc, ease(a)));
  }); });
  shelfPacks.forEach(p => p.extras.forEach(e => { const s = ss(.5 + e.d / 2500, .64 + e.d / 2500, f); e.m.visible = s > .01; e.m.scale.setScalar(Math.max(.001, e.slot.sc * s)); }));
}
function updProd(p){
  /* four equal scroll chapters: the pack comes forward, holds while its details appear, then returns */
  const i = Math.max(0, Math.min(3, Math.floor((p - .03) / .24))), u = clamp((p - .03 - i * .24) / .24);
  const z = ss(0, .22, u) * (1 - ss(.8, 1, u));
  if (i !== fIdx) fillInfo(i);
  const a = innerWidth / innerHeight, narrow = a < 1, zf = 3, vh = 2 * (camZ - zf) * TAN;
  const sc = Math.min((narrow ? .42 : .74) * vh / H, (narrow ? .7 : .34) * vh * a / W), fy = narrow ? .31 : .54;
  shelfPacks.forEach((g, n) => { const k = n === i ? z : 0;
    g.position.set(lerp(g.base.x, 0, k), lerp(g.base.y, (.5 - fy) * vh - shelf.position.y, k), lerp(0, zf, k));
    g.k = reduce ? 0 : k; const tn = performance.now() / 1000;
    /* idle: once a pack is filled and sealed it keeps swaying left and right in its own spot (no travel), each pack out of step with its neighbour */
    g.idle = reduce ? 0 : ss(.74, .9, fillP) * (1 - k); g.ph = n * 1.3;
    g.rotation.set(0, Math.sin(tn * .9) * .14 * g.k + Math.sin(tn * .8 + g.ph) * .07 * g.idle, Math.sin(tn * 1.7) * .13 * g.k + Math.sin(tn * 1.25 + g.ph) * .12 * g.idle); g.sc = lerp(.9, sc, k); g.scale.setScalar(g.sc); });
  const dh = 2 * (camZ - 1.5) * TAN;
  dim.material.map = stageTex(i); dim.scale.set(dh * a * 1.04, dh * 1.04, 1); dim.position.y = -shelf.position.y;
  dim.material.opacity = z; dim.visible = z > .002;
  headTop.style.opacity = headCap.style.opacity = 1 - clamp(z * 1.6);
  fEl.style.opacity = ss(.6, 1, z);
  [...fEl.querySelectorAll('[data-at]')].forEach(el => el.classList.toggle('on', u >= +el.dataset.at && u < .82));
  cam.position.z = camZ;
}
/* contents of the pack in focus: they lag behind the tilt, slide to the low side and resettle.
   Ingredients near the top of a pile move most, the bottom layer barely moves. */
let swayT = 0;
const zAxis = new THREE.Vector3(0, 0, 1), rollQ = new THREE.Quaternion();
function slosh(now){
  if (!pilesReady) return;
  const dt = Math.min((now - swayT) / 1000, .05); swayT = now;
  const t = now / 1000;
  PACKCAT.forEach((ci, pi) => { const g = shelfPacks[pi], P = pile[ci];
    /* each pack has its own damped spring: contents lag behind the tilt, overshoot slightly and resettle */
    g.sw = g.sw || 0; g.swV = g.swV || 0;
    g.swV += ((g.rotation.z - g.sw) * 60 - g.swV * 6) * dt; g.sw += g.swV * dt;
    const sway = g.sw, swayV = g.swV, mv = (g.k || 0) + (1 - (g.k || 0)) * (g.idle || 0), idle = g.idle || 0;
    if (mv < .001) return;
    if (P.top === undefined) P.top = Math.max(...P.map(s => s.p.y));
    const move = (m, s, n) => { if (m.parent !== g.fill) return;
      const h = Math.pow(clamp((s.p.y - FLOOR) / (P.top - FLOOR)), 1.3), own = .6 + (n * .618 % 1) * .8;
      const jit = Math.min(Math.abs(swayV), 1) * .03 * h * mv;
      m.position.set(clamp(s.p.x - sway * 1.2 * h * own * mv + Math.sin(t * 7 + n) * jit + Math.sin(t * 2.1 + n * 1.7) * .012 * h * idle, -.85, .85),
        Math.max(FLOOR + .06, s.p.y - s.p.x * Math.tan(sway) * h * mv + Math.abs(Math.sin(t * 6 + n * 2.3)) * jit + Math.abs(Math.sin(t * 2.6 + n * 2.3)) * .01 * h * idle), s.p.z);
      m.quaternion.copy(s.q).premultiply(rollQ.setFromAxisAngle(zAxis, -sway * 2.2 * h * own * mv + Math.sin(t * 2.4 + n) * .08 * h * idle)); };
    CATS[ci].items.forEach((it, i) => move(it.mesh, P.live[i], i));
    g.extras.forEach((e, i) => move(e.m, e.slot, i + 40));
  });
}
