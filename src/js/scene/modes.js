let mode = 'off'; const queue = [];
function dropCat(ci, fn, delay){ const k = CATS[ci], gap = mode === 'hero' ? 6 : 60; k.on = true; k.items.forEach((it, i) => queue.push({it, k, fn, t:performance.now() + delay + i * gap})); }
function clearCat(ci){ const k = CATS[ci]; k.on = false; k.xf = false; k.items.forEach(it => { if (it.live && it.body.world) world.removeBody(it.body); it.live = false; it.mesh.visible = mode === 'hero' && ci < 4; });
  for (let i = queue.length - 1; i >= 0; i--) if (queue[i].k === k) queue.splice(i, 1); }
function spawn(q){ const it = q.it, b = it.body, p = q.fn(it), vl = q.vel ? q.vel(it, p) : null;
  b.position.set(p.x, p.y, p.z); if (vl) b.velocity.set(vl.x, vl.y, vl.z); else b.velocity.set((Math.random()-.5)*.6, -7, 0); b.collisionFilterMask = vl ? 1 : 5; it.fl = !!vl; b.angularVelocity.set(Math.random()*4, Math.random()*4, Math.random()*4);
  if (mode === 'hero' || vl) b.quaternion.copy(it.mesh.quaternion); else b.quaternion.setFromEuler(Math.random()*6, Math.random()*6, Math.random()*6); b.wakeUp(); world.addBody(b);
  if (mode === 'universe') uniRig.add(it.mesh); it.mesh.scale.setScalar(it.sc); it.live = true; it.mesh.visible = true; }

function buildUni(){ US = innerWidth < innerHeight ? 1 : 1.875; uniWalls = [box(2.5*US,.1,.6,0,-1.6,0), box(2.5*US,3,.04,0,1,-.5), box(2.5*US,3,.04,0,1,.5)];
  for (let j = 0; j < 5; j++) uniWalls.push(box(.04,3,.6,(j-2)*US,1,0)); uniWalls.forEach((b, i) => { if (i > 2) { b.collisionFilterGroup = 4; b.collisionFilterMask = 1; } }); }
let xfT = 0, xfS = 1, xfP = null, rvT = 0, pilesReady = false; const hl = x => x === 'hero' || x === 'bridge';
/* hero -> bridge keeps the filled pack; bridge -> universe "transforms": the pack opens, ingredients fly out to their zones, the pack dissolves */
/* scrolling back up from the universe: instead of vanishing, the ingredients lift off their piles, fly up over the pack's open mouth and drop back into it, then the pack seals */
function rvStart(){ queue.length = 0; rvT = performance.now();
  CATS.forEach(k => { k.on = false; k.xf = false; k.items.forEach(it => { it.rv = null;
    if (it.live && it.mesh.visible) { const b = it.body; if (b.world) world.removeBody(b); it.live = false; it.fl = false;
      it.mesh.position.set(b.position.x + uniRig.position.x, b.position.y + uniRig.position.y, b.position.z + uniRig.position.z); scene.add(it.mesh);
      it.rv = {p:it.mesh.position.clone(), q:it.mesh.quaternion.clone(), d:Math.random() * 1000}; } else it.live = false; }); }); }
function finishRv(){ CATS.forEach(k => k.items.forEach(it => { if (it.rv) { heroRig.add(it.mesh); it.rv = null; } })); rvT = 0; }
const rvMouth = new THREE.Vector3(), rvDst = new THREE.Vector3(), rvQ = new THREE.Quaternion();
function updRv(){ if (!rvT) return; const el = performance.now() - rvT; heroRig.updateMatrixWorld(true); rvMouth.set(0, H / 2 + .5, 0); heroRig.localToWorld(rvMouth);
  heroRig.scale.multiplyScalar(ease(clamp(el / 450)));
  heroPack.setSeal(clamp(1 - ease(clamp(el / 300)) + ease(clamp((el - 1800) / 350))));
  CATS.forEach(k => k.items.forEach(it => { const r = it.rv; if (!r) return; const s = clamp((el - r.d) / 800);
    if (s >= 1) { heroRig.add(it.mesh); it.rv = null; return; }
    it.mesh.visible = true; if (s <= 0) { it.mesh.position.copy(r.p); it.mesh.quaternion.copy(r.q); return; }
    rvDst.copy(it.rest ? it.rest.p : it.home); heroRig.localToWorld(rvDst);
    if (s < .55) it.mesh.position.lerpVectors(r.p, rvMouth, ease(s / .55)); else it.mesh.position.lerpVectors(rvMouth, rvDst, ease((s - .55) / .45));
    rvQ.copy(heroRig.quaternion).multiply(it.rest ? it.rest.q : it.q0); it.mesh.quaternion.copy(r.q).slerp(rvQ, ease(s)); }));
  if (el > 2200) finishRv(); }
function setMode(m){
  const prev = mode;
  if (rvT && m !== 'hero' && m !== 'bridge') finishRv();
  if (hl(prev) && hl(m)) { mode = m; heroRig.rotation.z = 0; layout(); return; }
  const xf = prev === 'bridge' && m === 'universe', xp = prev === 'universe' && m === 'products', back = prev === 'products' && m === 'universe';
  if (xp) { cam.updateMatrixWorld(true); CATS.forEach(k => k.items.forEach(it => { it.sn = it.u = null; if (it.live && it.mesh.visible) { it.u = {p:it.body.position.clone(), q:it.body.quaternion.clone()}; const w = new THREE.Vector3(), q = new THREE.Quaternion(), n = it.mesh.getWorldPosition(w).clone().project(cam); it.mesh.getWorldQuaternion(q); it.sn = {x:n.x, y:n.y, z:w.z, q}; } })); }
  shelfPacks.forEach(p => { p.extras.forEach(e => { e.m.visible = false; }); p.setSeal(1); });
  if (xf) { heroRig.updateMatrixWorld(true); xfS = heroRig.scale.x; xfP = heroRig.position.clone(); }
  [...heroWalls, ...uniWalls].forEach(b => b.world && world.removeBody(b));
  if (prev === 'universe' && hl(m)) rvStart(); else if (!xf) CATS.forEach((k, i) => clearCat(i)); else queue.length = 0;
  mode = m; document.body.dataset.mode = m; cv.style.opacity = m === 'off' ? 0 : 1; xfT = 0;
  heroRig.visible = hl(m) || xf; uniRig.visible = m === 'universe'; shelf.visible = flyRig.visible = m === 'products';
  const par = (hl(m) || xf) ? heroRig : uniRig; CATS.forEach((k, ci) => k.items.forEach(it => { if (it.rv) { it.mesh.visible = true; return; } par.add(it.mesh); it.mesh.visible = (hl(m) && ci < 4) || (xf && ci < 4); }));
  if (hl(m)) heroWalls.forEach(b => world.addBody(b));
  if (m === 'universe') { buildUni(); uniWalls.forEach(b => world.addBody(b)); }
  layout();
  if (back) CATS.forEach(k => k.items.forEach(it => { if (!it.u) return; const b = it.body; b.position.copy(it.u.p); b.quaternion.copy(it.u.q); b.velocity.set(0, 0, 0); b.angularVelocity.set(0, 0, 0); b.collisionFilterMask = 5; b.wakeUp(); world.addBody(b);
    uniRig.add(it.mesh); it.mesh.position.copy(b.position); it.mesh.quaternion.copy(b.quaternion); it.mesh.scale.setScalar(it.sc); it.mesh.visible = true; it.live = true; it.fl = false; k.on = true; }));
  if (xf) { xfT = performance.now(); const t0 = xfT, list = [];
    CATS.forEach((k, ci) => { if (ci < 4) { k.on = true; k.xf = true; k.items.forEach(it => { it.zx = (ci - 1.5) * US; list.push([it, k]); }); } });
    /* the pack tips over (see updUni): ingredients are poured category by category, grains first, each one sliding up inside the pack to a point on its open mouth and leaving from exactly there */
    list.forEach(([it]) => { it.rk = Math.random(); it.mp = new THREE.Vector3((Math.random() - .5) * 1.3, H / 2 + .05, (Math.random() - .5) * .3); });
    list.sort((a, b) => CATS.indexOf(a[1]) - CATS.indexOf(b[1]) || a[0].rk - b[0].rk);
    list.forEach(([it, k], i) => queue.push({it, k, gp:it.mesh.position.clone(), t:t0 + 700 + i * (1800 / list.length) + Math.random() * 20,
      fn:it => { heroRig.updateMatrixWorld(true); const v = heroRig.localToWorld(it.mp.clone()); return {x:v.x - uniRig.position.x, y:v.y - uniRig.position.y, z:v.z}; },
      vel:(it, p) => { const d = new THREE.Vector3(0, 1, 0).applyQuaternion(heroRig.quaternion), vy = d.y * (.5 + Math.random() * .7), tt = (vy + Math.sqrt(vy * vy + 19.6 * (p.y + 1.35))) / 9.8, tx = it.zx + (Math.random() - .5) * US * .6; return {x:(tx - p.x) / tt * 1.03, y:vy, z:(Math.random() - .5) * .3}; }})); }
}
let camZ = 9.5, shelfBase = -.5;
function layout(){
  const w = innerWidth, h = innerHeight, a = w / h; R.setSize(w, h, false); cam.aspect = a; cam.updateProjectionMatrix();
  if (mode === 'hero' || mode === 'bridge') { camZ = a < .9 ? 12 : 7.9; heroRig.position.set(a > 1.1 ? 2.1 : 0, a > 1.1 ? -.1 : 1.1, 0); }
  if (mode === 'universe') { const s = a < 1 ? .8 : 1.5; camZ = 3.33 * s / (TAN * a); uniRig.position.set(0, -.2, 0); }
  if (mode === 'products') { const grid = a < 1.3;
    /* the packs get only the space between the heading and the caption, measured from the page */
    const head = document.querySelector('#products .top'), cap = document.querySelector('#products .cap');
    const t = head.offsetTop + head.offsetHeight + h * .025, b = cap.offsetTop - h * .025, band = Math.max(b - t, h * .25);
    camZ = Math.max((grid ? 2.7 : 5.5) / (TAN * a), (grid ? 7.2 : 3.45) * h / (2 * TAN * band), 7);
    shelfBase = (h / 2 - (t + b) / 2) * 2 * camZ * TAN / h; shelf.position.y = shelfBase;
    shelfPacks.forEach((p, i) => grid ? p.position.set((i % 2 - .5) * 2.6, (.5 - (i >> 1)) * 3.7, 0) : p.position.set((i - 1.5) * 2.6, 0, 0));
    shelfPacks.forEach(p => { p.base = p.position.clone(); }); }
  cam.position.set(0, 0, camZ); cam.rotation.set(0, 0, 0);
}
addEventListener('resize', () => { const was = mode; if (was === 'universe') setMode('universe'); else layout(); });

/* scroll: GSAP ScrollTrigger supplies section progress; frame loop smooths it */
gsap.registerPlugin(ScrollTrigger);
const T = {hero:0, bridge:0, universe:0, products:0}, P = {hero:0, bridge:0, universe:0, products:0};
[['hero','#hero'], ['universe','#universe'], ['products','#products']].forEach(([m, sel]) => {
  ScrollTrigger.create({trigger:sel, start:'top top', end:'bottom bottom', onUpdate:s => T[m] = s.progress});
});
const SEC = [['hero', 'hero'], ['bridge', 'philosophy'], ['universe', 'universe'], ['products', 'products']].map(([k, id]) => [k, document.getElementById(id)]);
setMode('hero');
