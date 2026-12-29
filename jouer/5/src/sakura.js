const PI2 = Math.PI * 2, toile = (w, h) => { const k = document.createElement('canvas'); k.width = w; k.height = h; return k; };
const RAFALE = 17, DUREE = 4.2, doux = (k) => k * k * (3 - 2 * k), borne = (v, a, b) => Math.max(a, Math.min(b, v));
export const souffle = (t) => { const k = ((t + 6) % RAFALE) / DUREE; return k < 1 ? Math.sin(Math.PI * k) ** 2 : 0; };
const chemin = (t) => Math.floor((t + 6) / RAFALE) + doux(borne(((t + 6) % RAFALE) / DUREE, 0, 1));

const PETALES = []; const TONS = [['#fff3f6', '#ffc0d4'], ['#ffd3e0', '#ff9dbd'], ['#ffb4cc', '#f27fa8'], ['#ff93b8', '#e2588a']];
export function petale(i) {
  if (PETALES[i]) return PETALES[i]; const k = toile(128, 128), g = k.getContext('2d'), d = g.createLinearGradient(32, 60, 32, 4); g.scale(2, 2); d.addColorStop(0, TONS[i][1]); d.addColorStop(.55, TONS[i][0]); d.addColorStop(1, TONS[i][0]);
  g.shadowColor = 'rgba(120,40,90,.35)'; g.shadowBlur = 8; g.shadowOffsetY = 4; g.fillStyle = d; g.beginPath(); g.moveTo(32, 61); g.bezierCurveTo(14, 48, 9, 22, 25, 5); g.lineTo(31, 11); g.lineTo(38, 4); g.bezierCurveTo(56, 20, 50, 48, 32, 61); g.fill(); g.shadowColor = 'transparent'; g.strokeStyle = TONS[i][1]; g.globalAlpha = .6; g.lineWidth = 1.6; g.beginPath(); g.moveTo(32, 54); g.quadraticCurveTo(30, 34, 32, 22); g.stroke(); return PETALES[i] = k;
}
const poserPetale = (g, i, x, y, r, a, pli, al) => { if (al <= .01) return; g.save(); g.translate(x, y); g.rotate(a); g.scale(1, pli); g.globalAlpha = Math.min(1, al); g.drawImage(petale(i), -r, -r, 2 * r, 2 * r); g.restore(); };
export function voler(g, p, t, l, yE, force = 1) {
  const z = .35 + p.z * .65, u = p.y + t * .026 * (.55 + z), y = (u % 1) * 1.08 * yE - yE * .04, s = souffle(t), x = (((p.x + t * .014 * z + chemin(t) * (.34 + .5 * z) + Math.sin(t * .9 + p.p) * .035 + Math.sin(t * 2.1 + p.p * 3) * .010) % 1.1) + 1.1) % 1.1 * l - l * .05, w = l * (.0095 + .0125 * z * z);
  g.save(); g.translate(x, y - s * Math.sin(t * 5 + p.p) * 9); g.rotate(p.p + t * (.7 + s) + Math.sin(t * 1.3 + p.p) * .9); g.scale(1, .25 + .75 * Math.abs(Math.cos(t * (1.5 + p.z) + p.p))); g.globalAlpha = (.55 + .45 * z) * borne((yE - y) / 50, 0, 1) * force; g.drawImage(petale(p.p * 7 % 3 | 0), -w, -w, 2 * w, 2 * w); g.restore();
}

const suite = (i, k) => { const v = i * k + .137; return v - Math.floor(v); };
const PLUIE = Array.from({ length: 120 }, (_, i) => ({ d: .47 * suite(i, .7548), v: .42 + .16 * suite(i, .3247), y: -.42 + 1.22 * suite(i, .5698), c: .16 + .30 * suite(i, .8191), r: .017 + .041 * suite(i, .2541) ** 2.4, p: i * 2.4, n: [3, 0, 3, 2, 3][i % 5] })).sort((a, b) => a.r - b.r);
export function bourrasque(g, t, l, h, force = 1) {
  const k = ((t + 6) % RAFALE) / DUREE; if (k >= 1 || force <= .02) return;
  for (const o of PLUIE) { const u = (k - o.d) / o.v; if (u <= 0 || u >= 1) continue; const x = -.12 + 1.24 * u, y = o.y + o.c * u * u + .05 * u + Math.sin(u * 7 + o.p) * .022, m = 1 - borne((Math.abs(x - .5) - .16) / .16, 0, 1); poserPetale(g, o.n, x * l, y * h, o.r * l, o.p + u * 5 + Math.sin(u * 9 + o.p) * .5, .30 + .70 * Math.abs(Math.cos(u * 8 + o.p)), (1 - .50 * m) * force); }
}
function envol(g, x, y, l, t, p, n = 7) {
  const k = ((t + 6) % RAFALE) / DUREE; if (k >= 1) return; for (let j = 0; j < n; j++) { const u = (k - .10 - .055 * j) / .46; if (u <= 0 || u >= 1) continue; const q = p + j * 2.4; poserPetale(g, 1 + j % 3, x + (Math.sin(q) * .07 + .52 * u * u + .10 * u) * l, y + (Math.cos(q * 1.7) * .035 + .05 * u + .16 * u * u + Math.sin(u * 8 + q) * .014) * l, l * (.010 + .006 * (j % 3)), q + u * 6, .35 + .65 * Math.abs(Math.cos(u * 7 + q)), Math.min(1, u * 8, (1 - u) * 3)); }
}

let BARRE = null; const barre = () => { if (BARRE) return BARRE; BARRE = toile(256, 16); const g = BARRE.getContext('2d'); g.fillStyle = '#ff8272'; g.beginPath(); g.ellipse(128, 8, 126, 6.5, 0, 0, PI2); g.fill(); return BARRE; };
let RIDE = null; const ride = () => { if (RIDE) return RIDE; RIDE = toile(256, 72); const g = RIDE.getContext('2d'); g.lineWidth = 7; for (const [c, y] of [['rgba(206,92,120,.62)', 5], ['#fffdfa', 0]]) { g.strokeStyle = c; g.beginPath(); g.ellipse(128, 33 + y, 118, 26, 0, 0, PI2); g.stroke(); } return RIDE; };
const SOUS = .070, TASSE = .40, PROFOND = .190; let RIVE = null;      // part de l'image cachée sous l'eau ; écrasement ; hauteur du reflet en largeurs d'écran
function refleter(im) {
  const w = 800, iw = w, ih = iw * im.height / im.width, h = Math.round(w / 1.12 * PROFOND), k = toile(w, h), g = k.getContext('2d'); g.imageSmoothingQuality = 'high'; g.save(); g.scale(1, -TASSE); g.drawImage(im, 0, -ih * (1 - SOUS), iw, ih); g.restore();
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,190,196,.26)'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-in'; const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, 'rgba(0,0,0,1)'); d.addColorStop(.35, 'rgba(0,0,0,.72)'); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(0, 0, w, h); return k;
}

function lanterne(f, g, x, y, w, t, p, a = 1) {
  const b = .82 + .10 * Math.sin(t * 2.3 + p) + .08 * Math.sin(t * 5.7 + p * 3), R = w * 1.55; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .62 * b * a; const d = g.createRadialGradient(x, y, 0, x, y, R); d.addColorStop(0, 'rgba(255,190,110,.85)'); d.addColorStop(.35, 'rgba(255,150,90,.34)'); d.addColorStop(1, 'rgba(255,120,80,0)'); g.fillStyle = d; g.fillRect(x - R, y - R, 2 * R, 2 * R); g.restore();
  f.poser(g, 'lanterne', x, y, w, Math.sin(t * .9 + p) * .05 + souffle(t) * .16, 1, 1, 1);
}
function grue(f, g, x, y, w, t, p, sens) {
  const a = f.im.grueaile; if (!a) return; const plane = doux(borne(Math.sin(t * .5 + p) * 1.6, 0, 1)), q = t * 3.4 + p, bat = .66 + .34 * Math.cos(q), k = bat + (.80 - bat) * plane, wa = w * .74, ha = wa * a.height / a.width;
  g.save(); g.translate(x, y + Math.sin(q) * w * .06 * (1 - plane)); g.scale(sens > 0 ? -1 : 1, 1); g.rotate(-.05 + Math.sin(t * .8 + p) * .04);
  const aile = (dx, dy, e, s) => { g.save(); g.translate(dx * w, dy * w); g.transform(1, 0, e, s, 0, 0); g.drawImage(a, -wa / 2, -ha * .93, wa, ha); g.restore(); };
  g.globalAlpha *= .86; aile(.13, .015, -.42, k * .90); g.globalAlpha /= .86; f.poser(g, 'gruecorps', 0, 0, w, 0, 1, 1, .8); aile(-.03, .06, .12, k); g.restore();
}
const RANGEES = [[0, .341, 1], [.341, .659, .86], [.659, 1, .72]], TRANCHES = 12;
function koinobori(f, g, x, y, w, t, sens) {
  const im = f.im.koinobori; if (!im) return; const H = w * im.height / im.width, s = souffle(t); g.save(); g.translate(x, y); g.scale(sens, 1); g.strokeStyle = 'rgba(255,250,235,.8)'; g.lineWidth = 1.3;
  g.beginPath(); g.moveTo(0, -H * .56); g.lineTo(0, H * .36); g.stroke(); let bas = -H * .42; RANGEES.forEach(([v0, v1, k], r) => {
    const W = w * k, h = H * (v1 - v0) * k, pas = W / TRANCHES, chute = .20 - .16 * s, onde = (u) => u * W * chute * (.75 + .25 * Math.sin(t * .7 + r)) + Math.sin(u * 6.6 - t * (4.4 + 2.2 * s) + r * 1.4) * W * (.012 + .050 * u); let y0 = onde(0); g.save(); g.translate(0, bas + y0);
    for (let i = 0; i < TRANCHES; i++) { const y1 = onde((i + 1) / TRANCHES), q = (y1 - y0) / pas; g.transform(1, q, 0, 1, 0, 0); g.drawImage(im, i * im.width / TRANCHES, v0 * im.height, im.width / TRANCHES, (v1 - v0) * im.height, 0, 0, pas, h); g.transform(1, -q, 0, 1, pas, 0); y0 = y1; }
    g.restore(); bas += h * .99; }); g.restore();
}
function rameau(f, g, l, y, w, t, p, cote, seme = true) {
  const im = f.im.rameau, o = f.om.rameau; if (!im) return; const h = w * im.height / im.width; g.save(); g.translate(cote > 0 ? l + w * .03 : -w * .03, y); g.scale(cote, 1); g.rotate(Math.sin(t * .7 + p) * .022 + Math.sin(t * 1.9 + p) * .006 - souffle(t) * .05 * cote);
  if (o) { const ow = w * o.width / 80; g.globalAlpha = .26; g.drawImage(o, -ow + w * .06, -h * .39 + w * .05, ow, ow * o.height / o.width); g.globalAlpha = 1; } g.drawImage(im, -w, -h * .39, w, h); g.restore(); if (seme) envol(g, cote > 0 ? l - w * .55 : w * .55, y, l, t, p);
}

export const sakura = {
  images: ['seigaiha', 'lanterne', 'koinobori', 'gruecorps', 'grueaile', 'rameau', 'lotus', 'brume'],
  sans: ['montgolfiere'],      // une lanterne la remplace
  vague: 'seigaiha',
  preparer(plusTard, f) { for (let i = 0; i < 4; i++) for (const fond of [false, true]) plusTard((g) => { g.drawImage(petale(i), 0, 0, 20, 20); if (fond) { g.drawImage(barre(), 0, 0, 60, 4); g.drawImage(ride(), 0, 0, 60, 16); } }, fond); RIVE = refleter(f.plans[2]); plusTard((g) => g.drawImage(RIVE, 0, 0, 400, 60), true); },
  astre(f, g, t, l, n, x, y, w, i, v) {
    const court = f.c.height < 1.9 * f.c.width;      // écran trapu : on se serre moins, les branches montent et les carpes rapetissent
    if (n === 'rameau') { if (court) y -= l * .10; g.translate(-x, 0); rameau(f, g, l, y, w, t, i, x < l / 2 ? -1 : 1); return true; }
    if (n === 'koinobori') { if (f.c.height > 1.3 * f.c.width) koinobori(f, g, 0, y - (court ? l * .045 : 0), w * (court ? .82 : 1), t, x < l / 2 ? 1 : -1); return true; }
    if (n === 'lanterne') { lanterne(f, g, 0, y, w, t, i * 1.7); return true; }
    if (n === 'gruecorps') { grue(f, g, 0, y, w, t, i * 2.3, v); return true; }
    return false;
  },
  relief(f, g, t, l, yH, z, dx) {
    const im = f.im.brume; if (!im) return; [[.10, .205, .52, .0052, .80], [.62, .120, .66, -.0040, .86], [.30, .052, .80, .0066, .94]].forEach(([x0, y, k, v, a], i) => { const tour = 1 + k * 1.1, x = (((x0 + t * v) % tour) + tour) % tour - k * .55, w = k * l * z; g.globalAlpha = a; g.drawImage(im, l / 2 + (x * l - l / 2) * z - w / 2 + dx * l * (.6 + i * .08), yH - y * l * z - w * im.height / im.width / 2 + Math.sin(t * .3 + i * 2) * 1.5, w, w * im.height / im.width); }); g.globalAlpha = 1;
  },
  rive(f, g, t, l, yH, yE, z) { if (yE - yH > 12) f.vagues(g, t * .6, -4, l + 4, yH + l * .012 * z, l * .25 * z ** .5, l, 1, 1, 0, .25); },
  devant(f, g, t, l, yH, z, dx) { const iw = l * 1.12 * z ** .5, X = (u) => l / 2 + u * iw / 1.7 + dx * l * .9; envol(g, X(-.66), yH - .27 * iw, l, t, 3, 9); envol(g, X(.62), yH - .24 * iw, l, t, 8, 9); f.pied = [iw, dx]; },
  rang(f, g, i, t, l, yH, yE, sx) {
    const H = yE - yH;
    if (i === 1 && RIVE && f.pied && H > 12) {
      const [iw, dx] = f.pied, X = (u) => l / 2 + u * iw / 1.7 + dx * l * .9, n = 12, hr = iw / 1.12 * PROFOND, ph = RIVE.height / n, x0 = l / 2 - iw / 2 + dx * l * .9, y0 = yH + l * .004;
      g.globalAlpha = .66; for (let j = 0; j < n; j++) g.drawImage(RIVE, 0, j * ph, RIVE.width, ph, x0 + Math.sin(t * 1.5 + j * .95) * l * (.0012 + .0006 * j), y0 + j * hr / n, iw, hr / n + .3);
      for (const [u, k, p] of [[-.756, 1, 0], [-.354, 1, 1.3], [.434, .62, 2.1], [.560, .62, .7], [-.52, .8, 2.9]]) for (let j = 0; j < 2; j++) { const q = (t * .26 + p + j * .5) % 1, w = iw * (.030 + .050 * q) * k * 2; g.globalAlpha = .85 * Math.sin(Math.PI * Math.min(1, q * 1.6 + .25)) * (1 - q * .4); if (g.globalAlpha > .02) g.drawImage(ride(), X(u) - w / 2, yH + l * .006 - w * .10, w, w * .28); } g.globalAlpha = 1;
    }
    if (i === 3) { for (let j = 0; j < 13; j++) { const u = j / 12, w = l * (.115 - .070 * u) * (.62 + .38 * Math.sin(t * (1.1 + j * .11) + j * 1.9)), x = sx + Math.sin(t * .7 + j * 2.2) * l * (.012 + .02 * u), y = yH + H * (.035 + .60 * u); g.globalAlpha = .50 - .36 * u; g.drawImage(barre(), x - w, y - l * .0052, 2 * w, l * .0104); } g.globalAlpha = 1; }
    if (i === 2) for (const [x, u, k, p] of [[.095, .60, .185, 0], [.925, .50, .150, 2.4]]) f.poser(g, 'lotus', x * l + Math.sin(t * .35 + p) * 5, yH + H * u + Math.sin(t * 1.1 + p) * 2.4, k * l, Math.sin(t * .9 + p) * .035, 1, 1, .5);
  },
  eau(f, g, t, l, yH, yE) {
    const H = yE - yH; if (H < 8) return; for (let i = 0; i < 30; i++) { const u = (i * .6180) % 1, v = .006 + .016 * u, x = ((((i * .377 + t * v) % 1.1) + 1.1) % 1.1 - .05) * l, y = yH + H * (.10 + .84 * u) + Math.sin(t * 1.3 + x * .03 + i) * (1 + 1.6 * u), w = l * (.006 + .011 * u); g.save(); g.translate(x, y); g.scale(1, .46); g.rotate(i * 2.4 + Math.sin(t * .4 + i) * .5); g.globalAlpha = .9; g.drawImage(petale(i % 3), -w, -w, 2 * w, 2 * w); g.restore(); }
  },
};
