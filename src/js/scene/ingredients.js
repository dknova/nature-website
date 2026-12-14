/* physics: only stepped while the hero or universe section is on screen */
const world = new CANNON.World(); world.gravity.set(0, -9.8, 0); world.solver.iterations = 10; world.allowSleep = true;
const pm = new CANNON.Material(); world.addContactMaterial(new CANNON.ContactMaterial(pm, pm, {friction:.4, restitution:.3}));
const box = (sx,sy,sz,x,y,z) => { const b = new CANNON.Body({mass:0, material:pm}); b.addShape(new CANNON.Box(new CANNON.Vec3(sx, sy, sz))); b.position.set(x, y, z); return b; };
const heroWalls = [box(.95,.1,.4,0,FLOOR-.1,0), box(.05,3,.4,-.82,1.5,0), box(.05,3,.4,.82,1.5,0), box(.9,3,.05,0,1.5,-.27), box(.9,3,.05,0,1.5,.27)];
let uniWalls = [], US = 1.5;
/* organic ingredient shapes: noisy deformed spheres (flake, almond, pumpkin seed, cranberry, spice) with matching physics shapes */
const nz = (x, y, z, s) => Math.sin(x*14 + s) * Math.sin(y*11 + s*1.7) * Math.sin(z*12 + s*.6);
function blob(r, sx, sy, sz, tp, ax, amp, seed){ const g = new THREE.SphereGeometry(1, 24, 18), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + amp * nz(x, y, z, seed), f = 1 - tp * ((ax === 'y' ? y : z) + 1) / 2;
    p.setXYZ(i, x*sx*r*n*f, y*sy*r*n*(ax === 'z' ? f : 1), z*sz*r*n*(ax === 'y' ? f : 1)); }
  g.computeVertexNormals(); return g; }
const CATS = [
 {c:0xd8b56f, rough:.9, gs:[[.12,1,.2,.85,0,'y',.18,1], [.12,1,.18,.9,0,'y',.2,5]], bx:[.1,.03,.085]},
 {c:0x9a673a, rough:.7, gs:[[.13,.5,1,.62,.45,'y',.08,2], [.13,.55,1,.6,.4,'y',.1,7]], r:.085},
 {c:0x7e8f3d, rough:.5, gs:[[.12,.55,.14,1,.5,'z',.05,3], [.12,.5,.15,1,.45,'z',.06,9]], bx:[.065,.02,.11]},
 {c:0xa3142e, rough:.28, gl:1, gs:[[.1,1,1,1,0,'y',.07,4], [.1,1,.92,1,0,'y',.09,8]], r:.09}];
const itemBump = noiseTex(3, 3);
CATS.forEach(k => { k.s = [1, 1, 1]; k.items = []; const o = {color:k.c, roughness:k.rough, bumpMap:itemBump, bumpScale:.15}; if (k.gl) o.clearcoat = .6;
  const mat = new (k.gl ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial)(o), geos = k.gs.map(a => blob(...a)); k.mat = mat; k.geos = geos;
  for (let i = 0; i < 40; i++) { const sc = (.9 + Math.random() * .2) * 1.3, mesh = new THREE.Mesh(geos[i % 2], mat); mesh.visible = false; mesh.castShadow = mesh.receiveShadow = true; mesh.scale.setScalar(sc); mesh.rotation.set(Math.random()*6, Math.random()*6, Math.random()*6);
    const body = new CANNON.Body({mass:.1, material:pm, linearDamping:.05, angularDamping:.2, allowSleep:true});
    body.addShape(k.bx ? new CANNON.Box(new CANNON.Vec3(k.bx[0]*sc, k.bx[1]*sc, k.bx[2]*sc)) : new CANNON.Sphere(k.r * sc));
    k.items.push({mesh, body, sc, live:false, q0:mesh.quaternion.clone(), home:new THREE.Vector3((Math.random()-.5)*1.1, 1.9+Math.random()*2.2, (Math.random()-.5)*.1), ph:Math.random()*6.28}); } });
