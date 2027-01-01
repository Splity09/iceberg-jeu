const PI2 = Math.PI * 2, borne = (v, a, b) => Math.max(a, Math.min(b, v)), doux = (k) => { k = borne(k, 0, 1); return k * k * (3 - 2 * k); }, frac = (v) => v - Math.floor(v), suite = (i, k) => frac(i * k + .137);
const CO = Math.cos(16 * Math.PI / 180), toile = (w, h) => { const k = document.createElement('canvas'); k.width = w; k.height = h; return k; };
const repere = (f, l, yH, z, dx, n) => { const [larg, base, p, cz] = n === 1 ? [1.14, .036, .55, .521] : [1.12, .070, .9, .307], im = f.plans[n], W = l * larg * z ** .5, H = W * im.height / im.width; return (x, h) => [l / 2 + dx * l * p + x / 1.7 * W, yH - H * (.5 - base) - (h - cz) * CO / 1.7 * W, W]; };

const Q = 64; let lueurs = null;
function lumieres() {
  if (lueurs) return lueurs; const k = lueurs = toile(Q * 4, Q), g = k.getContext('2d');
  ['255,190,96', '255,112,66'].forEach((c, i) => { const x = Q * (i + .5), d = g.createRadialGradient(x, Q / 2, 0, x, Q / 2, Q / 2 - 1); d.addColorStop(0, `rgba(${c},1)`); d.addColorStop(.25, `rgba(${c},.50)`); d.addColorStop(.58, `rgba(${c},.14)`); d.addColorStop(1, `rgba(${c},0)`); g.fillStyle = d; g.fillRect(Q * i, 0, Q, Q); });
  ['255,184,72', '255,112,62'].forEach((c, i) => { const x = Q * (i + 2.5); g.fillStyle = `rgb(${c})`; g.beginPath(); g.moveTo(x - Q * .46, Q * .5); g.quadraticCurveTo(x, Q * .36, x + Q * .46, Q * .5); g.quadraticCurveTo(x, Q * .64, x - Q * .46, Q * .5); g.fill(); }); return k;
}
const lampe = (g, k, x, y, r, a, ry = r) => { if (a <= .01 || r < .5) return; g.globalAlpha = Math.min(1, a); g.drawImage(lueurs, k * Q, 0, Q, Q, x - r, y - ry, 2 * r, 2 * ry); };

const LA = 200, HA = 260, CORPS = 176; let feux = null, feuxDe = null;      // une case ; la hauteur de la lanterne dedans
function planche(im) {
  if (feux && feuxDe === im) return feux; feuxDe = im; const k = feux = toile(LA * 3, HA * 3), g = k.getContext('2d'), cw = im.width / 3, ch = im.height, h = CORPS / .894, w = h * cw / ch; g.imageSmoothingQuality = 'high'; lumieres();
  for (let i = 0; i < 3; i++) { const x = LA * (i + .5), y = HA * .5; g.globalAlpha = .62; g.drawImage(lueurs, (i === 1 ? 0 : 1) * Q, 0, Q, Q, x - LA * .5, y - HA * .46, LA, HA * .92 + 10); g.globalAlpha = 1; g.drawImage(im, cw * i, 0, cw, ch, x - w / 2, y - h / 2, w, h); }
  for (const [r, d] of [[1, 5], [2, 11]]) { const a = Math.round(LA * 3 / d), b = Math.round(HA / d), p = toile(a, b), q = p.getContext('2d'); q.imageSmoothingQuality = 'high'; const m = toile(a * 2, b * 2), n = m.getContext('2d'); n.imageSmoothingQuality = 'high'; n.drawImage(k, 0, 0, k.width, HA, 0, 0, a * 2, b * 2); q.drawImage(m, 0, 0, a, b); g.drawImage(p, 0, HA * r, LA * 3, HA); }
  return k;
}
const VOL = Array.from({ length: 58 }, (_, i) => {
  const r = i % 7 === 0 ? 0 : i % 7 < 3 ? 1 : 2, u = suite(i, .6180), c = suite(i, .3820), x = r === 2 ? .02 + .96 * u : r === 1 ? (u < .5 ? .01 + .46 * u : 1 - .46 * (1 - u) - .01) : (u < .5 ? .015 + .20 * u : .985 - .20 * (1 - u));
  return { r, x, y: suite(i, .7548), h: r === 0 ? .135 + .055 * c : r === 1 ? .066 + .034 * c : .026 + .020 * c, v: r === 0 ? .034 + .008 * c : r === 1 ? .022 + .006 * c : .011 + .005 * c, par: [.86, .62, .40][r], p: i * 2.39996, k: i * 5 % 3 };
}).sort((a, b) => b.r - a.r);
function envol(f, g, t, l, h, alt, dense, vu = 1, lune = null) {
  const im = f.im.lampions; if (!im || vu <= .02) return; const P = planche(im); g.save();
  VOL.forEach((o, i) => {
    const a0 = borne(dense * VOL.length - (i * 37 % VOL.length), 0, 1); if (a0 <= .01) return; const m = o.h * l * 1.2, H = h + 2 * m, y = h + m - ((((o.y * H + t * o.v * l - alt * o.par) % H) + H) % H); if (y < -m || y > h + m) return;
    const b = Math.sin(t * (.55 + .05 * (i % 5)) + o.p), x = (o.x + (.012 + .010 * (2 - o.r)) * b + .008 * Math.sin(t * .23 + o.p * 3)) * l, hh = o.h * l * a0, w = hh * LA / CORPS, H2 = hh * HA / CORPS, milieu = 1 - borne((Math.abs(o.x - .5) - .20) / .12, 0, 1); let a = vu * (1 - (o.r === 2 ? .12 : .45) * milieu) * (lune ? doux((Math.hypot(x - lune[0], y - lune[1]) - lune[2] - hh * .5) / (l * .09)) : 1);
    a *= doux((y + m) / (h * .10)); if (a <= .02) return; const feu = .5 + .5 * Math.sin(t * (1.6 + .13 * (i % 6)) + o.p * 5) * (.7 + .3 * Math.sin(t * 4.3 + o.p));
    if (o.r < 2) { const tour = Math.cos(t * (.55 + .05 * (i % 5)) + o.p) * -.085; g.translate(x, y); g.rotate(tour); g.globalAlpha = a; g.drawImage(P, LA * o.k, HA * o.r, LA, HA, -w / 2, -H2 / 2, w, H2); g.globalCompositeOperation = 'lighter'; lampe(g, 0, 0, hh * .26, hh * (.46 + .16 * feu), a * (.16 + .44 * feu)); g.globalCompositeOperation = 'source-over'; g.rotate(-tour); g.translate(-x, -y); }
    else { const q = 1 - .22 * milieu; g.globalAlpha = a * (.80 + .20 * feu); g.drawImage(P, LA * o.k, HA * 2, LA, HA, x - w * q / 2, y - H2 * q / 2, w * q, H2 * q); }
  }); g.restore();
}

const ANNEAUX = 26, RONDE = 46, PASSE = 23;
function dragon(f, g, t, l, yH) {
  const { dragontete: T, dragonanneau: A, dragonqueue: B, dragonpatte: J } = f.im; if (!T || !A || !B || yH < l * .7) return; const c = (t + 41) / RONDE, n = Math.floor(c), u = (c - n) * RONDE / PASSE; if (u >= 1) return;
  const s = n % 2 ? -1 : 1, pas = l * .0335, L = (ANNEAUX + 3) * pas, w = l * .088, X = l * 1.18 - u * (l * 1.36 + L), y0 = yH - l * .115, chemin = (d) => { const x = X + d, q = x / l; return [x, y0 + l * .030 * Math.sin(q * 6.2 + t * .55) + l * .014 * Math.sin(q * 13 - t * 1.1)]; };
  g.save(); if (s < 0) { g.translate(l, 0); g.scale(-1, 1); }
  const poser = (im, d, larg, tourne = 1, ox = .5, oy = .5, plus = 0) => { const [x, y] = chemin(d); if (x < -l * .25 || x > l * 1.25) return; const [x2, y2] = chemin(d + pas * .6), [x1, y1] = chemin(d - pas * .6), a = Math.atan2(y2 - y1, x2 - x1), hh = larg * im.height / im.width; g.save(); g.translate(x, y); g.rotate(a * tourne + plus); g.drawImage(im, -larg * ox, -hh * oy, larg, hh); g.restore(); };
  g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const [x, y] = chemin((i * 4 + 1) * pas); lampe(g, 1, x, y, l * .13, .20); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  const taille = (i) => w * (i < 3 ? .86 + .05 * i : i > 12 ? 1 - .60 * ((i - 12) / (ANNEAUX - 12)) ** 1.25 : 1); poser(B, (ANNEAUX + .7) * pas, w * 1.35, 1, .16, .5);
  for (let i = ANNEAUX - 1; i >= 0; i--) { const e = taille(i); if (J && (i === 7 || i === 17)) poser(J, i * pas, e * .80, .6, .5, .02, Math.sin(t * 2.2 + i) * .22 + .25); poser(A, i * pas, e); if (J && (i === 6 || i === 16)) poser(J, i * pas, e * .84, .6, .5, .02, Math.sin(t * 2.2 + i + 2.4) * .22 + .15); }
  poser(T, -pas * 1.7, l * .235, .8, .5, .54, Math.sin(t * 1.3) * .05); g.restore();
}

const ACCROCHES = [[-.705, .585, .098, 0], [.700, .545, .082, 2.1]];
function pendues(f, g, t, l, P) {
  const im = f.im.lanterneronde; if (!im) return; for (const [x, h, r, p] of ACCROCHES) { const [X, Y, W] = P(x, h), w = r / .74 * W, hh = w * im.height / im.width, a = Math.sin(t * .85 + p) * .050 + Math.sin(t * .31 + p * 2) * .025, b = .5 + .5 * Math.sin(t * 1.7 + p) * (.7 + .3 * Math.sin(t * 4.6 + p)), cy = hh * .333; if (X < -w || X > l + w) continue;
    g.save(); g.translate(X, Y); g.rotate(a); g.globalCompositeOperation = 'lighter'; lampe(g, 1, 0, cy, w * 1.15, .42 + .16 * b); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.drawImage(im, -w / 2, 0, w, hh); g.globalCompositeOperation = 'lighter'; lampe(g, 0, 0, cy, w * (.40 + .06 * b), .12 + .30 * b); g.restore(); }
}

const MIROIRS = [[-.470, 2, 1, 1.6], [-.58, 3, .7, .8], [.470, 2, .95, 1.4], [.60, 3, .6, .7], [-.72, 3, .8, .9], [.12, 2, .55, .8], [-.18, 3, .45, .7]]; let vue = [1, 0];
function reflet(g, t, l, yH, yE, u0, u1, peu = false) {
  lumieres(); const H = yE - yH; if (H < 8) return; g.save(); g.globalCompositeOperation = 'lighter';
  MIROIRS.forEach(([X, k, a, w], i) => { if (peu && a < .6) return; const x0 = l / 2 + X / 1.7 * l * 1.14 * vue[0] ** .5 + vue[1] * l * .55; g.globalCompositeOperation = 'lighter'; if (!u0) lampe(g, k - 2, x0, yH + H * .20, l * .075 * w, .20 * a, H * .36); for (let j = 0; j < 7; j++) { const q = (j + (i * .37) % 1) / 7.3, u = .03 + .90 * q; if (u < u0 || u >= u1) continue; const b = .5 + .5 * Math.sin(t * (.9 + (j % 3) * .35) + i * 2.3 + j * 2.1); g.globalCompositeOperation = 'source-over'; lampe(g, k, x0 + Math.sin(t * .6 + j * 1.9 + i) * l * .012 * (.3 + q), yH + H * u, l * (.020 + .044 * q) * w * (.55 + .45 * b), (.46 + .54 * b) * (1 - .8 * q) ** .5 * a, H * (.050 + .045 * q)); } }); g.restore();
}
const LOTUS = [[.10, .30, .105, 1, .0052], [.62, .26, .085, 1, .0052], [.34, .56, .150, 2, .0080], [.93, .60, .165, 2, .0080], [1.22, .50, .120, 2, .0080]];
function lotus(f, g, t, l, yH, yE, rang) {
  const im = f.im.lotuslampe, H = yE - yH; if (!im || H < 14) return; LOTUS.forEach(([x0, u, k, r, v], i) => {
    if (r !== rang) return; const w = k * l, hh = w * im.height / im.width, x = (frac((x0 + t * v) / 1.4) * 1.4 - .2) * l, y = yH + H * u + Math.sin(t * 1.05 + i * 1.9) * 2.4, a = Math.sin(t * .8 + i * 2.3) * .045, b = .5 + .5 * Math.sin(t * 2.0 + i * 1.7) * (.7 + .3 * Math.sin(t * 5.1 + i)); if (x < -w || x > l + w) return;
    g.save(); g.translate(x, y); g.save(); g.globalAlpha = .30; g.translate(Math.sin(t * 1.4 + i) * w * .02, hh * .24); g.scale(1, -.55); g.drawImage(im, -w / 2, -hh * .74, w, hh); g.restore(); g.globalCompositeOperation = 'lighter'; lampe(g, 0, 0, hh * .16, w * .80, .34 + .20 * b, w * .20); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.rotate(a); g.drawImage(im, -w / 2, -hh * .72, w, hh); g.globalCompositeOperation = 'lighter'; lampe(g, 0, 0, -hh * .24, w * (.26 + .10 * b), .30 + .45 * b); g.restore(); });
}

function dorer(im) { if (!im) return im; const k = toile(im.width, im.height), g = k.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#ffcf62'; g.fillRect(0, 0, k.width, k.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0); return k; }
function disque(l, h, s, milieu, but) { if (!(but > 0)) return null; const des = but * .62, k = borne((milieu - des) / (but - des), 0, 1), e = k * k * (3 - 2 * k); if (milieu < des - 6) return null; const w = l * (.12 + .98 * e); return [l * (.5 - .30 * (1 - e)), milieu < but ? h * .10 + h * .20 * e : h * .30 + (milieu - but) * s * .8, w * .47]; }
const hauteurDe = (f, l) => f.c.height / f.c.width * l;
export const lanternes = {
  images: ['lampions', 'lanterneronde', 'lotuslampe', 'dragontete', 'dragonanneau', 'dragonqueue', 'dragonpatte', 'voluteciel1', 'voluteciel2'], etoiles: 10, vif: true,      // `vif` : le fleuve scintille aussi pendant la partie
 
  nappe: (j) => 'voluteciel' + (1 + j % 2),
  preparer(plusTard, f) { for (const n of ['pleinelune', 'luneveil']) f.im[n] = dorer(f.im[n]); if (f.im.lampions) planche(f.im.lampions); for (const fond of [true, false]) plusTard((g) => { g.drawImage(lumieres(), 0, 0); if (feux) g.drawImage(feux, 0, 0); }, fond); },
  haut(f, g, t, l, yH, yH0, milieu = 0, s = 1) { envol(f, g, t, l, hauteurDe(f, l), milieu * s, .62); },
  hauteur(f, g, t, l, h, s, milieu, but, vu = 1) { envol(f, g, t, l, h, milieu * s, .40 + .60 * doux((milieu - 12) / 70), borne(vu, 0, 1), disque(l, h, s, milieu, but)); },
  relief(f, g, t, l, yH, z, dx) { vue = [z, dx]; },
  devant(f, g, t, l, yH, z, dx) { if (yH < hauteurDe(f, l) + l * .7) { lumieres(); if (!f.nu) dragon(f, g, t, l, yH); pendues(f, g, t, l, repere(f, l, yH, z, dx, 2)); } },
  rang(f, g, i, t, l, yH, yE) { reflet(g, t, l, yH, yE, [0, .22, .48, .80][i], [.22, .48, .80, 1][i], f.nu); if (!f.nu || i === 1) lotus(f, g, t, l, yH, yE, i); },
  reflets() {},
};
