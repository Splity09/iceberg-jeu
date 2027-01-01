import { hasard } from './regles.js';
import { plusTard } from './fond.js';
const rvb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), hex = (L) => '#' + L.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const mele = (a, b, t) => { const A = rvb(a), B = rvb(b); return hex(A.map((v, i) => v + (B[i] - v) * t)); };
export const HAUT = {
  couchant: ['#4059c1', '#4c6fd6', '#5d7fe0', '#7a6fd2', '#7657b8', '#4d3f9c', '#2f2f7e', '#1c1f5c', '#121544', '#0c0e33'],
  sakura: ['#8f8ae0', '#c79ce8', '#f2a6da', '#ffaec0', '#ffbb98', '#ee8c9c', '#b064a8', '#5f3f90', '#2a2560', '#11133b'],
  aurore: ['#0b1835', '#12365a', '#17596f', '#1f7a80', '#23688c', '#254b8c', '#2a357c', '#1f2261', '#141648', '#0c0d33'],
  noel: ['#142063', '#1d3080', '#2c469c', '#4552ab', '#6a4fa3', '#7e4490', '#5b357f', '#382865', '#1e1a4a', '#0f0e35'],
  foire: ['#0d3f5a', '#11526c', '#1b6a80', '#2f8290', '#4a7f9c', '#5a689c', '#544c86', '#3a3268', '#201f4c', '#0e1036'],
  bleu: ['#196dcb', '#2b86e0', '#4aa2ee', '#3f8fe6', '#3574d6', '#2f58bd', '#28409c', '#1d2b78', '#141c55', '#0c1138'],
  lagon: ['#167ab7', '#1f97c6', '#38b3c9', '#2f9cc6', '#2b7fbf', '#2c60ab', '#2a448f', '#1f2d70', '#151d50', '#0c1136'],
  bonbons: ['#9a62d6', '#b066d6', '#cf6fc4', '#e07fae', '#b766a8', '#84509a', '#573f8a', '#362f72', '#1f2156', '#10113a'],
  lanternes: ['#ffffff', '#ffffff', '#f2f4fa', '#dfe4f2', '#c8d0e8', '#aeb6dc', '#949cce', '#7a82bc', '#6168a6', '#4c5290'],
  jurassique: ['#1d6b55', '#2a8560', '#54ab68', '#8ccb70', '#c0e27c', '#ffdb92', '#f29a80', '#a8608c', '#4a3a80', '#151743'],
  chambre: ['#4a3b74', '#574686', '#65539a', '#655fa8', '#5560aa', '#42529a', '#313f80', '#242f66', '#19214e', '#10153a'],
  volcan: ['#26111f', '#4a1a2c', '#74263a', '#8c3350', '#6e2f62', '#4c2a66', '#33235c', '#221a4a', '#17123a', '#0d0a28'],
  desert: ['#c46a74', '#d27f7c', '#dd9285', '#cf7f86', '#b1668a', '#8a4f8a', '#5f3b7c', '#3a2863', '#1f1a4a', '#100f35'],
  ville: ['#12153b', '#1f2158', '#2e2c74', '#433a90', '#573f98', '#553688', '#412a70', '#2b2058', '#191644', '#0d0d33'],
  automne: ['#e56e5e', '#ee8468', '#f39a76', '#e58379', '#c5687f', '#96507f', '#673d76', '#402c62', '#221c4a', '#110f36'],
  lune: ['#171047', '#2c1c70', '#452c96', '#5f3fb4', '#5236a6', '#3e2a8c', '#2d2072', '#1f175a', '#151045', '#0c0930'],
};
const FEUILLES = 9, PARALLAXE = .42;
function peupler() {
  const r = hasard(2026), L = [], a = (u, v) => u + r() * (v - u), met = (n, y, x, k, par, v = 0) => L.push({ n, y, x, k, par, v, p: r() * 9 }), bord = (i) => (i % 2 ? a(.72, 1) : a(0, .28));
  let i = 0; for (let y = 17; y < 64; y += a(5, 7)) met('nuage' + (1 + (r() * 3 | 0)), y, bord(i++), a(.28, .52), a(.76, .90), a(.002, .004) * (r() < .5 ? -1 : 1));
  for (let y = 66; y < 100; y += a(9, 13)) met('nuage' + (1 + (r() * 3 | 0)), y, bord(i++), a(.18, .30), a(.5, .7), a(.002, .003));
  for (let y = 56; y < 800; y += a(2.2, 4.2) * (y < 84 ? 1.6 : 1)) met('etoile', y, a(.02, .98), a(.024, .060), a(.30, .55));
  return L.sort((p, q) => p.par - q.par);
}
const OBJETS = peupler();
export const IMAGES_CIEL = ['nuage1', 'nuage2', 'nuage3', 'etoile', 'pleinelune', 'luneveil', 'strate1', 'strate2', 'strate3', 'montgolfiere'];
const LARGE = 1.28;      // assez large pour que les pieds des feuilles, coupés net, restent hors de l'écran
const nappes = new Map();
function nappe(f, id, j, l) {
  const cle = `${id}|${j}|${Math.round(l)}`; let n = nappes.get(cle); if (n) { nappes.delete(cle); nappes.set(cle, n); return n; }
  const im = f.im[f.monde?.nappe?.(j)] || f.im['strate' + (1 + j % 3)]; if (!im) return null; const w = Math.min(860, Math.round(l * LARGE * Math.min(1.7, devicePixelRatio || 1))), h = Math.round(w * im.height / im.width), m = Math.round(w * .05), t = document.createElement('canvas'), q = t.getContext('2d'); t.width = w; t.height = h; if (j % 2) { q.translate(w, 0); q.scale(-1, 1); } q.drawImage(im, 0, 0, w, h); q.setTransform(1, 0, 0, 1, 0, 0);
  const C = HAUT[id], c = C[Math.min(FEUILLES, j)], k = j > FEUILLES ? 1 + .12 * Math.sin(j * 1.7) : 1; q.globalCompositeOperation = 'multiply'; const d = q.createLinearGradient(0, 0, 0, h); d.addColorStop(0, mele(c, '#000022', .10)); d.addColorStop(.55, c); d.addColorStop(1, mele(c, '#ffffff', j < 5 ? .26 : .14)); q.fillStyle = d; q.fillRect(0, 0, w, h); if (k !== 1) { q.fillStyle = `rgba(0,0,30,${Math.max(0, 1 - k)})`; q.globalCompositeOperation = 'source-atop'; q.fillRect(0, 0, w, h); }
  if (j >= 4 || f.monde?.etoiles) { q.globalCompositeOperation = 'source-atop'; const r = hasard(j * 91 + 7), N = Math.max(f.monde?.etoiles || 0, Math.min(46, (j - 3) * 12)); for (let i = 0; i < N; i++) { const x = r() * w, y = r() * h * .72, p = w * (.0011 + r() * .0022); q.fillStyle = 'rgba(255,236,190,.16)'; q.beginPath(); q.arc(x, y, p * 3.2, 0, 7); q.fill(); q.fillStyle = '#fff4d6'; q.beginPath(); q.arc(x, y, p, 0, 7); q.fill(); } }
  q.globalCompositeOperation = 'destination-in'; q.save(); if (j % 2) { q.translate(w, 0); q.scale(-1, 1); } q.drawImage(im, 0, 0, w, h); q.restore();
  n = document.createElement('canvas'); n.width = w; n.height = h + m * 2; const g = n.getContext('2d'); g.shadowColor = 'rgba(4,8,44,.55)'; g.shadowBlur = m; g.shadowOffsetY = m * .55; g.drawImage(t, 0, 0); g.shadowColor = 'transparent'; g.drawImage(t, 0, 0); n.creux = h * .235 / h;
  nappes.set(cle, n); if (nappes.size > 12) nappes.delete(nappes.keys().next().value); return n;
}
export const preparer = (f, id, j, l) => plusTard((g) => { const n = f.id === id && nappe(f, id, j, l); if (n) g.drawImage(n, 0, 0, l * LARGE, l * LARGE * n.height / n.width); }, true);
export const preparerTout = (f, id, l) => { for (let j = 1; j <= FEUILLES + 1; j++) preparer(f, id, j, l); };
export function feuilles(f, g, id, l, h, yT, dx) {
  const W = l * LARGE, im = f.im.strate1; if (!im) return; const H = W * im.height / im.width, pas = W * .74, apex = H * .765;
  for (let j = 1; j < 400; j++) { const y = yT - (j - 1) * pas - apex; if (y + H * 1.1 < 0) break; if (y > h) continue; if (j >= (f.nappe || 0)) { f.nappe = j + 1; preparer(f, id, j + 1, l); } const n = nappe(f, id, j, l); if (!n) return; g.drawImage(n, (l - W) / 2 + dx * l * (.10 + .03 * (j % 3)), y, W, W * n.height / n.width); }
}
export const decalageCiel = (alt) => alt * PARALLAXE;
const LOIN = .74;
export function objets(f, g, t, l, h, s, milieu, pres) {
  for (const o of OBJETS) {
    if (o.par >= LOIN !== pres) continue; const e = o.n === 'etoile';
    const dy = (o.y + (e ? 744 * Math.max(0, Math.round((milieu - o.y) / 744)) : 0) - milieu) * s * o.par, y = h * .5 - dy; if (y < -l * .4 || y > h + l * .4 || !f.im[o.n]) continue;
    const tour = 1 + o.k * 1.4, x = (((o.x + t * o.v) % tour + tour) % tour - (e ? 0 : o.k * .7)) * l, w = o.k * l;
    if (e) { g.globalAlpha = .78 + .16 * Math.sin(t * .9 + o.p * 3); f.poser(g, o.n, x, y, w, o.p); g.globalAlpha = 1; } else f.poser(g, o.n, x, y, w, 0, 1, 1, o.par > .6 ? 1 : 0);
  }
}
export function lune(f, g, t, l, h, s, milieu, but) {
  const des = but * .62, v = f.eveil, clin = v > 1.2 && v % 3.1 < .13, im = (v > .16 && !clin && f.im.luneveil) || f.im.pleinelune;
  const k = Math.max(0, Math.min(1, (milieu - des) / (but - des))); if (!im || k <= 0 || milieu > but + 60) return;
  const e = k * k * (3 - 2 * k), w = l * (.12 + .98 * e), y = milieu < but ? h * (.10 + .02 * Math.sin(t * .6)) + (h * .30 - h * .10) * e : h * .30 + (milieu - but) * s * .8, x = l * (.5 - .30 * (1 - e));
  g.save(); g.globalAlpha = Math.min(1, k * 5); g.globalCompositeOperation = 'lighter'; const d = g.createRadialGradient(x, y, w * .2, x, y, w * .95); d.addColorStop(0, 'rgba(255,235,180,.42)'); d.addColorStop(1, 'rgba(255,235,180,0)'); g.fillStyle = d; g.fillRect(x - w, y - w, 2 * w, 2 * w); g.globalCompositeOperation = 'source-over'; const hh = w * im.height / im.width; g.translate(x, y); const b = v >= 0 ? Math.exp(-v * 2.2) * Math.sin(v * 13) : 0; g.rotate(Math.sin(t * .3) * .03 + b * .06); g.scale(1 + b * .10, 1 - b * .08);
  g.drawImage(im, -w / 2, -hh / 2, w, hh); g.restore();
}
export function arche(f, g, t, l, h, s, milieu, alt) {
  const A = f.arcs; if (!A?.arcenciel || !alt) return; const w = l * 1.12, hh = w * A.arcenciel.height / A.arcenciel.width, y = h * .5 - (alt - milieu) * s * LOIN + Math.sin(t * .8) * 3; if (y < -hh || y > h + hh) return;
  const v = f.eveilArc, k = v < 0 || !A.arcencielveil ? 0 : Math.min(1, v / 1.15), b = v >= 0 ? Math.exp(-v * 2) * Math.sin(v * 11) : 0, cy = w * .165; g.save(); g.translate(l / 2, y); g.scale(1 + b * .05, 1 - b * .06);
  if (k > 0) { g.globalCompositeOperation = 'lighter'; const d = g.createRadialGradient(0, cy, w * .1, 0, cy, w * .72); d.addColorStop(0, `rgba(255,240,200,${.34 * k})`); d.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = d; g.fillRect(-w, -w, 2 * w, 2 * w); g.globalCompositeOperation = 'source-over'; }
  if (k < 1) g.drawImage(A.arcenciel, -w / 2, -hh / 2, w, hh);
  if (k > 0) { if (k < 1) { const a = Math.PI - .75, e = k * k * (3 - 2 * k); g.beginPath(); g.moveTo(0, cy); g.arc(0, cy, w, a, a + e * (Math.PI + 1.5)); g.closePath(); g.clip(); } g.drawImage(A.arcencielveil, -w / 2, -hh / 2, w, hh); }
  g.restore();
}
