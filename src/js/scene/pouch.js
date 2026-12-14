/* pouch */
const W = 2.2, H = 3.2, D = .8, FLOOR = -1.52;
const VARS = [{n:'Grain Flakes', d:'Wholesome grain flakes for breakfast bowls, snack bars and baking.', c:0xe9dcbb, t:'#07160f', bold:1, band:'#12342a', ink:'#f0e2bd'},
 {n:'Nutri Crunch', d:'A satisfying combination of crunchy nuts and nutritious seeds.', c:0xc98a2b, t:'#0a0502', bold:1, band:'#3a2410', ink:'#f4d58a'},
 {n:'Energy Blend', d:'A delicious combination of ingredients for active days.', c:0x1f5a4a, t:'#f0d48a', band:'#0c2b23', ink:'#f0d48a'},
 {n:'Fruit Fusion', d:'A colourful mix of dried fruits for naturally inspired snacking.', c:0x8e2a45, t:'#f6e9d0', band:'#4d1224', ink:'#f6c9d0'}];
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function noiseTex(rx, ry){ const c = cvs(256, 256), x = c.getContext('2d'), id = x.createImageData(256, 256);
  for (let i = 0; i < id.data.length; i += 4) { id.data[i] = id.data[i+1] = id.data[i+2] = 128 + (Math.random() - .5) * 70; id.data[i+3] = 255; }
  x.putImageData(id, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; }
/* stand-up pouch: pillowed front/back panels (deformed grids), clear window, crimped top that closes via setSeal(0..1) */
function makePack(v){
  const g = new THREE.Group(), hw = W/2, hh = H/2, hex = '#' + v.c.toString(16).padStart(6, '0'), bump = noiseTex(5, 7);
  const pc = cvs(768, 1100), tex = new THREE.CanvasTexture(pc); tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4;
  const mk = cvs(256, 370), mx = mk.getContext('2d'), alpha = new THREE.CanvasTexture(mk);
  mx.fillStyle = '#fff'; mx.fillRect(0, 0, 256, 370); mx.fillStyle = '#000'; mx.beginPath(); (mx.roundRect || mx.rect).call(mx, 22, 122, 212, 222, 34); mx.fill(); alpha.needsUpdate = true;
  const draw = () => { const x = pc.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 1100);
    x.fillStyle = hex; x.fillRect(0, 0, 768, 1100); gr.addColorStop(0, 'rgba(255,255,255,.16)'); gr.addColorStop(.4, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.14)'); x.fillStyle = gr; x.fillRect(0, 0, 768, 1100);
    /* packs with a dark header/footer band (hdr) print the hero's colours: gold logo, cream name and caption */
    const gg = x.createLinearGradient(190, 80, 580, 220); gg.addColorStop(0, '#f6dc96'); gg.addColorStop(.55, '#d9a441'); gg.addColorStop(1, '#b9822a');
    const A = v.hdr ? {logo:gg, name:'#f6efe0', line:'#d9a441', win:'#d9a441', cap:'#f6efe0'} : {logo:v.t, name:v.t, line:v.t, win:v.t, cap:v.t};
    if (v.hdr) { x.fillStyle = v.hdr; x.fillRect(0, 0, 768, 345); x.fillRect(0, 1038, 768, 62); x.fillStyle = '#d9a441'; x.fillRect(0, 345, 768, 4); x.fillRect(0, 1038, 768, 3); }
    x.fillStyle = A.logo; x.strokeStyle = A.name; x.textAlign = 'center'; x.font = '800 150px "Bricolage Grotesque",Impact,sans-serif'; x.fillText('NATURÉ', 384, 200);
    x.fillStyle = A.line; x.fillRect(334, 235, 100, 5); x.fillStyle = A.name; x.font = '600 50px Figtree,sans-serif'; x.fillText(v.n.toUpperCase(), 384, 312);
    if (v.bold) { x.lineWidth = 2.5; x.lineJoin = 'round'; x.strokeText(v.n.toUpperCase(), 384, 312); }
    x.strokeStyle = A.win; x.lineWidth = 6; x.beginPath(); (x.roundRect || x.rect).call(x, 66, 363, 636, 660, 100); x.stroke();
    x.fillStyle = A.cap; x.strokeStyle = A.cap; x.font = '600 28px Figtree,sans-serif'; x.fillText('THE ART OF GOOD FOOD  ·  400 g', 384, 1070); if (v.bold) { x.lineWidth = 1.6; x.strokeText('THE ART OF GOOD FOOD  ·  400 g', 384, 1070); } tex.needsUpdate = true; };
  draw(); document.fonts.ready.then(draw);
  const gf = new THREE.PlaneGeometry(W, H, 36, 56), gb = gf.clone(), base = gf.attributes.position.array.slice();
  const front = new THREE.Mesh(gf, new THREE.MeshPhysicalMaterial({map:tex, alphaMap:alpha, transparent:true, roughness:.42, clearcoat:.25, clearcoatRoughness:.5, bumpMap:bump, bumpScale:.06}));
  const film = new THREE.Mesh(gf, new THREE.MeshPhysicalMaterial({color:0xffffff, transparent:true, opacity:.08, roughness:.05, clearcoat:1, envMapIntensity:1.6, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-2}));
  const bm = new THREE.MeshPhysicalMaterial({color:v.c, roughness:.5, bumpMap:bump, bumpScale:.06, side:2});
  const back = new THREE.Mesh(gb, bm); back.castShadow = back.receiveShadow = true; front.receiveShadow = true;
  const bot = new THREE.Mesh(new THREE.CircleGeometry(1, 48), bm); bot.scale.set(hw, D/2, 1); bot.rotation.x = -Math.PI/2; bot.position.y = -hh;
  g.add(front, film, back, bot); let ls = -1;
  g.setSeal = s => { if (s === ls) return; ls = s;
    [[gf, 1], [gb, -1]].forEach(([geo, sg]) => { const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = base[i*3], y = base[i*3+1], u = x/hw, t = (1 - y/hh)/2, e = Math.sqrt(Math.max(0, 1 - u*u));
        const cl = ss(0, .2, t), op = .78 + .22 * ss(0, .6, t), prof = cl + (op - cl) * (1 - s);
        const z = e * (D/2) * prof + Math.sin(u*9 + t*7) * .012 * (.3 + prof) * e + (t < .08 ? Math.sin(y*150) * .012 * s * e : 0); p.setXYZ(i, x, y, z * sg); }
      p.needsUpdate = true; geo.computeVertexNormals(); }); };
  g.setSeal(0); return g;
}
/* the hero pack is the mixed pack (grains, nuts, seeds and fruits together), so it has its own colour apart from the four category packs */
const HERO = {n:'Original Mix', d:'A balanced blend of wholesome grains, nuts, seeds and fruits.', c:0xe6e7e6, t:'#1d2124', hdr:'#23282a', bold:1, band:'#3a4045', ink:'#1d2124'};
const heroPack = makePack(HERO); heroRig.add(heroPack);
const bc = cvs(128, 128), bx2 = bc.getContext('2d'), bg = bx2.createRadialGradient(64, 64, 4, 64, 64, 64); bg.addColorStop(0, 'rgba(0,0,0,.45)'); bg.addColorStop(1, 'rgba(0,0,0,0)'); bx2.fillStyle = bg; bx2.fillRect(0, 0, 128, 128);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.4), new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(bc), transparent:true, depthWrite:false})); ground.rotation.x = -Math.PI/2; ground.position.y = -H/2 - .02; heroRig.add(ground);
const shelfPacks = VARS.map(v => { const p = makePack(v); p.setSeal(1); p.sc = .9; p.fill = new THREE.Group(); p.extras = []; p.add(p.fill); shelf.add(p); return p; });
const flyRig = new THREE.Group(); scene.add(flyRig);
