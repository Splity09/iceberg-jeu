import { LUEURS } from './noel_lueurs.js';
const COUL = ['255,90,72', '255,207,62', '89,211,255', '255,134,189', '143,227,110', '255,184,84', '18,24,70', '255,214,130', '255,224,120'], Q = 64, PI2 = Math.PI * 2;
let lampes = null;
function lumieres() {
  if (lampes) return lampes; const k = lampes = document.createElement('canvas'), g = k.getContext('2d'); k.width = Q * (COUL.length + 1); k.height = Q * 2;
  COUL.forEach((c, i) => { const x = Q * (i + .5), d = g.createRadialGradient(x, Q / 2, 0, x, Q / 2, Q * .47); d.addColorStop(0, `rgba(${c},1)`); d.addColorStop(.22, `rgba(${c},.52)`); d.addColorStop(.55, `rgba(${c},.14)`); d.addColorStop(1, `rgba(${c},0)`); g.fillStyle = d; g.fillRect(Q * i, 0, Q, Q);
    g.fillStyle = `rgb(${c})`; g.beginPath(); if (i < 8) { g.moveTo(x - Q * .46, Q * 1.5); g.lineTo(x, Q * 1.38); g.lineTo(x + Q * .46, Q * 1.5); g.lineTo(x, Q * 1.62); } else for (let j = 0; j < 8; j++) { const r = Q * (j % 2 ? .055 : .47), a = j * Math.PI / 4; g.lineTo(x + Math.sin(a) * r, Q * 1.5 - Math.cos(a) * r); } g.fill(); });
  const x = Q * COUL.length, d = g.createLinearGradient(0, Q * .16, 0, Q * .82); d.addColorStop(0, '#ffffff'); d.addColorStop(.5, '#e8eeff'); d.addColorStop(1, '#c3d0f8'); g.fillStyle = d; g.shadowColor = 'rgba(20,28,92,.30)'; g.shadowBlur = 5; g.shadowOffsetY = 3; g.beginPath(); for (const [a, b, r] of [[.50, .50, .30], [.27, .55, .17], [.73, .53, .18], [.40, .29, .17], [.62, .30, .15]]) { g.moveTo(x + Q * (a + r), Q * b); g.arc(x + Q * a, Q * b, Q * r, 0, PI2); } g.fill();
  return k;
}
const lampe = (g, k, x, y, r, a, bas = 0, ry = r) => { if (a <= .01) return; g.globalAlpha = a > 1 ? 1 : a; g.drawImage(lampes, k * Q, bas * Q, Q, Q, x - r, y - ry, 2 * r, 2 * ry); };
const bouffee = (g, x, y, w, a, tour) => { g.globalAlpha = a; g.translate(x, y); g.rotate(tour); g.drawImage(lampes, COUL.length * Q, 0, Q, Q, -w / 2, -w / 2, w, w); g.rotate(-tour); g.translate(-x, -y); };
const FILS = [[-.02, .36, .30, .28, .40, -.42, 11, 0], [1.02, .235, .75, .20, .64, -.42, 8, 1]];
function haut(f, g, t, l, yH, yH0) {
  const dy = -Math.max(0, yH - yH0 - l * .15) * 1.25, im = f.im.ampoules; if (!im || dy < -l * .48) return; lumieres(); const e = Math.min(1, yH0 / (l * 1.2)), w = l * .042 * (.5 + .5 * e), h = w * im.height / (im.width * .1748);
  for (const [x0, y0, cx, cy, x1, y1, n, m] of FILS) {
    const bx = (cx + Math.sin(t * .55 + m * 2) * .012) * l, by = (cy + Math.sin(t * .8 + m) * .008) * l * e + dy, ax = x0 * l, ay = y0 * l * e + dy, ex = x1 * l, ey = y1 * l * e + dy;
    g.save(); g.lineCap = g.lineJoin = 'round'; for (const [d, c, e] of [[5, 'rgba(6,10,48,.28)', 2.6], [0, '#1f5c49', 1.9]]) { g.strokeStyle = c; g.lineWidth = e; g.beginPath(); g.moveTo(ax + d * .5, ay + d); for (let i = 0; i <= n; i++) { const u = i < n ? (i + .55) / n : 1, v = 1 - u; g.lineTo(v * v * ax + 2 * v * u * bx + u * u * ex + d * .5, v * v * ay + 2 * v * u * by + u * u * ey + d); } g.stroke(); }      // d'une ampoule à l'autre : la douille cache le pli
    for (let p = 0; p < 3; p++) for (let i = 0; i < n; i++) {      // les ombres, puis les ampoules, puis les halos : chaque sorte part d'un seul envoi
      const u = (i + .55) / n, v = 1 - u, x = v * v * ax + 2 * v * u * bx + u * u * ex, y = v * v * ay + 2 * v * u * by + u * u * ey, k = (i * 3 + m) % 4, s = Math.sin(t * 1.5 + i * 2.09 + m), b = s > 0 ? s * s * (3 - 2 * s) : 0;
      if (p === 0) lampe(g, 6, x + 4, y + h * .75, w * .8, .5, 0, h * .7);
      else if (p === 1) { g.save(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.translate(x, y - 1); g.rotate(Math.sin(t * 1.25 + i * 1.7 + m * 3) * .13); g.drawImage(im, im.width * k * .2751, 0, im.width * .1748, im.height, -w / 2, 0, w, h); g.restore(); }
      else { g.globalCompositeOperation = 'lighter'; const c = k === 3 ? 4 : k; lampe(g, c, x, y + h * .62, w * 2.5, .24 + .58 * b); if (b > .03) lampe(g, c, x, y + h * .62, w * 1.1, .55 * b); }
    } g.restore();
  }
}
const flotte = { etoilenoel: 1, flocon1: 1, flocon2: 1 };
function astre(f, g, t, l, n, x, L, w, i) {
  if (!flotte[n]) return false; lumieres();
  if (n === 'etoilenoel') {
    const b = .5 + .5 * Math.sin(t * 1.7); g.save(); g.globalCompositeOperation = 'lighter'; lampe(g, 8, 0, L, w * (1.25 + .10 * b), .34 + .16 * b); g.restore(); f.poser(g, 'eclatnoel', 0, L, w * (1.42 + .06 * b), t * .09, 1, 1, .5); f.poser(g, n, 0, L, w, Math.sin(t * .9) * .05, .93 + .07 * Math.cos(t * .8), 1, 1); return true;
  }
  const q = .5 - .5 * Math.cos(t * (.13 + (i % 3) * .035) + i * 2.4), y = L + q * l * .16, c = Math.cos(t * (.55 + (i % 2) * .2) + i * 1.9), k = Math.abs(c) < .24 ? .24 * (Math.sign(c) || 1) : c;
  g.strokeStyle = 'rgba(255,250,235,.5)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, L - w * .12); g.lineTo(0, y - w * .5); g.stroke(); f.poser(g, n, 0, y, w, 0, k, 1, .8); return true;
}
function relief(f, g, t, l, quoi, X, Y, W, H) {
  const L = LUEURS[quoi]; if (!L) return; lumieres(); g.save(); let c = 0;
  for (const [u, v, , k] of L) if (k === 6 && ++c) { const x = X + u * W, y = Y + v * H, s = c % 2 ? 1 : -1; for (let j = 5; j >= 0; j--) { const q = ((t * .06 + c * .37) % (1 / 6)) + j / 6, w = l * (.021 + .044 * q); bouffee(g, x + s * l * (.050 * q * q + .007 * Math.sin(q * 6 + c)), y - q * l * .105 - w * .3, w, Math.min(1, q * 9) * Math.min(1, (1 - q) * 1.25) * .90, Math.sin(j * 2 + q * 2) * .5); } }
  g.globalCompositeOperation = 'lighter'; L.forEach(([u, v, r, k], i) => {
    if (k === 6) return; const x = X + u * W, y = Y + v * H, R = r * W; if (x < -R * 6 || x > l + R * 6) return;
    if (k < 5) { const s = Math.sin(t * 1.35 + k * 1.2566 + (i % 4) * .5), b = s > 0 ? s * s * (3 - 2 * s) : 0; if (b > .03) lampe(g, k, x, y, R * (3.2 + 2.2 * b), .94 * b); }
    else if (k === 5) lampe(g, 5, x, y, R * 3.4, .30 + .07 * Math.sin(t * 2.3 + i * 5) * Math.sin(t * 5.1 + i * 2));
    else if (k === 7) lampe(g, 7, x, y, R * 5.5, .62 + .06 * Math.sin(t * 6 + i));
    else { const b = .5 + .5 * Math.sin(t * 1.9 + i * 2.6); lampe(g, 8, x, y, R * 3, .34 + .26 * b); lampe(g, 8, x, y, R * (1.8 + 1.1 * b), .25 + .55 * b, 1); }
  }); g.restore();
}
const PASSAGE = 17, DUREE = 8.5, WAGONS = [['locomotive', 0, .118], ['wagon1', .108, .098], ['wagon2', .206, .098], ['wagon1', .304, .098]];
function train(f, g, t, X, Y, W, H) {
  if (!f.im.locomotive || !f.im.wagon1) return; const n = Math.floor((t + 12) / PASSAGE), u = ((t + 12) % PASSAGE) / DUREE; if (u > 1) return; lumieres(); const s = n % 2 ? -1 : 1, tete = -.40 + 1.16 * u;      // en largeurs de carton, le milieu en 0
  const sol = (x) => { const a = Math.max(0, Math.min(1, (Math.abs(x) - .03) / .24)); return Y + H * (.806 - .056 * a * a * (3 - 2 * a)); };
  for (let j = 0; j < 7; j++) { const q = (t * .55 + j / 7) % 1, v = (tete - q * .20 + .024) * s, x = X + W * (.5 + v), w = W * (.014 + .030 * q); if (Math.abs(v) > .30) continue; bouffee(g, x, sol(v) - W * (.066 + .050 * q + .008 * Math.sin(q * 7 + t)) - w * .3, w, Math.min(1, q * 8) * (1 - q) * .95, -q * 2 * s); }
  g.globalAlpha = 1; for (let i = WAGONS.length - 1; i >= 0; i--) {
    const [nom, d, k] = WAGONS[i], im = f.im[nom], v = (tete - d) * s; if (!im || Math.abs(v) > .32) continue; const w = W * k, h = w * im.height / im.width, x = X + W * (.5 + v), y = sol(v), e = .02, pente = Math.atan2(sol(v + e) - sol(v - e), 2 * e * W);
    g.save(); g.translate(x, y - Math.abs(Math.sin(t * 9 + i * 1.3)) * W * .0012); g.rotate(pente); g.scale(s, 1); g.drawImage(im, -w / 2, -h * .94, w, h); g.globalCompositeOperation = 'lighter'; if (!i) { lampe(g, 7, w * .42, -h * .47, w * .42, .75); lampe(g, 7, w * .80, -h * .34, w * .60, .40, 0, w * .20); lampe(g, 5, -w * .24, -h * .60, w * .30, .40); } else if (nom === 'wagon1') lampe(g, 5, 0, -h * .56, w * .55, .38, 0, h * .42); g.restore();
  }
}
const MIROIRS = [[-.40, 2, 5, 1, 1.15], [.41, 2, 7, 1, 1.25], [-.505, 2, 7, .62, .55], [-.24, 1, 5, .62, .9], [.29, 1, 5, .58, .85], [-.08, 1, 5, .5, .6], [.115, 1, 7, .5, .6], [.330, 0, 7, .9, 1.9]], SAPINS = [[-.685, 0], [.555, 4], [.715, 0]];
let vue = [1, 0];
function eau(f, g, t, l, yH, yE) {
  lumieres(); const H = yE - yH, ici = (X, n) => l / 2 + X / 1.7 * l * (n === 1 ? 1.14 : n ? 1.12 : 1) * vue[0] ** .5 + vue[1] * l * [.25, .55, .9][n]; g.save();
  for (const [X, n, , a, w] of MIROIRS) lampe(g, 5, ici(X, n), yH + H * .22, l * .062 * w, .50 * a, 0, H * .52);
  MIROIRS.forEach(([X, n, k, a, w], i) => { const x0 = ici(X, n), N = n === 1 ? 6 : 10; for (let j = 0; j < N; j++) { const q = (j + (i * .37) % 1) / 10.5, b = .5 + .5 * Math.sin(t * (1.0 + (j % 3) * .35) + i * 2.3 + j * 2.1); lampe(g, (j + i) % 3 ? k : 12 - k, x0 + Math.sin(t * .7 + j * 1.9 + i) * l * .010 * (.3 + q), yH + H * (.040 + .84 * q), l * (.016 + .036 * q) * w * (.55 + .45 * b), (.58 + .42 * b) * (1 - q) ** .55 * a, 1, H * (.085 + .06 * q)); } });
  SAPINS.forEach(([X, k], i) => { for (let j = 0; j < 2; j++) lampe(g, k, ici(X, 2) + Math.sin(t * .8 + j * 2 + i) * l * .006, yH + H * (.07 + .13 * j + .03 * i), l * (.018 + .008 * j), .42 - .12 * j, 1, H * .08); }); g.restore();
}
const place = (f, l, z, yH, dx, n) => { const [larg, base, p] = n === 1 ? [1.14, .036, .55] : [1.12, .070, .9], im = f.plans[n], W = l * larg * z ** .5, H = W * im.height / im.width; return [l / 2 - W / 2 + dx * l * p, yH - H * (1 - base), W, H]; };      // la même place que dans `dessiner`
let cristal = null;
function etoileDeNeige() {
  if (cristal) return cristal; const k = cristal = document.createElement('canvas'), g = k.getContext('2d'); k.width = k.height = 64; g.translate(32, 32); g.strokeStyle = '#ffffff'; g.lineCap = 'round'; g.shadowColor = 'rgba(16,24,80,.45)'; g.shadowBlur = 4; g.shadowOffsetY = 2;
  g.lineWidth = 5; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, c = Math.cos(a), s = Math.sin(a), pt = (x, y) => [x * c - y * s, x * s + y * c]; g.moveTo(0, 0); g.lineTo(...pt(0, -25)); for (const q of [-8, 8]) { g.moveTo(...pt(0, -13)); g.lineTo(...pt(q, -21)); } } g.stroke(); return k;
}
export function neiger(g, p, t, l, yE) {
  const z = .35 + p.z * .65, pres = p.z > .70, y = ((p.y + t * (pres ? .030 : .022) * (.5 + z)) % 1) * yE, x = ((p.x + Math.sin(t * .5 + p.p) * .035 + t * .006) % 1) * l, a = Math.max(0, Math.min(1, (yE - y) / 60));
  if (!pres) { g.globalAlpha = .70 * z * a; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, .9 + 2 * z * z, 0, 7); g.fill(); return; }
  const w = l * (.010 + .014 * (p.z - .70) / .30), im = etoileDeNeige(); g.save(); g.translate(x, y); g.rotate(t * (.35 + p.y * .5) * (p.p > 4.5 ? 1 : -1) + p.p); g.scale(1, .55 + .45 * Math.abs(Math.cos(t * .8 + p.p))); g.globalAlpha = .92 * a; g.drawImage(im, -w, -w, 2 * w, 2 * w); g.restore();
}
export const noel = {
  images: ['ampoules', 'locomotive', 'wagon1', 'wagon2', 'eclatnoel', 'colisnoel'], sans: ['montgolfiere'], etoiles: 15, haut, astre, eau,      // un colis en parachute remplace la montgolfière
 
  preparer: (plusTard) => { for (const fond of [true, false]) plusTard((g) => { g.drawImage(lumieres(), 0, 0); g.drawImage(etoileDeNeige(), 0, 0); }, fond); },
  relief: (f, g, t, l, yH, z, dx) => { vue = [z, dx]; relief(f, g, t, l, 'loin', ...place(f, l, z, yH, dx, 1)); g.save(); train(f, g, t, ...place(f, l, z, yH, dx, 2)); g.restore(); }, devant: (f, g, t, l, yH, z, dx) => relief(f, g, t, l, 'pres', ...place(f, l, z, yH, dx, 2)),
};
