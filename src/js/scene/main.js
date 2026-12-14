/* frame loop and cleanup */
let last = performance.now(), raf;
function frame(now){
  raf = requestAnimationFrame(frame); const dt = Math.min((now - last) / 1000, .05); last = now;
  { const vh = innerHeight; let m = 'off'; const pr = SEC[3][1].getBoundingClientRect(); if (pr.top < vh - 1 && pr.bottom > vh * .5) m = 'products'; else for (const [k, el] of SEC) { const r = el.getBoundingClientRect(); if (r.top < vh * .5 && r.bottom > vh * .5) { m = k; break; } } if (m !== mode) setMode(m); }
  if (mode === 'off') return;
  P[mode] += (T[mode] - P[mode]) * Math.min(1, dt * 8); const p = P[mode];
  if (mode === 'hero') updHero(p, now / 1000); else if (mode === 'bridge') updBridge(now / 1000); else if (mode === 'universe') updUni(p); else { updProd(p); updFill(); slosh(now); }
  if (mode === 'hero' || mode === 'bridge') updRv();
  if (mode !== 'products') {
    for (let i = queue.length - 1; i >= 0; i--) if (queue[i].t <= now) spawn(queue.splice(i, 1)[0]);
    world.step(1/60, dt, 3);
    if (mode === 'universe') CATS.forEach(k => k.items.forEach(it => { if (it.fl && it.live && it.body.position.y < -.7 && it.body.velocity.y < 0) { it.fl = false; const b = it.body; b.position.x = Math.max(it.zx - US * .4, Math.min(it.zx + US * .4, b.position.x)); b.velocity.x *= .25; b.collisionFilterMask = 5; } }));
    CATS.forEach(k => k.items.forEach(it => { if (it.live) { it.mesh.position.copy(it.body.position); it.mesh.quaternion.copy(it.body.quaternion); } }));
  }
  R.render(scene, cam);
}
raf = requestAnimationFrame(frame);
addEventListener('pagehide', () => { cancelAnimationFrame(raf); ScrollTrigger.getAll().forEach(s => s.kill());
  scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); }); R.dispose(); });
