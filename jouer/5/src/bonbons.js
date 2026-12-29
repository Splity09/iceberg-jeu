const borne = (v, a, b) => Math.max(a, Math.min(b, v)), doux = (k) => k * k * (3 - 2 * k);
const PV = [56, 20], B = 64, TONS = ['#ff5f8f', '#ffc93f', '#4fc4f5', '#62d69a', '#fff6ec', '#b98cff']; let miettes = null;
function sucre() {
  if (miettes) return miettes; const k = miettes = document.createElement('canvas'), g = k.getContext('2d'); k.width = PV[0] + 4 * B; k.height = PV[1] * TONS.length; g.lineCap = 'round';
  TONS.forEach((c, i) => { const y = PV[1] * (i + .5); g.strokeStyle = 'rgba(70,20,70,.30)'; g.lineWidth = 11; g.beginPath(); g.moveTo(11, y + 2); g.lineTo(45, y + 2); g.stroke(); g.strokeStyle = c; g.lineWidth = 10; g.beginPath(); g.moveTo(10, y - 1); g.lineTo(44, y - 1); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(12, y - 3.6); g.lineTo(40, y - 3.6); g.stroke(); });
  let x = PV[0] + B / 2, y = B / 2; const d = g.createRadialGradient(x, y, B * .22, x, y, B * .46); d.addColorStop(0, 'rgba(255,255,255,.10)'); d.addColorStop(.72, 'rgba(255,255,255,.26)'); d.addColorStop(.94, 'rgba(255,255,255,.92)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.beginPath(); g.arc(x, y, B * .46, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - B * .16, y - B * .18, B * .10, B * .06, -.7, 0, 7); g.fill(); g.beginPath(); g.arc(x + B * .17, y + B * .17, B * .035, 0, 7); g.fill();
  x += B; for (const [X, e, c, d] of [[x + 2 * B, 0, '#ffffff', 0], [x, .050, '#ff8fb8', 0], [x, .115, '#ffa6c6', .035]]) { g.fillStyle = c; for (const [u, v, r] of [[-.25, .09, .20], [.02, .13, .25], [.27, .07, .19], [-.12, -.13, .22], [.13, -.10, .24]]) { g.beginPath(); g.arc(X + (u - d) * B, y + (v - d) * B, (r - e) * B, 0, 7); g.fill(); } }
  g.strokeStyle = 'rgba(255,255,255,.80)'; g.lineWidth = 2.6; g.beginPath(); for (let i = 0; i <= 30; i++) { const a = i / 30 * 8.4, q = B * (.03 + .13 * i / 30); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.stroke();
  g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(PV[0] + B * 2.5, B / 2, B * .44, 0, 7); g.stroke();      // le rond d'une bulle éclatée
  const e = g.createRadialGradient(0, 0, 0, 0, 0, 1); e.addColorStop(0, 'rgba(255,250,240,1)'); e.addColorStop(.45, 'rgba(255,246,236,.75)'); e.addColorStop(1, 'rgba(255,240,236,0)'); g.save(); g.translate(PV[0] + B * 1.5, 94); g.scale(B * 1.4, 21); g.fillStyle = e; g.fillRect(-1, -1, 2, 2); g.restore();      // un éclat de lumière, tout doux
  return k;
}
const eclat = (g, x, y, a, b) => g.drawImage(sucre(), PV[0] + B * .1, 73, B * 2.8, 42, x - a, y - b, 2 * a, 2 * b);
const pilule = (g, i, x, y, w, a, ecrase = 1) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(1, ecrase); g.drawImage(sucre(), 0, PV[1] * (i % 6), PV[0], PV[1], -w / 2, -w * .18, w, w * .357); g.restore(); };
const bulle = (g, x, y, r) => g.drawImage(sucre(), PV[0], 0, B, B, x - r, y - r, 2 * r, 2 * r), bouffee = (g, x, y, r, bord = 0) => g.drawImage(sucre(), PV[0] + B * (bord ? 3 : 1), 0, B, B, x - r, y - r, 2 * r, 2 * r), rond = (g, x, y, a, b) => g.drawImage(sucre(), PV[0] + 2 * B, 0, B, B, x - a, y - b, 2 * a, 2 * b);
export function saupoudrer(g, p, t, l, yE) {
  const z = .35 + p.z * .65, y = (p.y + t * .030 * (.5 + z)) % 1 * 1.04 * yE - yE * .02, x = (((p.x + Math.sin(t * .6 + p.p) * .030 + t * .006) % 1) + 1) % 1 * l; g.globalAlpha = (.60 + .40 * z) * borne((yE - y) / 60, 0, 1); pilule(g, p.p * 5 | 0, x, y, l * (.016 + .018 * z * z), p.p * 3 + t * (1.1 + p.z) * (p.p % 2 < 1 ? 1 : -1), .55 + .45 * Math.abs(Math.cos(t * 1.7 + p.p)));
}

function abeille(f, g, x, y, w, t, p, sens, bat = t) {
  const a = f.im.abeilleaile; if (!f.im.abeille) return; const wa = w * .46, ha = a ? wa * a.height / a.width : 0; g.save(); g.translate(x + Math.sin(t * 1.3 + p) * w * .16, y + Math.sin(t * 2.3 + p) * w * .10); g.scale(sens > 0 ? -1 : 1, 1); g.rotate(-.06 + Math.sin(t * 1.9 + p) * .10);
  const aile = (dx, dy, r, k) => { if (!a) return; const v = Math.sin(bat * 41 + p + k); g.save(); g.translate(dx * w, dy * w); g.rotate(r + v * .30); g.scale(.72 + .28 * Math.abs(v), 1); g.globalAlpha *= .88; g.drawImage(a, -wa / 2, -ha * .90, wa, ha); g.restore(); };
  aile(.12, -.10, .42, 1.3); f.poser(g, 'abeille', 0, 0, w, 0, 1, 1, 1); aile(.04, -.105, -.10, 0); g.restore();
}
const SUCETTES = [[-.715, .425, .088, 'sucette1', .55], [-.545, .285, .060, 'sucette2', -.8], [.720, .435, .092, 'sucette2', .5]], CHEMINEE = [.541, .338], CZ = .307, CO = Math.cos(16 * Math.PI / 180);
const surRive = (f, l, yH, z, dx) => { const im = f.plans[2], W = l * 1.12 * z ** .5, H = W * im.height / im.width; return (x, h) => [l / 2 + dx * l * .9 + x / 1.7 * W, yH - H * .93 + H * .5 - (h - CZ) * CO / 1.7 * W, W]; };

const frac = (v) => v - Math.floor(v);
const POSE = { nuage1: 'chantilly1', nuage2: 'chantilly2', nuage3: 'chantilly3', montgolfiere: 'cupcake' };

export const bonbons = {
  images: ['lait', 'sucette1', 'sucette2', 'sucrerayons', 'chantilly1', 'chantilly2', 'chantilly3', 'abeille', 'abeilleaile', 'cupcake', 'donut', 'guimauves'],
  sans: ['nuage1', 'nuage2', 'nuage3', 'montgolfiere'],      // la chantilly et le cupcake prennent leur place : inutile de les charger
  vague: 'lait',
  preparer(plusTard, f) {
    for (const [n, q] of Object.entries(POSE)) if (f?.im[q]) { f.im[n] = f.im[q]; f.om[n] = f.om[q]; }
    for (const fond of [false, true]) plusTard((g) => { pilule(g, 0, 9, 9, 12, .4); bulle(g, 9, 9, 9); bouffee(g, 9, 9, 9); eclat(g, 9, 9, 9, 3); }, fond);
  },
  haut(f, g, t, l, yH, yH0) {
    const w = l * .22, m = yH - yH0, y = yH0 * .22 + Math.sin(t * .6 + 1.7) * 4 + m, fil = 1 - m / (l * .7); if (y - w > f.c.height / f.c.width * l) return;
    g.save(); g.translate(l * .72, y); g.rotate(Math.sin(t * .55 + 2.3) * .016); if (fil > 0) { g.strokeStyle = `rgba(255,250,235,${.6 * fil})`; g.lineWidth = 1.3; g.beginPath(); g.moveTo(0, -y - 40); g.lineTo(0, -w * .12); g.stroke(); }
    f.poser(g, 'sucrerayons', 0, 0, w * 1.80 * (1 + .018 * Math.sin(t * 1.6)), t * .09, 1, 1, .7); f.poser(g, 'sucette1', 0, 0, w, -t * .45, 1, 1, .35); g.restore();
  },
  astre(f, g, t, l, n, x, y, w, i, v) { if (n !== 'abeille') return false; abeille(f, g, 0, y, w, t, i * 2.1, v); return true; },
  devant(f, g, t, l, yH, z, dx) {
    const P = surRive(f, l, yH, z, dx), bas = f.c.height / f.c.width * l, [cx, cy, W] = P(...CHEMINEE), V = W * (.60 + .40 * (f.large ?? 1));
    if (cy - W * .26 < bas) for (const bord of [1, 0]) for (let i = 8, c = t * .56, n = Math.floor(c); i >= 0; i--) {      // le panache : né de la cheminée, poussé à gauche devant le ciel crème ; d'abord tous les liserés, puis tout le rose ; plus court à l'accueil et en duel, où le ciel est bas : il ne doit pas monter devant la sucette-soleil
      const q = (c - n + i) / 9, u = frac((n - i) * .618), v = frac((n - i) * .377), r = V * (.013 + .042 * q ** .75) * (.84 + .32 * u) * Math.min(1, .25 + q * 8); g.globalAlpha = Math.min(1, (1 - q) / .32); bouffee(g, cx + (v - .5) * V * .045 * q - V * .170 * q ** 1.45, cy + W * .006 - q ** .82 * V * .180 - r * .4 + (u - .5) * V * .020 * q, r, bord);
    } g.globalAlpha = 1;
    for (const [x, h, r, n, v] of SUCETTES) { const [X, Y] = P(x, h), ray = r / .80 * W; if (f.im[n] && Y - ray < bas) f.poser(g, n, X, Y, ray, t * v + x * 9, 1, 1, .8); }
  },
  rang(f, g, i, t, l, yH, yE, sx, z = 1) {
    if (i !== 1) return; const crete = yH + (yE - yH) * .64 - .030 * l * z ** .5;
    for (const [n, x, k, e, p] of [['donut', .115, .205, .170, 0], ['guimauves', .905, .150, .110, 2.4]]) { const w = k * l, h = w * f.im[n]?.height / f.im[n]?.width; f.poser(g, n, x * l + Math.sin(t * .35 + p) * 6, crete - h * .5 + e * w + Math.sin(t * 1.2 + p) * 2.6, w, Math.sin(t * .95 + p) * .07, 1, 1, .5); }
  },
  reflets(f, g, t, sx, l, yH, yE, L) {
    const H = yE - yH; if (H < 8) return; g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 20; i++) { const b = Math.sin(t * (.8 + (i % 7) * .13) + i * 2.4); if (b < .1) continue; const u = (i * .6180) % 1, e = l * (.06 + .26 * u), w = l * (.020 + .042 * u) * (.7 + .3 * b); g.globalAlpha = b * .42; eclat(g, sx + Math.sin(i * 12.9) * e + Math.sin(t * .5 + i) * 3, yH + H * (.05 + .86 * u), w, w * .17); }
    g.restore();
  },
  eau(f, g, t, l, yH, yE) {
    const H = yE - yH; if (H < 8) return;
    for (let i = 0; i < 12; i++) { const d = 2.6 + (i * .37 % 1) * 2.2, c = t / d + i * .618, q = c % 1, s = Math.floor(c) * .7548 + i * .5698, u = .12 + .80 * ((s * 1.7) % 1), x = (s % 1) * l, y = yH + H * u, r = l * (.006 + .010 * u); if (q < .62) { const k = doux(q / .62); g.globalAlpha = .85; bulle(g, x, y - r * k * .4, r * (.25 + .75 * k)); } else if (q < .80) { const k = (q - .62) / .18; g.globalAlpha = (1 - k) * .8; rond(g, x, y, r * (1.1 + 1.7 * k), r * (.45 + .55 * k)); } } g.globalAlpha = 1;
  },
  fonds(f, g, t, l, h, yE) {
    const H = h - yE; if (H < 12) return; for (let i = 0; i < 20; i++) { const z = (i * .377) % 1, q = (t * (.050 + .075 * z) + i * .618) % 1, y = h + 14 - q * (H + 8), r = l * (.005 + .015 * z * z) * (.65 + .5 * q); g.globalAlpha = Math.min(1, q * 5) * borne((y - yE) / 26, 0, 1) * (.45 + .35 * z); bulle(g, ((i * .7548) % 1) * l + Math.sin(t * (1.1 + z) + i * 2) * l * .014, y, r); } g.globalAlpha = 1;
  },
};
