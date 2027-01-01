const PI2 = Math.PI * 2, borne = (v, a, b) => Math.max(a, Math.min(b, v)), doux = (k) => { k = borne(k, 0, 1); return k * k * (3 - 2 * k); }, frac = (v) => v - Math.floor(v);
const CO = Math.cos(16 * Math.PI / 180), SI = Math.sin(16 * Math.PI / 180);
const repere = (f, l, yH, z, dx, n) => { const [larg, base, p, cz] = n === 1 ? [1.14, .036, .55, .521] : [1.12, .070, .9, .307], im = f.plans[n], W = l * larg * z ** .5, H = W * im.height / im.width; return (x, h, y = 0) => [l / 2 + dx * l * p + x / 1.7 * W, yH - H * (.5 - base) - ((h - cz) * CO + y * SI) / 1.7 * W, W / 1.7]; };
const surMur = (f, [X, Y, W, H]) => { const e = f.plans[0].height / f.plans[0].width; return (x, h, y = 0) => [X + W * (.5 + x / 1.7), Y + H * (.5 - ((h - 1.515) * CO + y * SI) / 1.7 / e), W / 1.7]; };

const Q = 128; let lampes = null;
function lumieres() {
  if (lampes) return lampes; const k = lampes = document.createElement('canvas'), g = k.getContext('2d'); k.width = Q * 4; k.height = Q; const c = Q / 2;
  g.lineJoin = 'round'; for (let i = 0; i < 9; i++) { const r = Q * (.40 - i * .017); g.beginPath(); for (let j = 0; j < 10; j++) { const a = j * Math.PI / 5 - Math.PI / 2, q = j % 2 ? r * .52 : r; g[j ? 'lineTo' : 'moveTo'](c + Math.cos(a) * q, c + Math.sin(a) * q); } g.closePath(); g.lineWidth = Q * .085; g.strokeStyle = g.fillStyle = `rgba(255,196,112,${.075 + i * .012})`; g.stroke(); g.fill(); }
  for (const [i, u] of [[1, '255,190,104'], [2, '150,255,186'], [3, '150,186,255']]) { const x = Q * (i + .5), d = g.createRadialGradient(x, c, 0, x, c, c * .98); d.addColorStop(0, `rgba(${u},1)`); d.addColorStop(.30, `rgba(${u},.48)`); d.addColorStop(.62, `rgba(${u},.13)`); d.addColorStop(1, `rgba(${u},0)`); g.fillStyle = d; g.fillRect(Q * i, 0, Q, Q); }
  return k;
}
const lampe = (g, k, x, y, r, a, ry = r) => { if (a <= .01) return; g.globalAlpha = Math.min(1, a); g.drawImage(lampes, k * Q, 0, Q, Q, x - r, y - ry, 2 * r, 2 * ry); };
const defaire = (g, a, b, c, d, e, f) => { const q = 1 / (a * d - b * c); g.transform(d * q, -b * q, -c * q, a * q, (c * f - d * e) * q, (b * e - a * f) * q); };
const souffle = (t) => .5 + .5 * Math.sin(t * PI2 / 5.6);      // la respiration de la veilleuse : elle règle aussi les étoiles

const VEILLEUSE = [-.600, .360, .050], ANNEAUX = [[.36, 3, 0], [.66, 4, .9], [.98, 4, .35], [1.32, 4, 1.3]], ARC = 2.5;
function etoiles(f, g, t, l, h, x, y, V) {      // V : la vitre [centre, haut, demi-largeur, demi-hauteur] ; une étoile s'éteint en y arrivant, une vitre ne renvoie rien
  const calme = f.nu ? .74 : 1, s = souffle(t); g.save(); g.globalCompositeOperation = 'lighter';
  for (const [R, n, p] of ANNEAUX) for (let i = 0; i < n; i++) {
    const u = frac((i + t * .0135 * (1.25 - R * .25) * n / 4) / n + p), a = 1.95 - u * ARC, r = R * l * (1 + .06 * Math.sin(i * 2.4 + p * 5)), px = x + Math.cos(a) * r, py = y - Math.sin(a) * r * 1.06, w = l * (.050 + .066 * R) * (1 + .18 * Math.sin(i * 3.1 + p * 7)); if (px < -w * 1.5 || px > l + w * 1.5 || py < -w * 1.5 || py > h) continue;
    const q = doux(u * 7) * doux((1 - u) * 7) * (.52 + .18 * s) * calme * (1.10 - R * .14) * doux((Math.max(Math.abs(px - V[0]) / V[2], Math.abs(py - V[1]) / V[3]) - .92) / .42); if (q < .01) continue; const ro = a * .8 + i * 1.3 + t * .05, c = Math.cos(ro), si = Math.sin(ro); g.transform(c, si, -si, c, px, py); g.globalAlpha = q; g.drawImage(lampes, 0, 0, Q, Q, -w * 1.25, -w * 1.25, w * 2.5, w * 2.5); defaire(g, c, si, -si, c, px, py);
  }
  g.restore();
}

const TRINGLE = 1.440, FENETRE = [.44, .27, .44, 1.06];
function rideau(f, g, t, x, y, u, sens, p) {      // tranche par tranche : il tient à la tringle, l'embrasse le serre, le bas flotte
  const im = f.im.rideauchambre; if (!im) return; const w = .36 * u, h = w * im.height / im.width, n = 7, e = h / n, bouge = (v) => (Math.sin(t * .85 + p - v * 2.6) * .026 + Math.sin(t * 1.55 + p * 2 - v * 4) * .008) * (v < .62 ? Math.sin(v / .62 * Math.PI) * .75 : (v - .62) / .38 * 1.35) * u; g.save(); g.translate(x, y); g.scale(sens, 1);
  for (let i = 0, a = bouge(0); i < n; i++) { const b = bouge((i + 1) / n), k = (b - a) / e; g.transform(1, 0, k, 1, a, i * e); g.drawImage(im, 0, i / n * im.height, im.width, im.height / n + (i < n - 1 ? 1 : 0), 0, 0, w, e + (i < n - 1 ? .8 : 0)); defaire(g, 1, 0, k, 1, a, i * e); a = b; } g.restore();
}
function filante(g, t, P) {
  const T = 9, n = Math.floor((t + 5) / T), q = ((t + 5) % T) / 1.15; if (q > 1) return; const [A, B] = [[[.405, 1.235], [.190, .770]], [[.690, 1.150], [.470, .800]], [[.200, 1.150], [.415, .770]]][n % 3], o = n % 3 === 1 ? [.452, .706] : [.174, .428], k = doux(q * 1.05), a = Math.sin(Math.min(1, q) * Math.PI) ** .6;
  g.save(); g.beginPath(); for (const [z0, z1] of [[.748, 1.032], [1.058, 1.300]]) { const [x0, y1] = P(o[0], z0, .67), [x1, y0] = P(o[1], z1, .67); g.rect(x0, y0, x1 - x0, y1 - y0); } g.clip(); const [ax, ay, u] = P(...A, .67), [bx, by] = P(...B, .67), x = ax + (bx - ax) * k, y = ay + (by - ay) * k, L = Math.hypot(bx - ax, by - ay), cx = (ax - bx) / L, cy = (ay - by) / L, m = L * .55 * Math.min(1, q * 3);
  g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (let i = 0; i < 7; i++) { const v = i / 7; g.globalAlpha = a * (1 - v) ** 1.6 * .9; g.strokeStyle = '#fff3d0'; g.lineWidth = u * .011 * (1 - v * .8); g.beginPath(); g.moveTo(x + cx * m * v, y + cy * m * v); g.lineTo(x + cx * m * (v + 1 / 7), y + cy * m * (v + 1 / 7)); g.stroke(); } lampe(g, 1, x, y, u * .055, a); g.restore();
}

const MOBILE = [-.445, 1.755, .185], PIECES = [['mobetoile', .200, .130], ['mobnuage', .300, .170], ['mobbleue', .235, .120], ['mobnuage', .175, .150]];
function mobile(f, g, t, l, P) {
  if (!f.im.mobanneau || !f.im.moblune) return; const [X, Y, u] = P(...MOBILE, .42), R = MOBILE[2] * u, a0 = t * .24, bal = Math.sin(t * .5) * .012; if (Y > f.c.height / f.c.width * l + u * .2 || Y < -u * .8) return; g.save(); g.translate(X, Y - u * .42); g.rotate(bal); g.translate(0, u * .42);
  const L = PIECES.map(([n, len, w], i) => { const a = a0 + i * PI2 / 4, p = Math.sin(a), q = w * u * (.92 + .10 * p), y0 = p * R * .24; return { n, i, p, w: q, x: Math.cos(a) * R, y0, y: y0 + len * u }; }), m = .205 * u, my = u * .385;
  g.strokeStyle = 'rgba(255,232,190,.75)'; g.lineWidth = Math.max(1, u * .0045); g.beginPath(); g.moveTo(0, -u * .42); g.lineTo(0, my - m * .30); for (const q of L) { g.moveTo(0, -u * .16); g.lineTo(q.x, q.y0); g.lineTo(q.x, q.y - q.w * .30); } g.stroke();
  const piece = (im, x, y, w, a, k) => { if (!im) return; const c = Math.cos(a), si = Math.sin(a); g.transform(c * k, si * k, -si, c, x, y); g.drawImage(im, -w / 2, -w / 2 * im.height / im.width, w, w * im.height / im.width); defaire(g, c * k, si * k, -si, c, x, y); }, pend = (q) => piece(f.im[q.n], q.x, q.y, q.w, Math.sin(t * .9 + q.i * 1.7) * .05, .86 + .14 * Math.cos(t * .55 + q.i * 2));
  for (const q of L) if (q.p < 0) pend(q); piece(f.im.moblune, 0, my, m, Math.sin(t * .6) * .07, .90 + .10 * Math.cos(t * .4));
  const C = f.im.mobanneau, cw = R * 2 * 1.7 / 1.60, ch = cw * C.height / C.width; g.drawImage(C, -cw / 2, -ch / 2, cw, ch); for (const q of L) if (q.p >= 0) pend(q); g.restore();
}

const VOIE = .318, TRAJET = 21, DUREE = 15.5, TAILLE = .178, WAGONS = ['loco', 'wagonbleu', 'wagonlapin'];
function train(f, g, t, l, P) {
  if (!f.im.loco || !f.im.wagonbleu) return; const k = (t + 11.5) / TRAJET, n = Math.floor(k), s = n % 2 ? -1 : 1, v = (k - n) * TRAJET, ou = (q) => s * (-1.18 + 2.75 * q / DUREE); if (v > DUREE + 4) return;
  const [, y0, u] = P(0, VOIE, .118), X = (x) => P(x, 0)[0], w = TAILLE * u;
  const B = f.im.coton; if (B) for (let i = 8; i >= 0; i--) { const a = frac(v / .52) * .52 + i * .52, q = v - a; if (q < 0 || q > DUREE) continue; const x = X(ou(q) + s * .052) + Math.sin(a * 1.3 + i) * u * .006 - s * a * u * .006, r = u * (.020 + .030 * Math.min(1, a / 3)) * doux(a * 4), y = y0 - w * .66 - u * .055 * a ** .85; g.globalAlpha = .92 * doux((4.6 - a) / 2.6); if (r > .5) g.drawImage(B, x - r, y - r * .9, r * 2, r * 2 * B.height / B.width); } g.globalAlpha = 1;
  if (v > DUREE) return; for (let i = 2; i >= 0; i--) { const im = f.im[WAGONS[i]], x = ou(v) - s * i * TAILLE * .90; if (!im || Math.abs(x) > 1.05) continue; const h = w * im.height / im.width, b = Math.abs(Math.sin(v * 6.5 + i * 1.4)) * u * .0035; g.save(); g.translate(X(x), y0 - b); g.scale(s, 1); g.rotate(Math.sin(v * 6.5 + i * 1.9) * .010); g.drawImage(im, -w / 2, -h / 2 - .56 * CO / 1.75 * w, w, h); g.restore(); }
  const x = ou(v); if (Math.abs(x) < 1) { g.save(); g.globalCompositeOperation = 'lighter'; lampe(g, 1, X(x) + s * w * .40, y0 - w * .30, u * .060, .60); g.restore(); }
}

const CACHES = [[.120, 1, 1, .125], [.885, 2, -1, .150], [.215, 2, -1, .145], [.800, 1, 1, .120]], SORTIE = 8.5;
function mouton(f, g, i, t, l, yH, yE) {
  const im = f.im.mouton, clos = f.im.moutonclos, k = (t + 6.6) / SORTIE, n = Math.floor(k), v = (k - n) * SORTIE, [x0, r, s, w0] = CACHES[n % 4]; if (!im || r !== i || v > 6.4 || yE - yH < 40) return;
  const monte = doux(v / .55) + Math.sin(borne((v - .35) / .5, 0, 1) * Math.PI) * .10, cache = doux((v - 5.7) / .45), marche = borne((v - 3.0) / 1.9, 0, 1), saut = Math.abs(Math.sin(marche * Math.PI * 4)), w = w0 * l, h = w * im.height / im.width, y = yH + (yE - yH) * [.34, .64, .97][i] - l * .034, x = x0 * l + s * marche * l * .085, regard = v > 1 && v < 3 ? Math.sin((v - 1) * Math.PI) * .10 : 0, ferme = clos && ((v > .95 && v < 1.08) || (v > 2.55 && v < 2.68) || (v > 5.1 && v < 5.24));
  g.save(); g.translate(x + regard * w * .4, y + h * .95 * (1 - monte + cache) - saut * h * .13 - h * .36); g.rotate(regard + (marche > 0 && marche < 1 ? Math.sin(marche * Math.PI * 8) * .06 : 0)); g.scale(1 + .05 * saut, 1 - .05 * saut + .02 * Math.sin(t * 3)); g.drawImage(ferme ? clos : im, -w / 2, -h * .62, w, h); g.restore();
}

const COLLEES = [[24, .09, .115], [26.5, .92, .078], [29, .20, .056], [31.5, .85, .120], [34.5, .07, .070], [37.5, .94, .060], [40, .15, .125], [43.5, .87, .086], [47, .06, .058], [50, .93, .112], [54, .13, .088], [58, .88, .064], [62, .08, .100], [67, .92, .080], [72, .15, .060]];
function hauteur(f, g, t, l, h, s, milieu, but, vu = 1) {
  const im = f.im.phospho; if (!im) return; for (const [alt, x0, k] of COLLEES) { const y = h * .46 - (alt - milieu) * s * .62, w = l * k; if (y < -w || y > h + w) continue; const b = .5 + .5 * Math.sin(t * .9 + alt * 1.7), x = x0 * l; g.save(); g.globalCompositeOperation = 'lighter'; lampe(g, 2, x, y, w * (1.05 + .12 * b), (.30 + .26 * b) * vu); g.restore(); g.save(); g.globalAlpha = vu; g.translate(x, y); g.rotate(Math.sin(alt * 5) * .5); g.drawImage(im, -w / 2, -w / 2, w, w); g.restore(); }
}

export const chambre = {
  images: ['couette', 'rideauchambre', 'moblune', 'mobetoile', 'mobbleue', 'mobnuage', 'mobanneau', 'loco', 'wagonbleu', 'wagonlapin', 'coton', 'mouton', 'moutonclos', 'phospho', 'cieldelit1', 'cieldelit2'],
  vague: 'couette', hauteur,
  nappe: (j) => (j < 5 ? 'cieldelit' + (1 + j % 2) : null),
  preparer(plusTard) { for (const fond of [true, false]) plusTard((g) => g.drawImage(lumieres(), 0, 0), fond); },
  mur(f, g, t, l, h, yH, z, dx, R) {
    if (yH > h * 1.9) return; lumieres(); const P = surMur(f, R); const [x, w] = FENETRE, [x0, y, u] = P(x - w - .110, TRINGLE + .035, .56), [x1] = P(x + w + .110, 0); if (y < h && y > -u * 1.2) { filante(g, t, P); rideau(f, g, t, x0, y, u, 1, 0); rideau(f, g, t, x1, y, u, -1, 1.9); } mobile(f, g, t, l, P);
    if (f.plans[2]) { const [lx, ly] = repere(f, l, yH, z, dx, 2)(...VEILLEUSE), [vx, vy] = P(x, .92, .60); etoiles(f, g, t, l, h, lx, ly, [vx, vy, u * (w + .05), u * .46]); }
  },
  relief(f, g, t, l, yH, z, dx) { train(f, g, t, l, repere(f, l, yH, z, dx, 1)); },
  devant(f, g, t, l, yH, z, dx) { lumieres(); const [x, y, u] = repere(f, l, yH, z, dx, 2)(...VEILLEUSE), s = souffle(t); g.save(); g.globalCompositeOperation = 'lighter'; lampe(g, 1, x, y, u * (.50 + .08 * s), .26 + .24 * s); lampe(g, 1, x, y, u * .20, .20 * s); g.restore(); },
  rive(f, g, t, l, yH, yE, z) { if (yE - yH > 12) f.vagues(g, t * .6, -4, l + 4, yH + l * .012 * z, l * .25 * z ** .5, l, 1, 1, 0, .25); },
  rang(f, g, i, t, l, yH, yE) { mouton(f, g, i, t, l, yH, yE); },
  reflets(f, g, t, sx, l, yH, yE) { lumieres(); const H = yE - yH; if (H < 8) return; g.save(); g.globalCompositeOperation = 'lighter'; lampe(g, 1, sx + l * .06, yH + H * .20, l * .56, .15 + .06 * souffle(t), H * .75); lampe(g, 3, l * .82, yH + H * .30, l * .45, .12, H * .60); g.restore(); },
};
