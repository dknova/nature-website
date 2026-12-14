/* ---- plain UI: reveals + inside-the-pack tabs ---- */
const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))), {threshold:.15});
document.querySelectorAll('.rv').forEach(el => io.observe(el));
const TABS = [
 ['Ingredient breakdown','Grains, nuts, seeds and fruits, each chosen for its own texture and character.',['Grains give a hearty, filling base','Nuts add richness and crunch','Seeds bring small bursts of texture','Dried fruits add colour and natural sweetness'],'#d9a441',['#e9dcbb','#c98a2b','#6fae8c','#d4506f']],
 ['How they grow','Where each ingredient comes from on the plant, long before it reaches the pack.',['Grains are the seeds of cereal grasses, harvested once the ears dry','Almonds are the seeds of a fruit that grows on orchard trees','Pumpkin seeds sit in the hollow centre of a ripe pumpkin','Berries are picked ripe, then dried to concentrate their flavour'],'#7fb58f',['#e9dcbb','#c98a2b','#6fae8c','#d4506f']],
 ['Product composition','A balanced blend per pack, with full composition listed on every label.',['Ingredients listed in order of quantity','Allergens clearly marked','Nutrition values per serving, once tested'],'#e0b25a'],
 ['Texture and freshness','Crunch, chew and bite, protected by packaging designed to preserve freshness.',['Reseal soon after each use','Keep away from steam and moisture','Toast nuts and seeds lightly to refresh their crunch'],'#e98aa0'],
 ['Packaging and quality','Packaging and quality information, to be completed with verified details.',['Pack material and recycling guidance','Batch number and best-before date','Verified certifications'],'#9fc2d9']];
const tabs = document.getElementById('tabs'), panel = document.getElementById('panel'), pad = n => String(n + 1).padStart(2, '0');
TABS.forEach((t, i) => { const b = document.createElement('button'); b.className = 'tab'; b.setAttribute('role', 'tab'); b.innerHTML = `<b>${pad(i)}</b><span>${t[0]}</span>`; b.onclick = () => go(i); tabs.appendChild(b); });
tabs.addEventListener('keydown', e => { const k = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0; if (!k) return;
  e.preventDefault(); const n = (cur + k + TABS.length) % TABS.length; go(n); tabs.children[n].focus(); });
/* "How they grow": each ingredient drawn coming off its own plant */
function plantArt(n){
  const u = id => id + n;
  const el = (x, y, rx, ry, c, r = 0, cls = '', st = '', ex = '') => `<ellipse class="${cls}" style="${st}" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" ${ex} transform="rotate(${r} ${x} ${y})"/>`;
  const stem = (d, c, w) => `<path class="stem" pathLength="1" d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const fall = (x, y, rx, ry, c, k) => `<g class="drop" style="--y:${222 - y}px;--d:${1 + k * .55}s">${el(x, y, rx, ry, c, k * 50, '', '', `stroke="#0004" stroke-width=".5"`)}</g>`;
  const rg = (id, a, b, c) => `<radialGradient id="${u(id)}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
  const lg = (id, a, b) => `<linearGradient id="${u(id)}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const leaf = (x, y, len, wd, r, g) => `<g class="pop" transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0Q${len * .45} ${-wd * 2} ${len} 0Q${len * .45} ${wd * 2} 0 0Z" fill="url(#${u(g)})" stroke="#0003" stroke-width=".5"/><path d="M2 0H${len * .92}" stroke="#ffffff66" stroke-width=".8"/></g>`;
  const SH = `filter="url(#${u('sh')})"`, U = id => `url(#${u(id)})`;
  let defs = `<filter id="${u('sh')}" x="-25%" y="-25%" width="150%" height="160%"><feDropShadow dx="1.5" dy="2.5" stdDeviation="2" flood-color="#2a1a08" flood-opacity=".4"/></filter>` + rg('soil', '#8f6a3f', '#69452a', '#3f2813');
  let a = el(100, 233, 90, 8, '#2a1a0830') + el(100, 228, 84, 10, U('soil')) + Array.from({length: 22}, (_, k) => el(28 + k * 6.9 % 146, 222 + k * 5 % 11, 2.4, 1.3, k % 2 ? '#4a301a' : '#a8804f', k * 20)).join('');
  if (n === 0) { /* wheat: ears with grains and awns, leaf blades, nodes */
    defs += rg('gr', '#fbe59a', '#d8a53f', '#9d7120') + lg('lf', '#7f9a3c', '#bdbb5c');
    [[60, -14], [100, 0], [142, 14]].forEach(([x, b], s) => { a += leaf(x - b * .9, 214, 74, 3.4, s === 1 ? -80 : s ? -62 : -118, 'lf') + leaf(x - b * .5, 176, 56, 2.8, s === 2 ? -122 : -66, 'lf'); });
    [[60, -14], [100, 0], [142, 14]].forEach(([x, b]) => { const d = `M${x - b} 224Q${x - b} 140 ${x} 94`; a += stem(d, '#8f6f26', 4.4) + stem(d.replace(/(\d+) 224/, (m, p) => (+p + 1) + ' 224'), '#dcc16a', 1.2) + [196, 160, 128].map(y => `<rect x="${x - b * (y - 94) / 130 - 2.4}" y="${y}" width="5" height="3" rx="1.4" fill="#6f531c" opacity=".7"/>`).join('');
      for (let j = 0; j < 9; j++) { const y = 38 + j * 8, w = 6 - (j < 2 ? (2 - j) * 1.3 : 0), sc = j < 2 ? .85 : 1;
        [-1, 1].forEach(sd => { a += el(x + sd * w, y, 5.2 * sc, 10 * sc, U('gr'), sd * 22, 'pop', '', 'stroke="#8f661c" stroke-width=".5"') + (j < 8 ? `<path class="pop" d="M${x + sd * w} ${y - 8}L${x + sd * (w + 7 + j % 3 * 3)} ${y - 30 + j * 2}" stroke="#dcc16a" stroke-width=".8" opacity=".85" fill="none"/>` : ''); }); }
      a += el(x, 30, 4.6, 9, U('gr'), 0, 'pop'); });
    [[58, 90], [104, 100], [146, 88], [84, 80]].forEach(([x, y], k) => a += fall(x, y, 4, 8, U('gr'), k)); }
  if (n === 1) { /* almond tree: bark, lanceolate leaves, fuzzy green hulls (some split), nuts */
    defs += lg('lf', '#79ab5c', '#3f7a45') + lg('lf2', '#5d9460', '#2f6a3c') + rg('hl', '#cfe083', '#9bbd4c', '#5e8a34') + rg('nt', '#e8c79a', '#bd8d57', '#7d5a33');
    const tr = (d, w) => stem(d, '#4f3520', w) + stem(d, '#7a5532', w * .62) + stem(d.replace(/Q(\d+)/, (m, p) => 'Q' + (+p - 2)), '#a07848', w * .18);
    a += tr('M100 226Q96 160 99 112', 15) + tr('M99 150Q70 130 46 92', 7) + tr('M99 132Q134 112 158 76', 7) + tr('M99 122Q94 82 104 44', 6) + tr('M72 126Q60 110 52 98', 3.2);
    /* leaves and fruit are placed on the branch curves themselves, so every stalk touches wood */
    const twigs = [[[99, 150], [70, 130], [46, 92]], [[99, 132], [134, 112], [158, 76]], [[99, 122], [94, 82], [104, 44]], [[72, 126], [60, 110], [52, 98]]];
    const at = ([p, c, q], t) => [0, 1].map(i => (1 - t) * (1 - t) * p[i] + 2 * t * (1 - t) * c[i] + t * t * q[i]);
    const dir = ([p, c, q], t) => Math.atan2(2 * (1 - t) * (c[1] - p[1]) + 2 * t * (q[1] - c[1]), 2 * (1 - t) * (c[0] - p[0]) + 2 * t * (q[0] - c[0])) * 180 / Math.PI;
    const sprig = (x, y, r, len, g) => { const c = Math.cos(r * Math.PI / 180), s = Math.sin(r * Math.PI / 180); return `<path class="pop" d="M${x} ${y}l${c * 5} ${s * 5}" stroke="#4f6b32" stroke-width="1.4"/>` + leaf(x + c * 5, y + s * 5, len, 5, r, g); };
    twigs.forEach((b, i) => { (i === 3 ? [.55] : [.42, .6, .78]).forEach((t, j) => { const [x, y] = at(b, t), d = dir(b, t); [-1, 1].forEach(sd => a += sprig(x, y, d + sd * (48 + j * 4), 28 - j * 2, (j + (sd > 0)) % 2 ? 'lf' : 'lf2')); });
      const [x, y] = at(b, 1), d = dir(b, 1); [-28, 2, 32].forEach((o, j) => a += sprig(x, y, d + o, j === 1 ? 28 : 23, j === 1 ? 'lf' : 'lf2')); });
    [[0, .68, 1], [1, .66, 1], [2, .5, 0], [1, .3, 0]].forEach(([i, t, sp]) => { const [bx, by] = at(twigs[i], t), x = bx, y = by + 16; a += `<g class="pop" ${SH}><path d="M${bx} ${by}L${x} ${y - 10}" stroke="#4f6b32" stroke-width="2"/>` + el(x, y, 8.5, 12, U('hl'), 0) + el(x - 3, y - 4, 2.6, 5.5, '#ffffff', 10, '', '', 'opacity=".25"') + (sp ? el(x + 1, y + 1, 4.6, 8.5, U('nt'), 0, '', '', 'stroke="#5b3d1f" stroke-width=".6"') + `<path d="M${x - 2} ${y - 10}Q${x + 3} ${y} ${x - 1} ${y + 10}" stroke="#3d5a22" stroke-width="1.2" fill="none"/>` : '') + '</g>'; });
    [[84, 160], [100, 176], [120, 166], [136, 172]].forEach(([x, y], k) => a += fall(x, y, 5, 9, U('nt'), k)); }
  if (n === 2) { /* pumpkin cut open: ribbed skin, fibrous pulp, flat pale seeds, vine and lobed leaves */
    defs += rg('pk', '#f9a548', '#e0701c', '#a04408') + rg('fl', '#fcdc96', '#f4b457', '#da8a2a') + lg('lf', '#78ae60', '#3a7439') + lg('br', '#7a5532', '#4a3220');
    const lobe = (x, y, r, s) => `<g class="pop" transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0C-20 -10 -34 -30 -22 -46C-10 -40 -4 -50 0 -62C4 -50 10 -40 22 -46C34 -30 20 -10 0 0Z" fill="${U('lf')}" stroke="#0003" stroke-width=".6"/><path d="M0 0L-15 -32M0 0V-52M0 0L15 -32" stroke="#ffffff55" stroke-width="1" fill="none"/></g>`;
    a += lobe(54, 152, -22, 1) + lobe(160, 154, 22, .92) + stem('M24 224C6 150 56 112 100 100', '#4f7f45', 5) + `<path class="pop" d="M24 150q-14-4-12-16t12-6q8 4 4 10" stroke="#4f7f45" stroke-width="2" fill="none"/>`;
    a += `<g ${SH}>` + el(104, 166, 74, 58, U('pk')) + '</g>' + [-52, -26, 0, 26, 52].map(o => `<path d="M${104 + o * .55} 110C${104 + o} 136 ${104 + o} 196 ${104 + o * .55} 222" stroke="#9a4208" stroke-width="2.4" opacity=".45" fill="none"/><path d="M${106 + o * .55} 112C${106 + o} 138 ${106 + o} 194 ${106 + o * .55} 220" stroke="#ffc880" stroke-width="1.2" opacity=".35" fill="none"/>`).join('');
    a += `<path d="M96 112q-5-18 5-28q9-7 15 2q-2 15-6 26z" fill="${U('br')}" stroke="#2f1d0e" stroke-width=".8"/><path d="M100 108q-2-12 3-20M107 108q1-10 5-16" stroke="#a8825a" stroke-width="1" fill="none"/>`;
    a += el(104, 170, 52, 38, '#a24a0c') + el(104, 171, 48, 34, U('fl'), 0, 'pop') + [[70, 170, 104, 150, 138, 170], [76, 186, 104, 168, 132, 188], [84, 160, 104, 176, 126, 158], [90, 192, 104, 180, 120, 194]].map(([x1, y1, cx, cy, x2, y2]) => `<path class="pop" d="M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}" stroke="#e48f35" stroke-width="1.3" opacity=".75" fill="none"/>`).join('');
    [[88, 164, 70], [104, 158, 100], [120, 165, 120], [96, 178, 40], [112, 178, 150], [80, 178, 110], [128, 178, 60], [104, 170, 20]].forEach(([x, y, r]) => a += `<g class="pop" transform="translate(${x} ${y}) rotate(${r}) scale(.9)"><path d="M0-9C6-8 7 4 0 10C-7 4-6-8 0-9Z" fill="#f3efcf" stroke="#bfa86f" stroke-width=".8"/><path d="M0-6C4-5 4 3 0 7C-4 3-4-5 0-6Z" fill="#fffbe6" opacity=".8"/></g>`);
    [[88, 180], [108, 186], [122, 176], [100, 176]].forEach(([x, y], k) => a += fall(x, y, 5, 9, '#c9dcae', k)); }
  if (n === 3) { /* berry bush: woody stems, glossy serrate leaves, shiny red berries with calyx */
    defs += rg('br', '#ff9fb0', '#cf2a4c', '#7c1028') + lg('lf', '#5b9a52', '#2d5f35') + lg('lf2', '#7ab05f', '#3d7a40');
    const tr = (d, w) => stem(d, '#4a321b', w) + stem(d, '#7a5836', w * .55);
    a += tr('M100 226Q88 160 52 92', 7) + tr('M100 226Q104 140 104 56', 7) + tr('M100 226Q118 164 156 100', 7) + tr('M96 150Q130 130 150 112', 3.2) + tr('M92 170Q66 156 44 150', 3);
    /* every leaf sits on a branch: stalks start on the curve itself */
    const twigs = [[[100, 226], [88, 160], [52, 92]], [[100, 226], [104, 140], [104, 56]], [[100, 226], [118, 164], [156, 100]], [[96, 150], [130, 130], [150, 112]], [[92, 170], [66, 156], [44, 150]]];
    const at = ([p, c, q], t) => [0, 1].map(i => (1 - t) * (1 - t) * p[i] + 2 * t * (1 - t) * c[i] + t * t * q[i]);
    const dir = ([p, c, q], t) => Math.atan2(2 * (1 - t) * (c[1] - p[1]) + 2 * t * (q[1] - c[1]), 2 * (1 - t) * (c[0] - p[0]) + 2 * t * (q[0] - c[0])) * 180 / Math.PI;
    const sprig = (x, y, r, len, g) => { const c = Math.cos(r * Math.PI / 180), s = Math.sin(r * Math.PI / 180); return `<path class="pop" d="M${x} ${y}l${c * 5} ${s * 5}" stroke="#4f6b32" stroke-width="1.4"/>` + leaf(x + c * 5, y + s * 5, len, 6, r, g); };
    [[.52, .68, .84], [.5, .84], [.52, .68, .84], [.6, 1], [.6, 1]].forEach((ts, i) => ts.forEach((t, j) => { const [x, y] = at(twigs[i], t), d = dir(twigs[i], t);
      (t === 1 ? [-35, 0, 35] : [-55, 55]).forEach((o, k) => a += sprig(x, y, d + o, 23, (j + k) % 2 ? 'lf' : 'lf2')); }));
    [[52, 92], [104, 56], [156, 100], [104, 110]].forEach(([x, y]) => [[-9, 0], [9, 2], [0, 13]].forEach(([p, q]) => a += `<g class="pop" ${SH}>` + el(x + p, y + q, 9.5, 9.5, U('br')) + el(x + p - 3, y + q - 3.5, 3.2, 2, '#ffffff', -35, '', '', 'opacity=".85"') + el(x + p + 1, y + q + 8.2, 2.6, 1.5, '#3a1a10') + '</g>'));
    [[56, 108], [110, 76], [150, 116], [98, 130]].forEach(([x, y], k) => a += fall(x, y, 7, 7, U('br'), k)); }
  return `<svg viewBox="0 0 200 240" aria-hidden="true"><defs>${defs}</defs>${a}</svg>`;
}
/* "Texture and freshness": texture close-ups (crunch, chew, bite) and a care-tip illustration per list item */
function texArt(n){
  const id = k => `tx${n}${k}`, U = k => `url(#${id(k)})`;
  const stops = a => a.map((c, i) => `<stop offset="${i / (a.length - 1)}" stop-color="${c}"/>`).join('');
  const rg = (k, ...c) => `<radialGradient id="${id(k)}" cx=".36" cy=".3" r=".8">${stops(c)}</radialGradient>`;
  const lg = (k, ...c) => `<linearGradient id="${id(k)}" x1="0" y1="0" x2="0" y2="1">${stops(c)}</linearGradient>`;
  /* surface grain: turbulence lit from the top left, clipped to the shape */
  const grain = (k, f, d) => `<filter id="${id(k)}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${f}" numOctaves="3" seed="${n + 3}" result="t"/><feDiffuseLighting in="t" surfaceScale="${d}" lighting-color="#fff" result="l"><feDistantLight azimuth="225" elevation="50"/></feDiffuseLighting><feComposite in="SourceGraphic" in2="l" operator="arithmetic" k1="1.25" k3="0" k2=".08" result="m"/><feComposite in="m" in2="SourceAlpha" operator="in"/></filter>`;
  const s = (d, b) => `<svg viewBox="0 0 200 120" aria-hidden="true"><defs><filter id="${id('bl')}" x="-50%" y="-100%" width="200%" height="300%"><feGaussianBlur stdDeviation="3"/></filter>${d}</defs>${b}</svg>`;
  const shade = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#000" opacity=".35" filter="${U('bl')}"/>`;
  const P = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
  const L = (d, c, w, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
  const E = (x, y, rx, ry, fill, r = 0, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" transform="rotate(${r} ${x} ${y})" ${extra}/>`;
  const almond = (x, y, r, k) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${P('M-14 0C-7-9 12-11 15 0C12 11-7 9-14 0Z', U('al'))}${L('M-10-1Q2-4 12-1M-10 2Q2 5 12 3', '#6b3812', .7, .6)}</g>`;
  const pumpkin = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})">${P('M-10 0C-3-7 10-7 10 0C10 7-3 7-10 0Z', U('pu'))}${L('M-7 0Q1-4 8-1', '#cfd99a', .8, .7)}</g>`;
  const nuts = rg('al', '#e0a96a', '#a9672f', '#643514') + rg('pu', '#b3c67c', '#6a8540', '#32461c');
  if (n === 0) { /* an almond snapped in two, showing its pale inside */
    const half = 'M-42 2C-32-22 -2-28 10-24L4-14L12-5L3 4L11 13L5 24C-16 26-34 18-42 2Z';
    return s(nuts + rg('sk', '#d8a066', '#9c5c2a', '#552b0f') + rg('in', '#fff6de', '#f0d7a6', '#d3ac6e') + grain('g', '.09 .3', 2.2),
      shade(100, 96, 62, 7)
      + `<g transform="translate(88 62) rotate(-12)">${P(half, U('sk'), `filter="${U('g')}"`)}${[-12,-6,0,6,12].map(y => L(`M-36 ${y / 3}Q-14 ${y * 1.7} 4 ${y * 1.4}`, '#4c240b', .8, .5)).join('')}${L('M10-24L4-14L12-5L3 4L11 13L5 24', '#f3dcae', 3)}</g>`
      + `<g transform="translate(130 62) rotate(14)">${P('M-10-22C10-26 34-12 36 2C30 16 14 26-12 22L-6 13L-15 4L-5-5L-13-14Z', U('sk'), `filter="${U('g')}"`)}${P('M-7-18C8-21 26-10 29 1C24 12 10 20-8 18L-3 11L-10 3L-1-5L-9-13Z', U('in'))}${L('M2 1Q14-3 23 2', '#b98f52', 1, .7)}</g>`
      + [[-42,-30],[40,-34],[-50,16],[48,22],[-6,-46],[18,30]].map(([x, y], k) => `<path class="cr" style="--x:${x}px;--y:${y}px;--d:${k * .12}s" d="${k % 2 ? 'M108 58l6 1-3 5z' : 'M104 60l5-4 4 5-4 3z'}" fill="${k % 3 ? '#e9c98f' : '#a9672f'}"/>`).join('')); }
  if (n === 1) { /* a plump dried cranberry with deep glossy wrinkles */
    const b = 'M56 66C54 48 70 36 84 38C94 30 116 32 124 40C140 40 150 56 143 68C148 84 128 94 112 90C98 98 74 94 68 85C58 83 53 76 56 66Z';
    return s(rg('b', '#e4596f', '#a11f3c', '#4a0715') + grain('g', '.07 .1', 4),
      shade(100, 96, 50, 7) + `<g class="sq">${P(b, U('b'), `filter="${U('g')}"`)}`
      + ['M64 62Q80 56 88 68T112 72', 'M76 46Q92 54 108 46T136 58', 'M70 80Q90 74 100 84', 'M118 80Q122 66 140 66', 'M94 58Q104 64 120 58'].map(d => L(d, '#3d0410', 2.6, .6) + `<g transform="translate(0 2.4)">${L(d, '#ff9aa8', 1, .5)}</g>`).join('')
      + E(82, 49, 11, 4, '#fff', -20, 'opacity=".55"') + E(118, 47, 5, 2, '#fff', 15, 'opacity=".45"') + '</g>'); }
  if (n === 2) { /* an oat and seed cluster with a bite taken out */
    const bits = Array.from({length:34}, (_, k) => { const r = Math.sqrt((k + .5) / 34), a = k * 2.39996, x = 100 + Math.cos(a) * r * 49, y = 60 + Math.sin(a) * r * 30;
      return k % 7 === 3 ? pumpkin(x, y, k * 53) : k % 11 === 5 ? E(x, y, 6, 5, U('cr'), k * 40) : E(x, y, 10, 7, U('oa'), k * 47, 'stroke="#9a7538" stroke-width=".6"') + L(`M${x - 6} ${y}q6-3 12 0`, '#a98347', .7, .7); }).join('');
    return s(nuts + rg('oa', '#fdf0cc', '#e2bf7c', '#a67c3c') + rg('cr', '#d9546a', '#8c1b35', '#46060f') + grain('g', '.18', 1.6)
      + `<mask id="${id('m')}"><rect width="200" height="120" fill="#fff"/><g fill="#000"><circle cx="154" cy="36" r="15"/><circle cx="161" cy="55" r="13"/><circle cx="155" cy="73" r="13"/></g></mask>`,
      shade(98, 96, 56, 7) + `<g mask="${U('m')}"><g filter="${U('g')}">${E(100, 61, 52, 33, '#b98d47')}${bits}</g></g>` + E(164, 92, 4, 2.6, U('oa'), 20) + E(154, 98, 3, 2, U('oa'), -30) + E(172, 99, 2, 1.6, '#b98d47')); }
  if (n === 3) /* a kraft stand-up pouch with a window and a zip that slides shut */
    return s(nuts + lg('k', '#c9a06a', '#d9b681', '#a97f4b') + lg('z', '#f07a92', '#a8233f') + grain('g', '.6', 1.2) + `<clipPath id="${id('w')}"><rect x="74" y="54" width="52" height="42" rx="12"/></clipPath>`,
      shade(100, 113, 52, 5) + P('M58 10H142L147 104Q148 112 138 112H62Q52 112 53 104Z', U('k'), `filter="${U('g')}"`)
      + L('M60 16H140', '#7c592f', 1, .7) + [22, 30].map(y => L(`M58 ${y}H142`, '#6f4d26', 1.6, .7) + L(`M58 ${y + 2}H142`, '#f6dfb4', 1, .8)).join('')
      + `<g clip-path="${U('w')}"><rect x="70" y="50" width="60" height="50" fill="#4a2f17"/>${Array.from({length:22}, (_, k) => (k % 3 === 2 ? pumpkin : (x, y, r) => almond(x, y, r, .8))(78 + (k % 5) * 12 + (k % 2) * 4, 62 + Math.floor(k / 5) * 9, k * 67)).join('')}${P('M82 50L98 50L86 100L74 100Z', '#fff', 'opacity=".22"')}</g>`
      + '<rect x="74" y="54" width="52" height="42" rx="12" fill="none" stroke="#7c592f" stroke-width="2"/>' + L('M62 36Q60 70 66 106', '#fff', 3, .25) + L('M138 40Q143 74 134 108', '#5c3d1c', 3, .25)
      + `<g class="zip"><rect x="62" y="18" width="16" height="17" rx="4" fill="${U('z')}"/><rect x="65" y="20" width="10" height="3" rx="1.5" fill="#fff" opacity=".5"/></g>`);
  if (n === 4) { /* a clear water drop behind a no-moisture ring */
    const d = 'M100 16C100 16 70 56 70 78a30 30 0 0 0 60 0C130 56 100 16 100 16Z';
    return s(rg('w', '#e8f7ff', '#7cc0ea', '#1d6398') + lg('r', '#e2604f', '#9c1f15'),
      shade(100, 110, 34, 4) + P(d, U('w'), 'stroke="#2a6f9f" stroke-width="1"') + L('M80 82a21 21 0 0 0 30 17', '#e9fbff', 4, .8) + E(87, 68, 5, 12, '#fff', 24, 'opacity=".85"') + E(83, 86, 2.6, 2.6, '#fff')
      + `<g class="no"><circle cx="100" cy="62" r="50" fill="none" stroke="${U('r')}" stroke-width="8"/><path d="M65 27L135 97" stroke="#b83224" stroke-width="8" stroke-linecap="round"/>${L('M58 45A45 45 0 0 1 115 15', '#ffb0a4', 1.6, .8)}</g>`); }
  /* a cast iron skillet with nuts and seeds toasting and steam rising */
  return s(nuts + lg('ir', '#6d6862', '#2b2825', '#141210') + rg('pn', '#57514a', '#2a2622', '#100e0c') + grain('g', '.7', 1),
    shade(98, 106, 66, 6) + `<g filter="${U('g')}">${P('M30 74C32 108 148 108 150 74Z', U('ir'))}${P('M145 72L188 64Q196 63 196 69Q196 74 189 75L147 84Z', U('ir'))}${E(90, 74, 60, 17, '#4b4640')}${E(90, 75, 54, 13.5, U('pn'))}</g>`
    + E(186, 69.5, 4, 2.2, '#0c0b0a', -10) + L('M34 70Q56 56 100 58', '#cfc8bd', 1.4, .6)
    + [[62,74,10],[80,70,-30],[100,69,45],[119,73,160],[75,80,70],[96,79,-12],[113,81,25]].map(([x, y, r], k) => k % 3 === 1 ? pumpkin(x, y, r) : almond(x, y, r, .72)).join('')
    + [66,90,114].map((x, k) => `<path class="heat" style="--d:${k * .45}s" d="M${x} 56C${x - 10} 44 ${x + 10} 36 ${x} 24S${x - 6} 12 ${x + 2} 6" fill="none" stroke="#c9b8a6" stroke-width="5" stroke-linecap="round" opacity=".75" filter="${U('bl')}"/>`).join(''));
}
/* "Packaging and quality": pack wall, seal and check close-ups, plus a badge per list item */
function pkArt(n){
  const id = k => `pk${n}${k}`, U = k => `url(#${id(k)})`;
  const stops = a => a.map((c, i) => `<stop offset="${i / (a.length - 1)}" stop-color="${c}"/>`).join('');
  const lg = (k, x2, y2, ...c) => `<linearGradient id="${id(k)}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops(c)}</linearGradient>`;
  const rg = (k, ...c) => `<radialGradient id="${id(k)}" cx=".36" cy=".3" r=".8">${stops(c)}</radialGradient>`;
  const grain = (k, f, d) => `<filter id="${id(k)}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${f}" numOctaves="3" seed="${n + 5}" result="t"/><feDiffuseLighting in="t" surfaceScale="${d}" lighting-color="#fff" result="l"><feDistantLight azimuth="225" elevation="50"/></feDiffuseLighting><feComposite in="SourceGraphic" in2="l" operator="arithmetic" k1="1.25" k3="0" k2=".08" result="m"/><feComposite in="m" in2="SourceAlpha" operator="in"/></filter>`;
  const s = (d, b) => `<svg viewBox="0 0 200 120" aria-hidden="true"><defs><filter id="${id('bl')}" x="-50%" y="-100%" width="200%" height="300%"><feGaussianBlur stdDeviation="3"/></filter>${d}</defs>${b}</svg>`;
  const shade = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#000" opacity=".32" filter="${U('bl')}"/>`;
  const P = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
  const L = (d, c, w, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
  const almond = (x, y, r, k) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${P('M-14 0C-7-9 12-11 15 0C12 11-7 9-14 0Z', U('al'))}${L('M-10-1Q2-4 12-1M-10 2Q2 5 12 3', '#6b3812', .7, .6)}</g>`;
  const al = rg('al', '#e0a96a', '#a9672f', '#643514');
  if (n === 0) /* three peeled-apart films of a pack wall: kraft, foil and clear film */
    return s(al + lg('k', 1, 1, '#dcb883', '#b88b52') + lg('f', 1, .6, '#f4f6f8', '#8d97a0', '#eef1f4', '#7e8891', '#d8dde2') + lg('c', 1, 1, '#e8f7ffcc', '#9fc8e266') + grain('g', '.7', 1.3),
      shade(102, 108, 58, 5) + [[U('k'), 60, U('g')], [U('f'), 38, ''], [U('c'), 16, '']].map(([f, y, fl], k) => `<g class="lay" style="--d:${k * .25}s">${P(`M60 ${y}H158L140 ${y + 24}Q138 ${y + 27} 132 ${y + 27}H42Q38 ${y + 27} 42 ${y + 22}Z`, f, fl ? `filter="${fl}"` : '')}${L(`M43 ${y + 27}H134Q139 ${y + 27} 141 ${y + 24}L158 ${y}`, '#00000055', 1.4)}${L(`M61 ${y + 1}H155`, '#fff', 1, .7)}</g>`).join('')
      + [58, 80, 102, 124, 146].map((x, k) => almond(x - 6, 106, k * 63, .62)).join(''));
  if (n === 1) /* a steel heat sealer pressing a crimped seal across a kraft pouch */
    return s(lg('k', 1, 0, '#a97f4b', '#dcbb86', '#cda56d', '#96703f') + lg('m', 0, 1, '#f5f6f7', '#aab0b6', '#6c7278', '#c3c8cd') + grain('g', '.6', 1.3),
      shade(100, 113, 56, 5) + P('M50 48H150L156 108Q156 114 146 112Q100 108 54 112Q44 114 44 108Z', U('k'), `filter="${U('g')}"`)
      + '<rect x="50" y="48" width="100" height="17" fill="#8c6636" opacity=".35"/>' + Array.from({length:25}, (_, k) => L(`M${53 + k * 3.9} 50v13`, '#5f4120', 1.3, .65) + L(`M${54.4 + k * 3.9} 50v13`, '#f5ddb0', .8, .7)).join('')
      + L('M66 72Q62 92 58 106', '#fff', 4, .2) + L('M132 70Q140 90 142 108', '#5c3d1c', 3, .25)
      + `<g class="st"><rect x="92" y="0" width="16" height="10" fill="${U('m')}"/><rect x="38" y="8" width="124" height="17" rx="4" fill="${U('m')}"/><rect x="46" y="25" width="108" height="6" rx="1" fill="#4d5258"/>${L('M43 11H157', '#fff', 1.4, .9)}<circle cx="47" cy="17" r="2.4" fill="#565b61"/><circle cx="153" cy="17" r="2.4" fill="#565b61"/></g>`);
  if (n === 2) /* a magnifying glass passing over almonds */
    return s(al + lg('rim', 1, 1, '#fdfdfd', '#8b9299', '#e9ecef', '#565c62') + lg('wd', 1, 0, '#a86c38', '#4d2a10') + rg('gl', '#ffffff55', '#bfe3f522', '#7fb8d955') + grain('g', '.1 .25', 1.8),
      shade(96, 98, 58, 7) + `<g filter="${U('g')}">${almond(74, 74, -18, 2)}${almond(116, 80, 22, 1.7)}${almond(100, 56, -40, 1.6)}</g>`
      + `<g class="mg"><path d="M118 74L146 103" stroke="${U('wd')}" stroke-width="11" stroke-linecap="round"/><path d="M116 72L124 80" stroke="#aeb4ba" stroke-width="11"/><circle cx="100" cy="55" r="27" fill="${U('gl')}" stroke="${U('rim')}" stroke-width="7"/>${L('M81 50A20 20 0 0 1 96 36', '#fff', 3.5, .85)}${L('M90 56l8 8 15-17', '#1f7a43', 6)}${L('M90 56l8 8 15-17', '#72e096', 3)}</g>`);
  if (n === 3) /* folded recycling arrows in shaded green */
    return s(lg('a', 1, 1, '#9bd08f', '#4c8a50', '#2a5a34'), shade(100, 111, 38, 4) + '<g class="rc">' + [0, 120, 240].map(r => `<g transform="rotate(${r} 100 60)">${P('M86 19Q116 8 135 32L143 27L140 54L117 42L125 38Q112 23 91 30Z', U('a'), 'stroke="#23492b" stroke-width=".8" stroke-linejoin="round"')}${L('M89 21Q115 12 133 33', '#e3f7da', 1.4, .8)}</g>`).join('') + '</g>');
  if (n === 4) /* a printed batch sticker with a lifting corner */
    return s(lg('pa', 1, 1, '#ffffff', '#f6f0e0', '#e6dcc4') + lg('cu', 1, 1, '#b9ad91', '#fffdf4') + grain('g', '.8', .8),
      shade(103, 108, 52, 6) + `<g transform="rotate(-3 100 60)">${P('M52 10H148Q153 10 153 15V92L135 111H52Q47 111 47 106V15Q47 10 52 10Z', U('pa'), `filter="${U('g')}"`)}`
      + Array.from({length:30}, (_, k) => `<rect x="${58 + k * 2.8}" y="19" width="${[1.8, .8, 1.2, .6][k * 7 % 4]}" height="34" fill="#17120c"/>`).join('')
      + [['BATCH', 66], ['BEST BEFORE', 83]].map(([t, y]) => `<text x="58" y="${y}" font-family="monospace" font-size="7" font-weight="700" fill="#2a2118">${t}</text>`).join('')
      + L('M58 73H128', '#2a2118', 1, .5) + '<rect class="bl" x="58" y="87" width="58" height="10" rx="1.5" fill="#d4506f" opacity=".55"/>' + L('M58 104H122', '#8a7a63', 2, .5) + P('M153 92L135 111Q138 96 134 93Q144 95 153 92Z', U('cu')) + '</g>');
  /* a gold rosette with satin ribbons */
  const teeth = Array.from({length:64}, (_, k) => { const a = k / 64 * 6.283, r = k % 2 ? 36 : 40; return `${100 + Math.cos(a) * r},${48 + Math.sin(a) * r}`; }).join(' ');
  return s(lg('go', 1, 1, '#fff2b8', '#d3a033', '#f6d77a', '#8d5f12') + rg('in', '#f8dc86', '#c99528', '#8a5c10') + lg('ri', 1, 0, '#7c1b33', '#e46683', '#9d2743'),
    shade(100, 113, 34, 4) + P('M80 72L64 112L79 107L88 118L104 80Z', U('ri')) + P('M120 72L136 112L121 107L112 118L96 80Z', U('ri')) + L('M81 78L71 104M119 78L129 104', '#ffc4d0', 1.2, .6)
    + `<g class="no"><polygon points="${teeth}" fill="${U('go')}"/><circle cx="100" cy="48" r="30" fill="${U('in')}" stroke="#fce9a6" stroke-width="2"/><circle cx="100" cy="48" r="25" fill="none" stroke="#86590f" stroke-width="1" stroke-dasharray="2 3"/>${L('M87 49l9 9 18-20', '#7a500c', 8)}${L('M87 47l9 9 18-20', '#fff9e3', 6)}${L('M72 36A30 30 0 0 1 92 20', '#fff', 3, .7)}</g>`);
}
/* realistic jar: every piece drawn once on a canvas, then reused as an image */
let jarURL;
function jarImg(){
  if (jarURL) return jarURL;
  const c = document.createElement('canvas'); c.width = 600; c.height = 780;
  const g = c.getContext('2d'); let s = 7;
  const R = (a = 0, b = 1) => a + (s = s * 16807 % 2147483647) / 2147483647 * (b - a);
  const lin = (x0, y0, x1, y1, st) => { const q = g.createLinearGradient(x0, y0, x1, y1); st.forEach(([o, k]) => q.addColorStop(o, k)); return q; };
  const jar = () => { g.beginPath(); g.moveTo(140, 72); g.lineTo(460, 72); g.lineTo(460, 112); g.bezierCurveTo(465, 145, 560, 140, 560, 215); g.lineTo(560, 700); g.quadraticCurveTo(560, 765, 490, 765); g.lineTo(110, 765); g.quadraticCurveTo(40, 765, 40, 700); g.lineTo(40, 215); g.bezierCurveTo(40, 140, 135, 145, 140, 112); g.closePath(); };
  const blob = (rx, ry, n, j) => { const p = Array.from({length:n}, (_, i) => { const a = i / n * 6.283, m = 1 + R(-j, j); return [Math.cos(a) * rx * m, Math.sin(a) * ry * m]; });
    g.beginPath(); p.forEach(([x, y], i) => { const [u, v] = p[(i + 1) % n]; if (!i) g.moveTo((p[n-1][0] + x) / 2, (p[n-1][1] + y) / 2); g.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2); }); g.closePath(); };
  const line = (col, w, d) => { g.strokeStyle = col; g.lineWidth = w; g.stroke(new Path2D(d)); };
  const body = (hi, mid, lo) => { const q = g.createRadialGradient(-7, -6, 1, 0, 0, 32); q.addColorStop(0, hi); q.addColorStop(.5, mid); q.addColorStop(1, lo);
    g.shadowColor = '#2a140088'; g.shadowBlur = 7; g.shadowOffsetY = 4; g.fillStyle = q; g.fill(); g.shadowColor = 'transparent'; };
  const draw = [
    () => { blob(R(16, 22), R(12, 17), 11, .14); body('#fbeecb', R() > .5 ? '#e3c88e' : '#d8b877', '#a9854a'); line('#a5814599', 1.4, 'M-13 1Q0 -4 13 1'); line('#fff6dc88', 1, 'M-9 -5Q0 -8 8 -5'); },
    () => { const k = R(.9, 1.1); g.scale(k, k); g.beginPath(); g.moveTo(-28, 0); g.bezierCurveTo(-14, -19, 24, -22, 28, 0); g.bezierCurveTo(24, 22, -14, 19, -28, 0); body('#d39a5c', '#a5652f', '#5e3214');
      for (let i = -2; i < 3; i++) line('#5a2d1066', 1.2, `M-24 ${i}Q0 ${i * 7} 23 ${i * 4}`); },
    () => { g.beginPath(); g.moveTo(-23, 0); g.bezierCurveTo(-8, -15, 22, -15, 23, 0); g.bezierCurveTo(22, 15, -8, 15, -23, 0); body('#a9bd77', '#66823f', '#34491f'); line('#cbd79c99', 1.6, 'M-17 0Q0 -12 18 -3M-17 0Q0 12 18 3'); line('#33471d88', 1, 'M-15 1Q2 3 17 0'); },
    () => { blob(R(17, 22), R(14, 18), 10, .2); body('#c4465c', R() > .4 ? '#8c1f38' : '#6d1a3a', '#350a1a'); line('#2a061466', 1.8, 'M-12 -3Q-3 3 2 -6M-4 9Q5 1 13 5M5 -9Q8 -2 15 -4'); line('#ffb9c277', 2, 'M-10 -8Q-6 -12 0 -11'); }
  ];
  const bands = [[560, 765], [420, 560], [315, 420], [240, 315]], back = ['#b9965a', '#7a461f', '#4d6330', '#55142a'], step = [19, 25, 22, 22];
  g.save(); g.shadowColor = '#4a2c0a55'; g.shadowBlur = 24; g.shadowOffsetY = 12; jar(); g.fillStyle = '#fdf6e8'; g.fill(); g.restore();
  g.save(); jar(); g.clip();
  bands.forEach(([top, bot], n) => { g.fillStyle = back[n]; g.fillRect(30, top + 6, 540, bot - top);
    for (let y = bot; y > top; y -= step[n]) for (let x = 40; x < 580; x += step[n] * 1.5) { g.save(); g.translate(x + R(-12, 12), y + R(-7, 7)); g.rotate(R(0, 6.283)); draw[n](); g.restore(); } });
  g.fillStyle = lin(40, 0, 560, 0, [[0, '#2a190a77'], [.12, '#2a190a11'], [.5, '#fff0'], [.86, '#2a190a18'], [1, '#2a190a88']]); g.fillRect(30, 60, 540, 720);
  g.fillStyle = lin(60, 0, 150, 0, [[0, '#fff0'], [.4, '#ffffff66'], [1, '#fff0']]); g.fillRect(60, 180, 90, 560);
  g.fillStyle = '#ffffff55'; g.fillRect(522, 200, 9, 500); g.fillStyle = '#ffffff30'; g.fillRect(70, 732, 460, 12);
  g.restore();
  jar(); g.lineWidth = 9; g.strokeStyle = '#ffffffcc'; g.stroke(); jar(); g.lineWidth = 2; g.strokeStyle = '#8c7a5e88'; g.stroke();
  g.fillStyle = lin(125, 0, 475, 0, [[0, '#6b4f22'], [.18, '#e9cf8b'], [.34, '#b7903f'], [.62, '#f4e0a8'], [.82, '#a37e35'], [1, '#5a421b']]);
  g.beginPath(); g.roundRect(125, 8, 350, 76, [14, 14, 5, 5]); g.fill();
  for (let x = 138; x < 466; x += 9) { g.fillStyle = '#00000028'; g.fillRect(x, 30, 2, 46); g.fillStyle = '#ffffff38'; g.fillRect(x + 2, 30, 2, 46); }
  g.fillStyle = '#fff6'; g.fillRect(137, 17, 326, 4);
  return jarURL = c.toDataURL();
}
let cur = -1;
function sel(i){ if (i === cur) return; cur = i; const t = TABS[i];
  [...tabs.children].forEach((b, j) => { b.setAttribute('aria-selected', j === i); b.tabIndex = j === i ? 0 : -1; });
  panel.style.setProperty('--ac', t[3]);
  const st = document.getElementById('inside').style;
  const col = t[4] || [t[3], '#e9dcbb', '#c98a2b'], n3 = t[2].length;
  st.setProperty('--bg', ['#f7e9c6','#dfeedd','#f9e2c4','#f8dde2','#dcebf1'][i]); st.setProperty('--ac', t[3]);
  /* bowl seen from above: one wedge of pieces per point, placed on a sunflower spiral so they spread evenly */
  const bits = Array.from({length:150}, (_, k) => { const r = Math.sqrt((k + .5) / 150) * 44, a = k * 2.39996, turn = (a / (2 * Math.PI)) % 1, w = Math.floor(turn * n3);
    return `<b class="s${t[4] ? w : (i + w) % 4}" style="left:${50 + r * Math.sin(a)}%;top:${50 - r * Math.cos(a)}%;background:${col[w]};rotate:${(k * 67) % 360}deg"></b>`; }).join('');
  panel.innerHTML = `<div class="pn-in"><div class="bowl" aria-hidden="true">${bits}</div><div class="pn-k">${pad(i)} / ${pad(TABS.length - 1)}</div><h3>${t[0]}</h3><p class="pn-lead">${t[1]}</p>
   <ul class="pn-list">${t[2].map((x, n) => `<li style="--i:${n};--dot:${col[n]}"><i></i><span>${x}</span></li>`).join('')}</ul>
   <div class="pn-foot"><div class="pn-dots" aria-hidden="true">${TABS.map((_, n) => `<span class="${n === i ? 'on' : ''}"></span>`).join('')}</div><button class="pn-next" type="button">${i < TABS.length - 1 ? 'Next: ' + TABS[i + 1][0] + ' &rarr;' : 'Continue &darr;'}</button></div></div>`;
  if (i === 1) { const pn = panel.querySelector('.pn-in'); pn.classList.add('grow'); pn.querySelector('.bowl').remove();
    pn.querySelectorAll('.pn-list li').forEach((li, n) => { li.querySelector('i').outerHTML = plantArt(n); }); }
  if (i === 3) { const pn = panel.querySelector('.pn-in'); pn.classList.add('grow', 'tex'); pn.querySelector('.bowl').remove();
    const row = document.createElement('div'); row.className = 'tex-row';
    row.innerHTML = [['Crunch', 'a clean snap from nuts'], ['Chew', 'soft, springy fruit'], ['Bite', 'tender grains and seeds']].map((c, n) => `<figure>${texArt(n)}<figcaption><b>${c[0]}</b><span>${c[1]}</span></figcaption></figure>`).join('');
    pn.querySelector('.pn-lead').after(row);
    pn.querySelectorAll('.pn-list li').forEach((li, n) => { li.querySelector('i').outerHTML = texArt(3 + n); }); }
  if (i === 4) { const pn = panel.querySelector('.pn-in'); pn.classList.add('grow', 'tex'); pn.querySelector('.bowl').remove();
    const row = document.createElement('div'); row.className = 'tex-row';
    row.innerHTML = [['Layers', 'a pack wall made in layers'], ['Sealed', 'closed along the top'], ['Checked', 'looked over by batch']].map((c, n) => `<figure>${pkArt(n)}<figcaption><b>${c[0]}</b><span>${c[1]}</span></figcaption></figure>`).join('');
    pn.querySelector('.pn-lead').after(row);
    pn.querySelectorAll('.pn-list li').forEach((li, n) => { li.querySelector('i').outerHTML = pkArt(3 + n); }); }
  if (i === 2) { /* composition: a jar layered by quantity, beside a sample pack label */
    const mix = [['Oats', '#ecdcb4', 40], ['Almonds', '#d69a45', 27], ['Pumpkin seeds', '#8fbf9c', 20], ['Dried berries', '#dc7288', 13]];
    const pn = panel.querySelector('.pn-in'); pn.classList.add('comp');
    pn.querySelector('.bowl').outerHTML = `<div class="jar" role="img" aria-label="Sample blend, most to least: oats, almonds, pumpkin seeds, dried berries"><div class="shot"><img src="${jarImg()}" alt="">${mix.map((m, n) => `<span style="top:${[84, 63, 47, 35.5][n]}%"><b>${n + 1}</b>${m[0]}</span>`).join('')}</div></div>`;
    pn.querySelector('.pn-list').outerHTML = `<div class="label"><h4>Sample label</h4>
      <p><strong>Ingredients:</strong> oats, <u>almonds</u>, pumpkin seeds, dried berries.</p>
      <p class="warn"><strong>Allergens:</strong> almonds (tree nuts). Oats may contain gluten.</p>
      <table><caption>Nutrition per serving</caption>${['Energy', 'Protein', 'Fibre', 'Total fat'].map(k => `<tr><th>${k}</th><td>to be tested</td></tr>`).join('')}</table>
      <small>Example only. Ingredients are listed from most to least; this is not a tested recipe.</small></div>`; }
  panel.querySelector('.pn-next').onclick = () => go(i + 1);
  const on = tabs.children[i]; tabs.scrollLeft += on.getBoundingClientRect().left - tabs.getBoundingClientRect().left - 4; /* keep the chosen topic in view on narrow screens */ }
/* scroll drives the topics: #inside is tall, its stage is sticky, and scroll progress through it picks the topic */
const inside = document.getElementById('inside');
const span = () => Math.max(1, inside.offsetHeight - innerHeight), top0 = () => inside.getBoundingClientRect().top + scrollY;
function go(n){ /* n past the last topic continues to the next section */
  const y = n >= TABS.length ? top0() + inside.offsetHeight : top0() + (n + .5) / TABS.length * span();
  if (window.lenis) lenis.scrollTo(y, {duration:1.3}); else scrollTo({top:y, behavior:matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'}); }
let tick = false;
function onScroll(){ if (tick) return; tick = true; requestAnimationFrame(() => { tick = false;
  const p = Math.min(1, Math.max(0, -inside.getBoundingClientRect().top / span()));
  sel(Math.min(TABS.length - 1, Math.floor(p * TABS.length))); }); }
addEventListener('scroll', onScroll, {passive:true}); addEventListener('resize', onScroll); onScroll(); sel(Math.max(cur, 0));
