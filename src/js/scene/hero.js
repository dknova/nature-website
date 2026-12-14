/* hero and philosophy bridge */
const hA = document.querySelector('.hc.a'), hB = document.querySelector('.hc.b');
/* hero fill is scroll-scrubbed: the pile is settled once with physics, then every ingredient follows a fixed path from above the mouth to its resting spot as you scroll */
let restReady = false;
(function settleHero(){
  const walls = [box(1.4,.5,.8,0,FLOOR-.5,0), box(.3,3,.8,-1.05,1.5,0), box(.3,3,.8,1.05,1.5,0), box(1.4,3,.3,0,1.5,-.52), box(1.4,3,.3,0,1.5,.52)], all = [];
  walls.forEach(b => world.addBody(b)); let n = 0;
  const mix = CATS.slice(0, 4).flatMap(k => k.items); for (let i = mix.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [mix[i], mix[j]] = [mix[j], mix[i]]; }
  [mix].forEach(list => list.forEach(it => { const b = it.body, layer = Math.floor(n / 8);
    b.position.set(-.6 + (n % 8) * .17, FLOOR + .2 + layer * .13, (Math.random() - .5) * .1); b.velocity.set(0, 0, 0); b.angularVelocity.set(0, 0, 0);
    b.quaternion.setFromEuler(Math.random() * 6, Math.random() * 6, Math.random() * 6); b.wakeUp(); world.addBody(b); all.push(it); n++; }));
  let steps = 0;
  (function tick(){ for (let i = 0; i < 12; i++) world.step(1 / 60); steps += 12; if (steps < 300) return setTimeout(tick, 0);
    all.forEach(it => { const bq = it.body.quaternion; it.rest = {p:new THREE.Vector3().copy(it.body.position), q:new THREE.Quaternion(bq.x, bq.y, bq.z, bq.w)}; world.removeBody(it.body); it.body.velocity.set(0, 0, 0); it.body.angularVelocity.set(0, 0, 0); });
    walls.forEach(b => world.removeBody(b));
    all.slice().sort((a, b) => a.rest.p.y - b.rest.p.y).forEach((it, i, arr) => it.rank = i / (arr.length - 1)); restReady = true; })();
})();
function updHero(p, t){
  const bob = reduce ? 0 : 1; if (mode === 'hero') cv.style.opacity = 1;
  const show = ease(clamp(p / .05));
  CATS.slice(0, 4).forEach(k => k.items.forEach((it, ii) => {
    const sv = ease(clamp((show * 1.6 - (ii % 10) * .06))), u = it.rest ? ease(clamp((p - (.06 + it.rank * .075)) / .06)) : 0, w = 1 - u, r = it.rest ? it.rest.p : it.home;
    it.mesh.visible = sv > .002; it.mesh.scale.setScalar(Math.max(.001, it.sc * sv));
    const fx = Math.sin(t * .6 + it.ph) * .15 * bob * w, fy = Math.sin(t * .5 + it.ph * 2) * .2 * bob * w;
    it.mesh.position.set(lerp(it.home.x + fx, r.x, u), lerp(it.home.y + fy, r.y, u * u), lerp(it.home.z, r.z, u));
    if (it.rest) it.mesh.quaternion.copy(it.q0).slerp(it.rest.q, u); }));
  if (!rvT) heroPack.setSeal(p < .1 ? 1 - ease(clamp(p / .03)) : ease(clamp((p - .21) / .06)));
  heroRig.rotation.y = lerp(-.45, Math.PI * 2, ease(clamp((p - .26) / .44)));
  heroRig.scale.setScalar(1 + .1 * ease(clamp((p - .6) / .15)));
  cam.position.z = camZ - 1.4 * ease(clamp((p - .26) / .44)); cam.position.y = lerp(2.4, .2, ease(clamp((p - .17) / .1))); cam.lookAt(0, 0, 0);
  hA.classList.toggle('on', p < .3); hB.classList.toggle('on', p > .68);
}
/* bridge: while the philosophy section scrolls by, the filled pack travels with the page */
function updBridge(t){
  updHero(1, t); const r = document.getElementById('philosophy').getBoundingClientRect(), q = clamp((innerHeight * .5 - r.top) / r.height), e = ease(q), d = innerWidth / innerHeight > 1.1;
  if (!d) cv.style.opacity = ss(.2, .5, r.top / innerHeight); /* phones: gone before it covers the text */
  heroRig.position.set(d ? 2.1 : 0, lerp(d ? -.1 : 1.1, d ? .1 : 2.3, e), 0);
  heroRig.rotation.y = Math.PI * 2 + Math.sin(q * Math.PI) * .55; heroRig.rotation.z = -Math.sin(q * Math.PI) * .06;
  heroRig.scale.setScalar(lerp(1.1, d ? 1.05 : .7, e)); cam.position.z = lerp(camZ - 1.4, camZ + (d ? -.6 : 0), e);
}
