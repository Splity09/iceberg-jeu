import { LUEURS, ANCRES } from './foire_lueurs.js';
const PI2 = Math.PI * 2, Q = 64, borne = (v, a, b) => Math.max(a, Math.min(b, v)), doux = (k) => k * k * (3 - 2 * k), frac = (v) => v - Math.floor(v);
const COUL = ['255,96,72', '255,196,58', '84,224,214', '255,142,184', '255,226,160', '255,190,96']; let lampes = null;
function lumieres() {
  if (lampes) return lampes; const k = lampes = document.createElement('canvas'), g = k.getContext('2d'); k.width = Q * (COUL.length + 1); k.height = Q * 2;
  COUL.forEach((c, i) => { const x = Q * (i + .5), d = g.createRadialGradient(x, Q / 2, 0, x, Q / 2, Q * .47); d.addColorStop(0, `rgba(${c},1)`); d.addColorStop(.22, `rgba(${c},.52)`); d.addColorStop(.55, `rgba(${c},.14)`); d.addColorStop(1, `rgba(${c},0)`); g.fillStyle = d; g.fillRect(Q * i, 0, Q, Q); g.fillStyle = `rgb(${c})`; g.beginPath(); g.moveTo(x - Q * .46, Q * 1.5); g.quadraticCurveTo(x, Q * 1.36, x + Q * .46, Q * 1.5); g.quadraticCurveTo(x, Q * 1.64, x - Q * .46, Q * 1.5); g.fill(); });
  const x = Q * (COUL.length + .5); g.save(); g.beginPath(); g.rect(x - 5, 0, 10, Q * 2); g.clip(); g.fillStyle = '#ffbf3a'; g.fillRect(x - 5, 0, 10, Q * 2); g.strokeStyle = '#fff3dc'; g.lineWidth = 5; for (let i = -1; i < 9; i++) { g.beginPath(); g.moveTo(x - 9, i * 16 + 12); g.lineTo(x + 9, i * 16); g.stroke(); } g.fillStyle = 'rgba(150,70,20,.30)'; g.fillRect(x + 2, 0, 3, Q * 2); g.restore();
  return k;
}
const lampe = (g, k, x, y, r, a, bas = 0, ry = r) => { if (a <= .01) return; g.globalAlpha = a > 1 ? 1 : a; g.drawImage(lampes, k * Q, bas * Q, Q, Q, x - r, y - ry, 2 * r, 2 * ry); };
const tenir = (f, g, n, x, y, u, k = 0, cases = 1, sx = 1, sy = 1, a = 0) => { const im = f.im[n], A = ANCRES[n]; if (!im) return; const c = im.width / cases, w = A[2] * u, h = w * im.height / c; g.save(); g.translate(x, y); if (a) g.rotate(a); g.scale(sx, sy); g.drawImage(im, c * k, 0, c, im.height, -w * A[0], -h * A[1], w, h); g.restore(); };
const CO = Math.cos(16 * Math.PI / 180), PLAN = [0, [1.14, .036, .55, .521], [1.12, .070, .9, .307]];
const place = (f, l, z, yH, dx, n) => { const [larg, base, p] = PLAN[n], im = f.plans[n], W = l * larg * z ** .5, H = W * im.height / im.width; return [l / 2 - W / 2 + dx * l * p, yH - H * (1 - base), W, H]; };
const point = ([X, Y, W, H], n) => (x, h) => [X + W / 2 + x / 1.7 * W, Y + H / 2 - (h - PLAN[n][3]) * CO / 1.7 * W];
function briller(g, t, l, quoi, [X, Y, W, H]) {
  g.save(); g.globalCompositeOperation = 'lighter'; LUEURS[quoi].forEach(([u, v, r, k], i) => {
    const x = X + u * W, y = Y + v * H, R = r * W; if (x < -R * 5 || x > l + R * 5) return; if (k === 5) return lampe(g, 5, x, y, R * 3.6, .36 + .05 * Math.sin(t * 1.9 + i));
    const s = Math.sin(t * 2.1 - i * 1.05); if (s > .12) lampe(g, k, x, y, R * (3 + 1.8 * s * s), .88 * s * s);      // éteinte, elle est déjà peinte : rien à dessiner
  }); g.restore();
}
const ROUE = [.364, .562, .364 / .80], CABINES = 10;
function roue(f, g, t, l, P, U) {
  const [x, y] = P(ROUE[0], ROUE[1]), u = U * ROUE[2], a = t * PI2 / 40, calme = f.nu ? .55 : 1; if (!f.im.roue) return; g.save(); g.globalCompositeOperation = 'lighter'; lampe(g, 5, x, y, u * 1.35, .30 * calme); g.restore();
  tenir(f, g, 'roue', x, y, u, 0, 1, 1, 1, a);
  g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 36; i++) { const b = a + PI2 * (i + .5) / 36, s = Math.sin(PI2 * i / 9 + t * 2.6); if (s > .12) lampe(g, 4, x + Math.cos(b) * u * .7625, y + Math.sin(b) * u * .7625, u * (.045 + .040 * s), (.10 + .84 * s * s) * calme); }
  for (let i = 0; i < 24; i += 4) { const b = a + PI2 * i / 24, s = .5 + .5 * Math.sin(t * 1.7 + i * PI2 / 8); lampe(g, i % 8 ? 2 : 1, x + Math.cos(b) * u * .569, y + Math.sin(b) * u * .569, u * .075, .50 * s * calme); } g.restore();
  for (let i = 0; i < CABINES; i++) { const b = a + PI2 * (i + .5) / CABINES; tenir(f, g, 'nacelles', x + Math.cos(b) * u * .7625, y + Math.sin(b) * u * .7625, u * .66, i % 4, 4, 1, 1, Math.sin(t * 1.3 + i * 1.9) * .055 + Math.sin(b) * .03); }
  tenir(f, g, 'rouepieds', x, y, u * .99); g.save(); g.globalCompositeOperation = 'lighter'; lampe(g, 1, x, y, u * (.26 + .03 * Math.sin(t * 1.6)), .42 * calme); g.restore();
}
const RAIL = [[-1.02, .40], [-.86, .52], [-.70, .72], [-.585, .800], [-.48, .735], [-.40, .52], [-.325, .285], [-.235, .185], [-.13, .235], [-.045, .290], [.05, .245], [.14, .150], [.24, .080], [.36, -.010], [.50, -.080]], TOUTES = 15, WAGON = .108; let voie = null;
function preparerVoie() {      // la courbe du décor (Catmull-Rom), à pas égaux, puis l'horaire : plus la voie est basse, plus il va vite
  if (voie) return voie; const V = []; for (let i = 0; i < RAIL.length - 1; i++) { const [a, b, c, d] = [-1, 0, 1, 2].map((j) => RAIL[borne(i + j, 0, RAIL.length - 1)]); for (let k = 0; k < 24; k++) { const u = k / 24; V.push([0, 1].map((q) => .5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u ** 3))); } } V.push(RAIL.at(-1));
  const S = [0]; for (let i = 1; i < V.length; i++) S.push(S[i - 1] + Math.hypot(V[i][0] - V[i - 1][0], V[i][1] - V[i - 1][1])); const L = S.at(-1), n = 260, R = [], T = [0]; for (let i = 0, j = 0; i <= n; i++) { const s = L * i / n; while (j < S.length - 2 && S[j + 1] < s) j++; const k = (s - S[j]) / (S[j + 1] - S[j] || 1); R.push([V[j][0] + (V[j + 1][0] - V[j][0]) * k, V[j][1] + (V[j + 1][1] - V[j][1]) * k]); }
  let vit = .20; for (let i = 1; i <= n; i++) { const monte = R[i][0] < -.60, but = monte ? .20 : Math.sqrt(.022 + .95 * Math.max(0, .800 - R[i][1])); vit = monte ? but : Math.max(.15, vit + (but - vit) * .30); T.push(T[i - 1] + L / n / vit); } return voie = { R, T, L, n };
}
function train(f, g, t, P, U, X, Y, W, H) {
  if (!f.im.wagonsfoire) return; const { R, T, L, n } = preparerVoie(), u = (t + 9) % TOUTES; if (u > T[n] + .1) return; let i = 0, j = n; while (i < j) { const m = (i + j) >> 1; T[m] < u ? i = m + 1 : j = m; } const tete = L * (i - (i ? (T[i] - u) / (T[i] - T[i - 1]) : 0)) / n, ou = (s) => { const q = borne(s / L * n, 0, n), a = Math.min(n - 1, q | 0); return [R[a][0] + (R[a + 1][0] - R[a][0]) * (q - a), R[a][1] + (R[a + 1][1] - R[a][1]) * (q - a)]; };
  for (let w = 2; w >= 0; w--) { const s = tete - w * WAGON * .90; if (s < .04) continue; const [x, h] = ou(s), [x0, h0] = ou(s - .03), [x1, h1] = ou(s + .03), [a, b] = P(x, h + .010), ang = -Math.atan2((h1 - h0) * CO, x1 - x0); if (h < -.02) continue; tenir(f, g, 'wagonsfoire', a, b, U * WAGON / ANCRES.wagonsfoire[2] * 1.06, w, 3, 1, 1, ang); }
  const im = f.plans[1], a = .535, b = .905, c = .822, d = .868; g.drawImage(im, im.width * a, im.height * c, im.width * (b - a), im.height * (d - c), X + W * a, Y + H * c, W * (b - a), H * (d - c));      // le quai de la roue repasse devant : le train disparaît dessous
}
const MANEGE = [-.582, .205, .128, .330], CHEVAUX = 5, TOUR = 15;
function manege(f, g, t, P, U, X, Y, W, H) {
  const im = f.im.chevauxfoire, [mx, mw, sol, haut] = MANEGE; if (!im) return; lumieres(); const C = [], pli = (a) => { const c = Math.cos(a); return (c < 0 ? -1 : 1) * Math.max(.16, Math.abs(c) ** .7); }; for (let i = 0; i < CHEVAUX; i++) { const a = t * PI2 / TOUR + i * PI2 / CHEVAUX; C.push([Math.cos(a), a, i]); } C.sort((p, q) => p[0] - q[0]);
  const cheval = ([c, a, i]) => {
    const pr = .80 + .20 * c, [x] = P(mx + Math.sin(a) * mw * .70, 0), bas = P(0, sol - .022 - .040 * c)[1], toit = P(0, .268 - .010 * c)[1], [, y] = P(0, sol + .050 - .036 * c + Math.sin(t * PI2 / 3.6 + i * 2.5) * .016), b = Math.max(1.4, U * .0085 * pr); g.globalAlpha = 1; g.drawImage(lampes, COUL.length * Q + Q / 2 - 5, 0, 10, Q * 2, x - b / 2, toit, b, bas - toit); if (c < 0) g.globalAlpha = .80; tenir(f, g, 'chevauxfoire', x, y, U * .176 / ANCRES.chevauxfoire[2] * pr, i % 3, 3, pli(a), 1, Math.sin(t * PI2 / 3.6 + i * 2.5 + 1.2) * .05 * pli(a)); g.globalAlpha = 1;
  };
  C.filter((q) => q[0] < 0).forEach(cheval); const I = f.plans[2], x0 = .5 + (mx - mw * .235) / 1.7, x1 = .5 + (mx + mw * .235) / 1.7, y0 = .56, y1 = .755; g.drawImage(I, I.width * x0, I.height * y0, I.width * (x1 - x0), I.height * (y1 - y0), X + W * x0, Y + H * y0, W * (x1 - x0), H * (y1 - y0)); C.filter((q) => q[0] >= 0).forEach(cheval);      // le pilier et son miroir cachent ceux du fond
}
function ballon(f, g, t, l, yH, P) {
  if (f.nu || !f.im.ballonsfoire) return; const T = 13, n = Math.floor((t + 8) / T), u = ((t + 8) % T) / 10.5; if (u > 1) return; const [x, y] = P(.60, .30), k = Math.min(1, u * 9), m = u ** 1.25 * (yH * 1.12 + l * .1); g.globalAlpha = Math.min(1, u * 14);
  tenir(f, g, 'ballonsfoire', x - Math.sin(u * 5.2 + n) * l * .035 - u * l * .16, y - m, l * .078 * (.45 + .55 * k), n % 3, 3, 1, 1, Math.sin(t * 1.5 + n) * .10 - .05); g.globalAlpha = 1;
}
const FLEURS = [[24.5, .07, .32, 0], [27, .95, .25, 1], [46, .93, .35, 2], [48.5, .06, .26, 1], [71, .08, .35, 1], [73.5, .95, .27, 0], [99, .92, .35, 0], [101.5, .06, .27, 2], [216, .07, .33, 2], [218.5, .95, .26, 1]], VIE = 7.5;      // en mètres ; aucune autour de la lune (`but`), qui a le ciel pour elle toute seule
function hauteur(f, g, t, l, h, s, milieu, but, vu = 1) {
  if (!f.im.artifices) return; lumieres(); for (const [alt, x0, k, c] of FLEURS) { if (alt > but * .68 && alt < but + 45) continue;
    const y = h * .46 - (alt - milieu) * s * .62; if (y < -l * .35 || y > h + l * .35) continue; const q = frac(t / VIE + alt * .37), o = Math.min(1, q / .10), e = 1 - (1 - o) ** 3, fin = borne((q - .70) / .30, 0, 1), a = (1 - fin * fin) * vu, w = l * k * (.06 + .94 * e) * (1 + .05 * q), x = x0 * l, d = y + l * .04 * fin * fin; if (a <= .01) continue;
    g.save(); g.globalCompositeOperation = 'lighter'; lampe(g, [1, 3, 2][c], x, d, w * .80, .46 * a * e); g.restore(); const im = f.im.artifices, C = im.width / 6, pose = (n, r, b, al) => { g.save(); g.globalAlpha = al; g.translate(x, d); g.rotate(b); g.drawImage(im, C * n, 0, C, im.height, -r / 2, -r / 2, r, r); g.restore(); };
    pose(c * 2, w, alt + q * .16, a); const i = borne((q - .05) / .12, 0, 1); if (i > 0) pose(c * 2 + 1, w * .62 * (1 - (1 - i) ** 3), alt - q * .22, a);
  }
}
function haut(f, g, t, l, yH, yH0) {
  const im = f.im.auvent; if (!im) return; const w = l * 1.02, h = w * im.height / im.width, dy = -h * .40 - (1 - (f.large ?? 1)) * h * .12 - Math.max(0, yH - yH0 - l * .15) * 1.25 - Math.max(0, l * .66 - yH0) * 1.2; if (dy < -h * 1.1) return; g.save(); g.globalAlpha = .26; g.drawImage(f.om.auvent, -l * .08, dy + h * .02, w + l * .14, h * 1.22); g.globalAlpha = 1; g.drawImage(im, l / 2 - w / 2, dy, w, h);
  g.globalCompositeOperation = 'lighter'; lumieres(); for (let i = 0; i < 16; i++) { const s = Math.max(0, Math.sin(t * 2.4 - i * PI2 / 4)); lampe(g, 4, l / 2 - w / 2 + (i + .5) * w / 16, dy + h * .60, w * (.016 + .014 * s), .20 + .62 * s * s); } g.restore();
}
const MIROIRS = [[-.58, 2, 5, 1, 1.5], [-.66, 2, 0, .7, .8], [-.50, 2, 1, .7, .8], [.20, 1, 2, .6, .7], [.375, 1, 1, 1, 1.5], [.52, 1, 3, .6, .7], [.62, 2, 5, .9, 1.3], [.50, 2, 2, .6, .7], [0, 0, 5, .9, 1.7]]; let vue = [1, 0];
function reflet(f, g, t, l, yH, yE, u0, u1) {      // chaque rangée de vagues porte ses propres reflets : la suivante les recouvre
  lumieres(); const H = yE - yH; if (H < 8) return; g.save(); g.globalCompositeOperation = 'lighter';
  MIROIRS.forEach(([X, n, k, a, w], i) => { const x0 = l / 2 + X / 1.7 * l * (n ? PLAN[n][0] : 1) * vue[0] ** .5 + vue[1] * l * (n ? PLAN[n][2] : .25); if (!u0) lampe(g, k, x0, yH + H * .24, l * .07 * w, .30 * a, 0, H * .40); for (let j = 0; j < 6; j++) { const q = (j + (i * .37) % 1) / 6.4, u = .04 + .90 * q; if (u < u0 || u >= u1) continue; const b = .5 + .5 * Math.sin(t * (1.0 + (j % 3) * .35) + i * 2.3 + j * 2.1); lampe(g, k, x0 + Math.sin(t * .7 + j * 1.9 + i) * l * .010 * (.3 + q), yH + H * u, l * (.017 + .040 * q) * w * (.55 + .45 * b), (.40 + .45 * b) * (1 - q) ** .55 * a, 1, H * (.05 + .05 * q)); } }); g.restore();
}
function brume(g, l, yH) {
  g.save(); g.translate(l / 2, yH); g.scale(1, 1.25); const y = -l * .30, d = g.createRadialGradient(0, y, 0, 0, y, l * .56); d.addColorStop(0, 'rgba(255,226,186,.62)'); d.addColorStop(.5, 'rgba(255,226,186,.50)'); d.addColorStop(1, 'rgba(255,226,186,0)');
  g.fillStyle = d; g.fillRect(-l / 2, -l * .9, l, l * .9); g.restore();
}
export const foire = {
  images: ['roue', 'rouepieds', 'nacelles', 'wagonsfoire', 'chevauxfoire', 'ballonsfoire', 'canardeau', 'auvent', 'artifices'], haut, hauteur, etoiles: 12,
  preparer: (plusTard) => { preparerVoie(); for (const fond of [true, false]) plusTard((g) => g.drawImage(lumieres(), 0, 0), fond); },
  relief(f, g, t, l, yH, z, dx) { vue = [z, dx]; lumieres(); const R = place(f, l, z, yH, dx, 1), P = point(R, 1), U = R[2] / 1.7; if (R[1] > f.c.height / f.c.width * l) return; briller(g, t, l, 'loin', R); train(f, g, t, P, U, ...R); roue(f, g, t, l, P, U); },
  devant(f, g, t, l, yH, z, dx) { lumieres(); const R = place(f, l, z, yH, dx, 2), P = point(R, 2); if (R[1] < f.c.height / f.c.width * l) { manege(f, g, t, P, R[2] / 1.7, ...R); briller(g, t, l, 'pres', R); } ballon(f, g, t, l, yH, P); if (f.duo) brume(g, l, yH); },
  rang(f, g, i, t, l, yH, yE, sx, z = 1) {
    if (i < 3) reflet(f, g, t, l, yH, yE, [0, .30, .60][i], [.30, .60, 1][i]); if (i !== 1) return; const crete = yH + (yE - yH) * .64 - .030 * l * z ** .5; for (const [x, k, p, s] of [[.115, .094, 0, 1], [.235, .070, 1.7, 1], [.885, .100, 3.1, -1]]) tenir(f, g, 'canardeau', x * l + Math.sin(t * .30 + p) * l * .016, crete - l * .004 + Math.sin(t * 1.25 + p) * 2.4, l * k / ANCRES.canardeau[2], 0, 1, s, 1, Math.sin(t * 1.0 + p) * .09);
  },
};
