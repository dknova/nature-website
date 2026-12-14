/* ingredient universe */
const ulab = [...document.querySelectorAll('#ulab div')];
function updUni(p){
  if (xfT) { const now = performance.now(), el = now - xfT, t = el / 3400; heroPack.setSeal(1 - ease(clamp(t / .12))); heroRig.scale.setScalar(Math.max(.001, xfS * (1 - ease(clamp((t - .78) / .22)))));
    /* the pack tips over and its open mouth sweeps across the four zones (grains to fruits) while the ingredients slide up inside it and leave through the opening */
    const u = clamp((el - 700) / 1800), tin = ease(clamp(el / 600)), shake = Math.sin(t * 90) * .016 * ss(.2, .23, t) * (1 - ss(.72, .78, t));
    const th = tin * lerp(1.3, .55, u) + shake, a = (H / 2) * heroRig.scale.x, mx = (4 * u - 2) * US * .65, my = 1.55;
    heroRig.rotation.z = th; heroRig.position.set(lerp(xfP.x, mx + a * Math.sin(th), tin), lerp(xfP.y, my - a * Math.cos(th), tin), xfP.z);
    queue.forEach(q => { if (!q.gp) return; const g = ease(clamp(1 - (q.t - now) / 650)); if (g > 0) q.it.mesh.position.lerpVectors(q.gp, q.it.mp, g); });
    if (t >= 1) { xfT = 0; heroRig.visible = false; heroPack.setSeal(0); heroRig.rotation.z = 0; heroRig.position.copy(xfP); } }
  let last = -1; CATS.forEach((k, ci) => { const th = .06 + ci * .17;
    if (p >= th && !k.on) dropCat(ci, () => ({x:(ci - 1.5) * US + (Math.random() - .5) * US * .5, y:2.4 + Math.random() * .8, z:(Math.random() - .5) * .4}), 0);
    if (p < th && k.on && !k.xf) clearCat(ci); if (k.on) last = ci; });
  ulab.forEach((d, i) => d.classList.toggle('on', CATS[i].on || p >= .03 + i * .17));
}
