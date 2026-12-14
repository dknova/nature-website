/* renderer, camera, studio lighting, helpers. Loads first: without WebGL it stops the 3D scripts */
let R; try { R = new THREE.WebGLRenderer({canvas:document.getElementById('c'), antialias:true, alpha:true}); } catch (e) { document.body.classList.add('no3d'); throw e; }
const cv = R.domElement, clamp = (x,a=0,b=1) => Math.min(b, Math.max(a, x)), lerp = (a,b,t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), ss = (a, b, x) => ease(clamp((x - a) / (b - a)));
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
R.setPixelRatio(Math.min(devicePixelRatio, 2));
THREE.ColorManagement.legacyMode = false; R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, .1, 80), TAN = Math.tan(17.5 * Math.PI / 180);
/* studio environment: HDR softboxes baked into a PMREM map for realistic reflections */
const pmrem = new THREE.PMREMGenerator(R), es = new THREE.Scene(); es.background = new THREE.Color(.03, .06, .05);
const sb = (r, g, b, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color:new THREE.Color(r, g, b), side:2})); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); };
sb(9, 8, 6.5, 5, 4, 4, 5, 4); sb(2.2, 2.6, 2.8, 3, 5, -6, 1, 3); sb(4, 4, 4.2, 8, 2, 0, 4, -6); sb(1.2, 1, .8, 10, 3, 0, -5, 0);
scene.environment = pmrem.fromScene(es, .03).texture; pmrem.dispose();
scene.add(new THREE.HemisphereLight(0xffffff, 0x405040, .3));
const sun = new THREE.DirectionalLight(0xfff1dc, 1.3); sun.position.set(3, 6, 5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, {left:-5, right:5, top:6, bottom:-5, near:1, far:20}); sun.shadow.bias = -.0005; sun.shadow.normalBias = .02; scene.add(sun);
const heroRig = new THREE.Group(), uniRig = new THREE.Group(), shelf = new THREE.Group(); scene.add(heroRig, uniRig, shelf);
