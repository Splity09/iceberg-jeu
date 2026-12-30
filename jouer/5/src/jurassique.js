const PI2 = Math.PI * 2, borne = (v, a, b) => Math.max(a, Math.min(b, v)), doux = (k) => { k = borne(k, 0, 1); return k * k * (3 - 2 * k); }, mele = (a, b, k) => a + (b - a) * k;
const CO = Math.cos(16 * Math.PI / 180), SI = Math.sin(16 * Math.PI / 180);
const repere = (f, l, yH, z, dx, n) => { const [larg, base, p, cz] = n === 1 ? [1.14, .036, .55, .521] : [1.12, .070, .9, .307], im = f.plans[n], W = l * larg * z ** .5, H = W * im.height / im.width; return (x, h, y = 0) => [l / 2 + dx * l * p + x / 1.7 * W, yH - H * (.5 - base) - ((h - cz) * CO + y * SI) / 1.7 * W, W]; };

let luciole = null; const Q = 64;
function lueur() {
  if (luciole) return luciole; const k = luciole = document.createElement('canvas'), g = k.getContext('2d'); k.width = Q * 2; k.height = Q; const d = g.createRadialGradient(32, 32, 0, 32, 32, 31); d.addColorStop(0, 'rgba(255,252,214,1)'); d.addColorStop(.13, 'rgba(255,240,150,.95)'); d.addColorStop(.30, 'rgba(255,214,90,.34)'); d.addColorStop(1, 'rgba(255,196,60,0)'); g.fillStyle = d; g.fillRect(0, 0, Q, Q);
  g.translate(Q + 32, 34); g.lineCap = 'round'; g.shadowColor = 'rgba(16,60,40,.45)'; g.shadowBlur = 3; g.shadowOffsetY = 2; g.strokeStyle = '#fffdf0'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 24); g.stroke(); for (let i = 0; i < 9; i++) { const a = -Math.PI * (.06 + .88 * i / 8), r = 22 + (i % 2) * 5; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, 2.6, 0, 7); g.fill(); } g.fillStyle = '#c98a4a'; g.beginPath(); g.ellipse(0, 25, 2.6, 4.6, 0, 0, 7); g.fill(); return k;
}
export function luire(g, p, t, l, yE) {
  const z = .35 + p.z * .65, im = lueur();
  if (p.z > .78) { const y = (1.04 - (p.y + t * .016 * (.6 + z)) % 1 * 1.08) * yE, x = (((p.x + t * .010 * z + Math.sin(t * .35 + p.p) * .05) % 1.1) + 1.1) % 1.1 * l - l * .05, w = l * (.022 + .020 * (p.z - .78) / .22); g.save(); g.translate(x, y); g.rotate(Math.sin(t * .9 + p.p) * .35); g.globalAlpha = .92 * borne((yE - y) / 60, 0, 1); g.drawImage(im, Q, 0, Q, Q, -w, -w, 2 * w, 2 * w); g.restore(); return; }
  const b = Math.sin(t * (1.1 + p.z) + p.p * 3), y = (.10 + .88 * p.y + Math.sin(t * .37 + p.p * 2) * .035) * yE, x = (((p.x + Math.sin(t * .29 + p.p) * .06 + t * .003) % 1) + 1) % 1 * l; if (b < -.35) return; const w = l * (.010 + .020 * z) * (.8 + .2 * b); g.globalAlpha = doux((b + .35) / .9) * borne((yE - y) / 50, 0, 1); g.drawImage(im, 0, 0, Q, Q, x - w, y - w, 2 * w, 2 * w);
}

const HANCHES = [[-.36, -.07], [.13, -.09]], PATTE = .47, COU = [-.45, .085], LCOU = 1.0, TRANCHES = 12;
function longcou(f, g, x, y, w, sens, pas, t, p, petit) {
  const { dicorps: C, dipattes: J, dicou: N, ditete: TE, diteteclos: TF } = f.im; if (!C || !J || !N || !TE) return; const u = w / 1.9, q = pas * PI2, jw = PATTE / .84 * 1.7 * u, jh = jw * J.height / J.width;
  g.save(); g.translate(x, y); g.scale(sens, 1); g.translate(0, -(PATTE + .07 + .010 * Math.abs(Math.sin(q))) * u); g.rotate(Math.sin(q * 2 + .6) * .009);
  const patte = (i, loin) => { const v = q + (i ? 2.2 : 0) + (loin ? Math.PI : 0); g.save(); g.translate((HANCHES[i][0] + (loin ? .10 : 0)) * u, (-HANCHES[i][1] - Math.max(0, Math.cos(v)) * .045) * u); g.rotate(Math.sin(v) * .28); g.drawImage(J, loin ? J.width / 2 : 0, 0, J.width / 2, J.height, -(loin ? .42 : .43) / 1.7 * jw, -jh / 2 + .34 * CO / 1.7 * jw, jw / 2, jh); g.restore(); };
  patte(0, 1); patte(1, 1);
  const L = LCOU * (petit ? .62 : 1) * u, e = L / TRANCHES, ep = LCOU * 1.10 * u * N.height / N.width, b0 = 2.20 + Math.sin(t * .42 + p) * .06 + Math.sin(q * 2) * .012, pli = -.80 + Math.sin(t * .42 + p - 1.1) * .15; let cx = COU[0] * u, cy = -COU[1] * u;
  for (let i = 0; i < TRANCHES; i++) { const v = (i + .5) / TRANCHES, b = b0 + pli * Math.sin(v * Math.PI / 2) + .74 * v ** 3; g.save(); g.translate(cx, cy); g.rotate(-b); g.scale(1, -1); g.drawImage(N, i / TRANCHES * N.width, 0, N.width / TRANCHES, N.height, -e * .12, -ep / 2, e * 1.24, ep); g.restore(); cx += Math.cos(b) * e; cy -= Math.sin(b) * e; }
  const tw = (petit ? .68 : .52) * u, th = tw * TE.height / TE.width; g.save(); g.translate(cx, cy); g.rotate(Math.sin(t * .42 + p - 1.7) * .08 - .02); g.drawImage(TF && (t * .8 + p) % 3.7 < .13 ? TF : TE, -tw / 2 - .34 / 1.7 * tw, -th / 2 - .18 * CO / 1.7 * tw, tw, th); g.restore();
  g.drawImage(C, -w / 2, -w / 2 * C.height / C.width, w, w * C.height / C.width); patte(1, 0); patte(0, 0); g.restore();
}
const TRAJET = 46, LOIN = 1.16;
function promenade(f, g, t, l, P) {
  const k = (t + 15) / TRAJET, n = Math.floor(k), s = n % 2 ? -1 : 1, [X0, y, W] = P(0, .004, .15), w = W * mele(.30, .45, f.large ?? 1), fait = (k - n) * 2 * LOIN * W / 1.7, X = X0 + s * (LOIN * W / 1.7 - fait);
  for (const [d, k, q, petit] of [[.70, .42, 1.7, 1], [0, 1, 0, 0]]) { const x = X + d * w * s, ww = w * k; if (x < -ww || x > l + ww) continue; g.globalAlpha = .26; g.fillStyle = '#2f7d62'; g.beginPath(); g.ellipse(x - .04 * ww * s, y, ww * .32, ww * .024, 0, 0, 7); g.fill(); g.globalAlpha = 1; longcou(f, g, x, y, ww, s, fait / (ww * .265) + q, t + q * 3, q, petit); }
}

const CHUTE = [-.440, .200, .640, .030];
function cascade(f, g, t, l, P) {
  const im = f.im.cascade, b = f.im.embrun; if (!im) return; const [x, w, z1, z0] = CHUTE, [X0, Y1] = P(x - w * .42, z1, .25), [X1, Y0] = P(x + w * .50, z0, .25), W = X1 - X0, H = Y0 - Y1; if (X1 < 0 || X0 > l) return;
  const e = im.height / im.width * W * 1.05;      // hauteur d'une image à cette largeur
  for (const [v, a, miroir] of [[.20, .62, 1], [.34, .95, 0]]) { let d = (t * v) % 1; g.globalAlpha = a; for (let y = -d * -e - e; y < H; y += e) { const a0 = Math.max(0, y), a1 = Math.min(H, y + e); if (a1 <= a0) continue; const s0 = (a0 - y) / e * im.height, s1 = (a1 - y) / e * im.height; if (miroir) { g.save(); g.translate(X0 + X1, 0); g.scale(-1, 1); } g.drawImage(im, 0, s0, im.width, s1 - s0, X0, Y1 + a0, W, a1 - a0); if (miroir) g.restore(); } }
  g.globalAlpha = .96; if (b) for (let i = 0; i < 7; i++) { const c = t * .16 + i / 7, q = c % 1, s = Math.floor(c) * .618 + i * .377, u = s - Math.floor(s), r = W * (.50 + .75 * q), xx = X0 + W * (.5 + (u - .5) * (.9 + .8 * q)), yy = Y0 - W * (.02 + .40 * q ** .7); const k = r * doux(q * 4) * doux((1 - q) * 2.2); if (k > 1) g.drawImage(b, xx - k / 2, yy - k * .35, k, k * .70); }
  g.globalAlpha = 1;
}
const CRATERE = [.255, .372];
function fumee(f, g, t, l, P) {
  const b = f.im.fumerolle; if (!b) return; const [X, Y, W] = P(CRATERE[0], CRATERE[1], .42);
  for (let i = 5; i >= 0; i--) { const q = (t * .055 + i / 6) % 1, r = W * (.034 + .070 * q ** .8) * doux(q * 6) * doux((1 - q) * 2.6), s = i % 2 ? 1 : -1; if (r < 1) continue; g.globalAlpha = .95; g.save(); g.translate(X + W * (.050 * q * q + s * .006 * Math.sin(q * 7 + i)), Y - W * (.012 + .150 * q)); g.scale(s, 1); g.rotate(Math.sin(q * 3 + i) * .16); g.drawImage(b, -r / 2, -r * .35, r, r * .70); g.restore(); } g.globalAlpha = 1;
}

const NID = [.545, .106, .218], RONDE = 13; let ouvert = 0, vuA = 0;
function nid(f, g, t, l, P) {
  const { oeufbas: B, oeufhaut: H, bebetete: E, bebeteteclos: E2, nid: N } = f.im; if (!B || !H || !E) return; const [x, z, h] = NID, [X, Y, W] = P(x, z + h * .5, -.030), w = h / 1.42 * W, c = (t + 9) % RONDE, dt = borne(t - vuA, 0, .1); vuA = t;
  ouvert += (borne(f.nu ? 0 : 1, 0, 1) - ouvert) * Math.min(1, dt * 3);      // la partie commence : il rentre
  const sort = doux((c - 3.2) / .55) * (1 - doux((c - 8.6) / .45)) * ouvert, secoue = (a, b) => (c > a && c < b ? Math.sin((c - a) * 26) * Math.sin((c - a) / (b - a) * Math.PI) : 0), r = (secoue(.4, 1.3) * .10 + secoue(2.1, 3.3) * .14 + secoue(9.0, 9.6) * .05) * (f.nu ? .45 : 1), saut = Math.abs(secoue(2.1, 3.3)) * .02;
  g.save(); g.translate(X, Y + w * .42 - saut * w); g.rotate(r); const place = (im, dy = 0, k = 1, dx = 0) => g.drawImage(im, (dx - .5 * k) * w, (-.92 + dy) * w + (1 - k) * w * .5, w * k, w * k);
  if (sort > .01) {      // la frimousse monte dans la coquille ; il regarde à gauche, à droite, et cligne
    const regard = Math.sin(borne((c - 4.6) / 3.2, 0, 1) * PI2) * .055, k = .80, yy = mele(.12, -.300, sort) + Math.sin(t * 3) * .006, clos = E2 && ((c > 4.3 && c < 4.42) || (c > 6.5 && c < 6.62) || (c > 7.7 && c < 7.82)); g.save(); g.beginPath(); g.rect(-w, -w * 2, 2 * w, w * 1.70); g.clip(); g.rotate(regard * 1.4); place(clos ? E2 : E, yy + .04, k, regard); g.restore();
  }
  place(B); g.save(); g.translate(0, -w * .50); g.translate(Math.sin(t * 2.2) * .012 * sort * w, -.400 * sort * w); g.rotate(sort * (.13 + Math.sin(t * 2.2) * .05)); g.translate(0, w * .50); place(H); g.restore(); g.restore();
  if (N) { const [NX, NY] = P(x, .057, -.036), nw = W * .232 / .72 * 1; g.drawImage(N, NX - nw / 2, NY - nw * N.height / N.width / 2, nw, nw * N.height / N.width); }
}

function ptero(f, g, x, y, w, t, p, sens) {
  const a = f.im.pteroaile; if (!a) return; const plane = doux(Math.sin(t * .45 + p) * 1.8), q = t * 4.2 + p, bat = Math.cos(q), k = mele(bat, .72 + .05 * Math.sin(t * 1.5), plane), wa = w * .62, ha = wa * a.height / a.width; g.save(); g.translate(x, y + Math.sin(q) * w * .07 * (1 - plane)); g.scale(sens > 0 ? -1 : 1, 1); g.rotate(.06 + Math.sin(t * .8 + p) * .06);
  const aile = (dx, dy, e, s) => { const v = Math.abs(s) < .16 ? .16 * (Math.sign(s) || 1) : s; g.save(); g.translate(dx * w, dy * w); g.transform(1, 0, e * v, v, 0, 0); g.drawImage(a, -wa * .46, -ha * .92, wa, ha); g.restore(); };
  g.globalAlpha *= .90; aile(.13, .015, -.40, k * .88); g.globalAlpha /= .90; f.poser(g, 'pterocorps', 0, 0, w, 0, 1, 1, .7); aile(.09, .055, -.06, k); g.restore();
}

export const jurassique = {
  images: ['dicorps', 'dipattes', 'dicou', 'ditete', 'diteteclos', 'pterocorps', 'pteroaile', 'oeufbas', 'oeufhaut', 'bebetete', 'bebeteteclos', 'nid', 'cascade', 'embrun', 'fumerolle', 'nenuphar', 'canopee1', 'canopee2', 'nappedoree'],
  sans: ['montgolfiere'],
  nappe: (j) => (j < 5 ? 'canopee' + (1 + j % 2) : j < 8 ? 'nappedoree' : null),
  preparer(plusTard) { for (const fond of [false, true]) plusTard((g) => g.drawImage(lueur(), 0, 0, 40, 20), fond); },
  astre(f, g, t, l, n, x, y, w, i, v) { if (n !== 'pterocorps') return false; ptero(f, g, 0, y, w, t, i * 2.1, v); return true; },
  emporte(f, g, x, y, w, t) { ptero(f, g, x, y, w, t, 0, 1); },      // la créature libérée part dans ses pattes, à la place de la montgolfière
  relief(f, g, t, l, yH, z, dx) { const P = repere(f, l, yH, z, dx, 1); fumee(f, g, t, l, P); cascade(f, g, t, l, P); promenade(f, g, t, l, P); },
  devant(f, g, t, l, yH, z, dx) { nid(f, g, t, l, repere(f, l, yH, z, dx, 2)); },
  rive(f, g, t, l, yH, yE, z) { if (yE - yH > 12) f.vagues(g, t * .6, -4, l + 4, yH + l * .012 * z, l * .25 * z ** .5, l, 1, 1, 0, .25); },
  rang(f, g, i, t, l, yH, yE) { const H = yE - yH; if (i === 2 && H > 12) for (const [x, u, k, p, s] of [[.085, .60, .23, 0, 1], [.940, .46, .17, 2.4, -1]]) f.poser(g, 'nenuphar', x * l + Math.sin(t * .35 + p) * 5, yH + H * u + Math.sin(t * 1.1 + p) * 2.2, k * l, Math.sin(t * .9 + p) * .03, s, 1, .5); },
};
