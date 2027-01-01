import { ANIMAUX, GLACE, LARGEUR_VUE } from './regles.js';
import { AMBIANCE, avancer, eclairer, image, plusTard, silhouette } from './fond.js';
import { contexte } from './gl2d.js';
import { bourrasque, voler } from './sakura.js';
import { luire } from './jurassique.js';
import { saupoudrer } from './bonbons.js';
import { neiger } from './noel.js';
const A = new URL('../assets/', import.meta.url).href;
import { persoDe, enTenue, nomPerso, ancreTete, ancreCou, devantChapeau } from './persos.js';
let index = null; const calques = {}, enCharge = {};
const AMPLES = { ptero: .62, pieuvre: .6, panda: .62 };
const OUVRE = { loutre: [1.15, .085, .065], suricate: [1.15, .075, .030], diplo: [1.05, .135, .035] }, ouvrir = (b) => { const t = Math.max(0, Math.min(1, (b - .1) / .3)); return t * t * (3 - 2 * t); };
const MI_CLOS = { capybara: .54, bradipronto: .56 };
const POINTU = { rhino: [[0, .005, .098], [0, .085, .088], [0, .160, .068], [0, .225, .050]], bonhomme: [[-.003, .137, .055], [.045, .128, .050], [.093, .114, .034]] };      // la carotte dépasse des lunettes : trois ronds de laine repeints par-dessus
const EVENTAIL = { kitsune: .045 };      // les sept queues s'ouvrent un peu quand il lève les bras ; les faire tourner montrerait leur envers sombre
const COUSUS = new Set(['herisson', 'elephant', 'tricera', 'mammouth', 'renne', 'tortue', 'empereur', 'phenix', 'kitsune', 'cerf', 'poney', 'dragonnet']);
const ASSIS = ['dos', 'bas', 'brasG', 'brasD', 'tete', 'visage', 'col', 'pan'], BLOC = ['dos', 'tete', 'visage', 'col', 'brasG', 'brasD', 'pan'];
export async function chargerIndex() { [index, perle] = await Promise.all([fetch(A + 'animaux/index.json').then((r) => r.json()), image('ui/perle.webp')]); for (const p of Object.values(index.persos)) p.y[0] = Math.min(.34, p.y[0] * ECART); }
export function chargerPerso(nom) {
  if (enCharge[nom]) return enCharge[nom];
  return enCharge[nom] = Promise.all(Object.keys(index.calques).filter((c) => c.startsWith(nom + '_')).map(async (c) => { calques[c] = await image(`animaux/${c}.webp`); })).catch(() => { delete enCharge[nom]; });
}
const chargerAcc = (n) => { const c = 'acc_' + n; return n && !calques[c] ? (enCharge[c] = enCharge[c] || image(`animaux/${c}.webp`).then((i) => { calques[c] = i; }).catch(() => { delete enCharge[c]; })) : null; };
export const chargerFamille = (rang, tenue) => { const t = enTenue(tenue); return Promise.all([chargerPerso(nomPerso(rang, t)), chargerAcc(t.t), chargerAcc(t.y), chargerAcc(t.c)]); };
export function garderSeulement(noms) { chauds.clear(); minis.clear(); for (const c of Object.keys(calques)) if (!c.startsWith('acc_') && !noms.some((n) => c.startsWith(n + '_'))) delete calques[c]; for (const n of Object.keys(enCharge)) if (!n.startsWith('acc_') && !noms.includes(n)) delete enCharge[n]; }
function accessoire(g, nom, d, x, y, k, large, rot = 0) { const im = calques['acc_' + nom], b = index.calques['acc_' + nom]; if (!im || !b) return; const c = large * d * k; g.save(); g.translate(x * d, y * d); if (rot) g.rotate(rot * Math.PI / 180); g.drawImage(im, (b[0] - .5) * c, (b[1] - .5) * c, b[2] * c, b[3] * c); g.restore(); }
const VERRES = { ski: 'rgba(255,170,60,.34)', coeurs: 'rgba(255,90,140,.26)', visiere: 'rgba(125,240,122,.30)', etoiles: 'rgba(255,220,90,.22)', flamants: 'rgba(255,130,180,.13)', etoilesdouces: 'rgba(255,190,230,.20)', plongee: 'rgba(120,215,255,.30)' }, MONTURE = { etoilesdouces: '#c39bff', plongee: '#2c3a55', flamants: '#ff7fae', ski: '#e5483f', coeurs: '#ff5f8a', visiere: '#4a4470', etoiles: '#ffcf33', sapins: '#e0a83a', donuts: '#ef86b6', solaires: '#26222f' };
const SERRE = { sapins: .160, donuts: .176 };      // demi-largeur : une paire se resserre un peu sur les yeux rapprochés, le nez reste libre
const devant = (y, p) => y === 'sapins' || y === 'flamants' || y === 'sourcils' || y === 'solaires' && p.y[1] > .3;      // la pointe des sapins passe devant le bord du chapeau ; la grenouille a les yeux si hauts que ses verres noirs aussi
const GLISSE = { inquiet: 1, peur: 1 };
const REFLET = {}, refletDe = (rit) => REFLET[rit] || (() => {      // peint une fois, puis simplement posé ; 160 points = .25 dans le repère de la pièce
  const c = document.createElement('canvas'), g = c.getContext('2d'), u = 640; c.width = c.height = 160; g.translate(80, 80); g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = 'round';
  if (rit) { g.globalAlpha = .92; g.lineWidth = .026 * u; g.beginPath(); g.arc(0, .030 * u, .062 * u, 1.14 * Math.PI, 1.86 * Math.PI); g.stroke(); }
  else for (const [a, l, o] of [[-.050, .062, .80], [.042, .022, .55]]) { g.globalAlpha = o; g.beginPath(); g.moveTo(a * u, -.062 * u); g.lineTo((a + l) * u, -.062 * u); g.lineTo((a + l - .054) * u, .050 * u); g.lineTo((a - .054) * u, .050 * u); g.closePath(); g.fill(); }
  return REFLET[rit] = c; })();
function reflets(g, ex, ey, k, d, e) {
  const rit = +(e.humeur === 'joie' && !(e.glisse > .5)), q = rit ? 1 : Math.max(0, 1 - 2.4 * (e.cligne || 0) * (1 - (e.glisse || 0))); if (q < .05) return; const u = k * d, c = .25 * u, x = rit ? 0 : (e.rx || 0) * .030 * u, y = rit ? 0 : -(e.ry || 0) * .016 * u, im = refletDe(rit);
  g.save(); g.globalAlpha *= q; for (const s of [-1, 1]) g.drawImage(im, s * ex * d + x - c / 2, -ey * d + y - c / 2, c, c); g.restore();
}
const MOUSTACHES = { hibou: [0, -.050], ptero: [0, .078], poussin: [0, .040], phenix: [0, .045], elephant: [0, .075], mammouth: [0, .050] };
function lunettes(g, nom, p, d, l, e = {}, base = '') {
  if (nom === 'moustache') { const [mx, mz] = MOUSTACHES[base] || [p.b[0], p.b[1] + .036], k = Math.max(.62, Math.min(.95, (p.y[0] - p.y[2] * GRANDS_YEUX) * 5.7)); return accessoire(g, nom, d, mx, -mz, k, .85); }
  if (nom === 'sourcils') { const [x, y, r] = p.y, k = Math.min(r * 1.50 / .083, x / .150), a = { inquiet: 16, peur: 20, joie: -7 }[e.humeur] || 0, h = y - .030 + (e.humeur === 'joie' ? .010 : 0); for (const s of [-1, 1]) { g.save(); g.scale(s, 1); accessoire(g, nom, d, x, -h, k, .85, a); g.restore(); } return; }      // les gros sourcils du Viking suivent l'humeur, sans monture
  const [ex, ey0, er] = p.y, k0 = er * 1.50 / .083, k = SERRE[nom] ? Math.max(k0 * .87, Math.min(k0, ex / SERRE[nom])) : k0, R = .118 * k * d, noir = nom === 'solaires', but = noir && !e.dort ? GLISSE[e.humeur] || 0 : 0, haut = noir ? e.glisse = e.glisse === undefined ? but : lerp(e.glisse, but, but ? .22 : .09) : 0, ey = ey0 - .016 + .185 * k * haut; g.save();
  if (haut > .01) { g.translate(0, -ey * d); g.scale(1, 1 - .24 * haut); g.translate(0, ey * d); }      // posées sur le front, on les voit de biais
  if (nom === 'cachoeil') { g.strokeStyle = '#33304a'; g.lineWidth = .030 * d; g.lineCap = 'round'; g.beginPath(); g.moveTo(-.405 * l * d, -(ey + .13) * d); g.quadraticCurveTo(-.05 * d, -(ey + .15) * d, ex * d, -ey * d); g.quadraticCurveTo((ex + .1) * d, -(ey + .02) * d, .435 * l * d, -(ey + .05) * d); g.stroke(); accessoire(g, nom, d, ex, -ey, k, .85); }
  else if (nom === 'monocle' || nom === 'lorgnon') accessoire(g, nom, d, ex, -ey, k, .85);
  else if (nom === 'loupe') { oeil(g, ex * d, -ey * d, er * d * GRANDS_YEUX * 1.34, { rx: 0, ry: 0, cligne: 0, ...e }, 1, p.y[3]); accessoire(g, nom, d, ex, -ey, k, .85); }      // derrière la loupe, l'œil est énorme
  else {
    for (const s of [-1, 1]) { g.fillStyle = VERRES[nom] || 'transparent'; g.beginPath(); g.arc(s * ex * d, -ey * d, R * .96, 0, 7); g.fill(); }
    const j = ex * d - R; if (j > 0) { g.strokeStyle = MONTURE[nom] || '#333'; g.lineWidth = .030 * d; g.lineCap = 'round'; g.beginPath(); g.moveTo(-j, -ey * d); g.quadraticCurveTo(0, -(ey + .035) * d, j, -ey * d); g.stroke(); }
    for (const s of [-1, 1]) if (nom !== 'flamants' || s > 0) accessoire(g, nom, d, s * ex, -ey, k, .85, s * 13 * haut); else { g.save(); g.scale(-1, 1); accessoire(g, nom, d, ex, -ey, k, .85); g.restore(); }      // la monture fait les sourcils inquiets
    if (noir) reflets(g, ex, ey, k, d, e); else sourcils(g, ex, ey, er * d * GRANDS_YEUX, d, e, .32);
  }
  g.restore();
}
function calque(g, nom, d) {
  const im = calques[nom], b = index.calques[nom]; if (!im || !b) return; const c = index.cadre * d;
  g.drawImage(im, (b[0] - .5) * c, (b[1] - .5) * c, b[2] * c, b[3] * c);
}
const taches = {};
function tache(k, L) { if (taches[k]) return taches[k]; const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'), d = g.createRadialGradient(48, 48, 0, 48, 48, 48); for (const [u, q] of L) d.addColorStop(u, q); g.fillStyle = d; g.fillRect(0, 0, 96, 96); return taches[k] = c; }
const joue = (rose) => taches['j' + rose] || tache('j' + rose, [[0, `rgba(255,96,128,${rose})`], [.5, `rgba(255,96,128,${rose * .62})`], [1, 'rgba(255,96,128,0)']]), creuxOeil = () => taches.oeil || tache('oeil', [[0, 'rgba(30,12,22,.72)'], [.62 / 1.38, 'rgba(30,12,22,.72)'], [1, 'rgba(30,12,22,0)']]);
const flocon = (c) => { const q = c.length === 4 ? c.replace(/[^#]/g, '$&$&') : c; return taches['d' + c] || tache('d' + c, [[0, q], [.5, q + 'e6'], [1, q + '00']]); };
function bulle(coul, r, dpr) { const q = Math.max(1, Math.round(r)), k = `b${coul}${q}|${dpr}`; if (taches[k]) return taches[k]; const c = document.createElement('canvas'), e = 2 * dpr, m = q + 2; c.demi = m; c.width = c.height = Math.ceil(2 * m * e); const g = c.getContext('2d'); g.scale(c.width / (2 * m), c.width / (2 * m)); g.strokeStyle = coul; g.lineWidth = 1.5; g.beginPath(); g.arc(m, m, q, 0, 7); g.stroke(); return taches[k] = c; }      // une bulle peinte une fois par taille, puis posée comme une image : cent cercles au trait par image pesaient au moment du plouf
const GRANDS_YEUX = 1.12, ECART = 1.20;
let perle = null;
function oeil(g, x, y, r, e, s, fil = '#231a22') {
  g.save(); g.translate(x, y);
  const doux = e.dort || e.humeur !== 'joie' && (e.cligne || 0) > .6, clos = e.humeur === 'joie' || doux, ouvert = Math.max(.35, 1 - (e.cligne || 0));
  if (clos) { g.strokeStyle = fil; g.lineWidth = r * .34; g.lineCap = 'round'; g.beginPath(); if (doux) g.arc(0, -r * .30, r * .80, .16 * Math.PI, .84 * Math.PI); else g.arc(0, r * .48, r * .84, 1.14 * Math.PI, 1.86 * Math.PI); g.stroke(); g.restore(); return; }
  g.drawImage(creuxOeil(), r * (.12 - 1.38), r * (.24 - 1.38 * ouvert), r * 2.76, r * 2.76 * ouvert);
  const k = e.humeur === 'peur' ? 1.16 : e.humeur === 'inquiet' ? 1.06 : 1; g.translate((e.rx || 0) * r * .10, -(e.ry || 0) * r * .08); g.scale(k, k * Math.max(.10, 1 - e.cligne)); g.rotate(e.a || 0); const R = r * 1.05; g.drawImage(perle, -R, -R, 2 * R, 2 * R); g.restore();
}
function sourcils(g, ex, ey, r, d, e, trait = .26) { if (e.humeur !== 'inquiet' && e.humeur !== 'peur') return; g.strokeStyle = '#2a2028'; g.lineWidth = r * trait; g.lineCap = 'round'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * (ex * d - r * .75), -ey * d - r * 1.95); g.lineTo(s * (ex * d + r * .75), -ey * d - r * 1.45); g.stroke(); } }
function visage(g, p, d, e, lourd) {
  const [ex, ey0, er] = p.y, ey = ey0 - .016, r = er * d * GRANDS_YEUX, [jx, jy, jr] = p.j; g.save();
  const rose = e.humeur === 'joie' || e.humeur === 'content' ? .62 : .38; for (const s of [-1, 1]) { const x = s * jx * d, y = -jy * d, R = jr * d * 1.6; g.drawImage(joue(rose), x - R, y - R, 2 * R, 2 * R); }
  for (const s of [-1, 1]) if (lourd) oeilLourd(g, s * ex * d, -ey * d, r, e, s, p.y[3], lourd); else oeil(g, s * ex * d, -ey * d, s > 0 ? r * (p.y[4] || 1) : r, e, s, p.y[3]);      // un quatrième repère : la couleur du fil des yeux fermés, clair sur les taches du panda ; un cinquième : l'œil droit plus grand, celui que le vieux nounours a en bouton
  sourcils(g, ex, ey, r, d, e);
  const [bx, by, bl, rire] = p.b, w = bl * d * 1.32 * (rire && e.humeur === 'peur' ? .60 : 1), o = Math.max(e.bouche, e.humeur === 'peur' ? .9 : 0); g.translate(bx * d, -by * d);
  if (w) {
    if (o > .08 && rire && e.humeur !== 'peur') { const W = w * .92, H = w * (.22 + .72 * o); g.fillStyle = '#5a1f2a'; g.beginPath(); g.ellipse(0, -w * .06, W, H, 0, 0, Math.PI); g.closePath(); g.fill(); g.save(); g.clip(); g.fillStyle = '#ff8a94'; g.beginPath(); g.ellipse(0, H * .92, W * .58, H * .46, 0, 0, 7); g.fill(); g.restore(); g.strokeStyle = '#3d2029'; g.lineWidth = w * .12; g.lineCap = 'round'; g.beginPath(); g.moveTo(-W * 1.04, -w * .06); g.lineTo(W * 1.04, -w * .06); g.stroke(); }      // l'axolotl et le capybara rient à pleine bouche ; la valeur du repère règle l'épaisseur du fil
    else if (o > .08) { g.fillStyle = '#5a1f2a'; g.beginPath(); g.ellipse(0, w * .30, w * (.75 + .2 * (1 - o)), w * (.25 + .80 * o), 0, 0, 7); g.fill(); g.save(); g.clip(); g.fillStyle = '#ff8a94'; g.beginPath(); g.ellipse(0, w * (.50 + .55 * o), w * .55, w * .45 * o, 0, 0, 7); g.fill(); g.restore(); }
    else { // sourire brodé au fil
      g.strokeStyle = '#3d2029'; g.lineWidth = Math.max(1.1, w * (rire ? .13 * rire : .20)); g.lineCap = 'round'; g.beginPath(); if (e.humeur === 'inquiet') { g.moveTo(-w * .5, w * .2); g.quadraticCurveTo(0, -w * .3, w * .5, w * .2); } else { g.moveTo(-w * .85, -w * .12); g.quadraticCurveTo(0, w * .75, w * .85, -w * .12); } g.stroke(); }
  }
  g.restore();
}
function oeilLourd(g, x, y, r, e, s, fil, k) {
  if (e.humeur === 'joie' || e.humeur === 'peur' || e.dort || (e.cligne || 0) > .5) return oeil(g, x, y, r, e, s, fil);
  const q = e.humeur === 'inquiet' ? k * .5 : k, R = r * 1.20, b = R * (2 * q - 1), m = Math.sqrt(R * R - b * b), f = -r * 1.25, t = s * .08, u = r * .5, pente = -f / m;
  g.save(); g.translate(x, y); g.rotate(t); g.beginPath(); g.moveTo(-m - u, b + u * pente); g.lineTo(-m, b); g.quadraticCurveTo(0, b + f, m, b); g.lineTo(m + u, b + u * pente); g.lineTo(m + u, r * 2.2); g.lineTo(-m - u, r * 2.2); g.closePath(); g.clip(); g.rotate(-t); oeil(g, 0, 0, r, e, s, fil); g.restore();
  g.save(); g.translate(x, y); g.rotate(t); g.strokeStyle = '#3a2420'; g.lineWidth = r * .14; g.lineCap = 'round'; g.beginPath(); g.moveTo(-m * .82, b + f * .164); g.quadraticCurveTo(0, b + f * .836, m * .82, b + f * .164); g.stroke();
  if (q === k) { g.rotate(-t); g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.ellipse(-r * .30, b - r * .26, r * .24, r * .22, 0, 0, 7); g.fill(); } g.restore();
}
function pardessus(g, V, d, e, tete) {
  for (const [x, y, r, pente = 0, coupe = r] of V) { const s = Math.sign(x), a = Math.asin(Math.min(1, coupe / r)), t = s * pente * Math.PI / 180, dx = x * d, dy = -y * d; g.save(); g.translate(-(e.rx || 0) * d * .014, (e.ry || 0) * d * .008); g.translate(dx, dy); g.rotate(t); g.beginPath(); g.arc(0, 0, r * d, Math.PI - a, 2 * Math.PI + a); g.closePath(); g.clip(); g.rotate(-t); g.translate(-dx, -dy); calque(g, tete, d); g.restore(); }
}
const LOBE = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * Math.PI * 2, x = Math.cos(a) * .087, y = Math.sin(a) * .134, c = Math.cos(Math.PI / 5), z = Math.sin(Math.PI / 5); return [.0543 + x * c - y * z, .275 + x * z + y * c]; });      // une moitié du cœur, à neuf coins : une découpe légère
function coeurDevant(g, bas, d) {
  for (const s of [-1, 1]) { g.save(); g.beginPath(); LOBE.forEach(([x, y], i) => i ? g.lineTo(s * x * d, y * d) : g.moveTo(s * x * d, y * d)); g.closePath(); g.clip(); calque(g, bas, d); g.restore(); }
}
const ombres = {};
function ombreDe(nom) { if (ombres[nom]) return ombres[nom]; const T = 96; return ombres[nom] = silhouette(null, T, T, (g) => { for (const q of ['bas', 'brasG', 'brasD', 'tete']) { const im = calques[`${nom}_${q}`], b = index.calques[`${nom}_${q}`]; if (im && b) g.drawImage(im, b[0] * T, b[1] * T, b[2] * T, b[3] * T); } }, 3.5); }
export function ombrePortee(g, rang, tenue, d) { const nom = nomPerso(rang, tenue); if (!calques[nom + '_tete']) return; const c = index.cadre * d; g.save(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .42; g.imageSmoothingQuality = 'high'; g.drawImage(ombreDe(nom), -c / 2, -c / 2, c, c); g.restore(); }
const liseres = new Map();
function modele(nom, a, dir, coul) {
  const k = Math.round(a / (Math.PI / 12)), cle = `${nom}|${((k % 24) + 24) % 24}|${coul}`; let im = liseres.get(cle); if (im) return im; if (liseres.size > 260) liseres.delete(liseres.keys().next().value);
  const T = 144, forme = silhouette(null, T, T, (g) => { g.translate(T / 2, T / 2); g.rotate(-k * Math.PI / 12); g.translate(-T / 2, -T / 2); for (const q of ['dos', 'bas', 'tete']) {      // sans les bras : ils bougent, et leur ombre resterait dessinée à côté
    const i = calques[`${nom}_${q}`], b = index.calques[`${nom}_${q}`]; if (i && b) g.drawImage(i, b[0] * T, b[1] * T, b[2] * T, b[3] * T); } });
  im = document.createElement('canvas'); im.width = im.height = T; const g = im.getContext('2d'); g.drawImage(forme, 0, 0); g.globalCompositeOperation = 'source-in'; const v = g.createRadialGradient(T * (.5 + dir[0] * .17), T * (.5 + dir[1] * .17), T * .16, T * (.5 + dir[0] * .10), T * (.5 + dir[1] * .10), T * .46); v.addColorStop(0, coul + '00'); v.addColorStop(.55, coul + '10'); v.addColorStop(.85, coul + '48'); v.addColorStop(1, coul + '78'); g.fillStyle = v; g.fillRect(0, 0, T, T);
  liseres.set(cle, im); return im;
}
const voulus = new Set(), pretA = (nom, k, coul) => liseres.has(`${nom}|${((k % 24) + 24) % 24}|${coul}`);
export function modeler(g, rang, tenue, d, a, amb, vite) {      // `vite` : il tombe, on ne prépare aucun nouvel angle pour lui
  const nom = nomPerso(rang, tenue); if (!calques[nom + '_tete'] || !amb) return; const L = amb.lum, n = Math.hypot(L.src[0] * 1.6, .8), dir = [L.src[0] * 1.6 / n, -.8 / n], P = Math.PI / 12; let k = Math.round(a / P);
  if (!pretA(nom, k, L.froid)) { const v = [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6].find((q) => pretA(nom, k + q, L.froid)); if (vite) { if (v === undefined) return; k += v; } else if (v !== undefined) { const cle = `${nom}|${k}`, k0 = k; if (!voulus.has(cle)) { voulus.add(cle); plusTard(() => { voulus.delete(cle); if (calques[nom + '_tete']) modele(nom, k0 * P, dir, L.froid); }); } k += v; } }      // un angle jamais vu se prépare entre deux images ; en attendant, le voisin fait l'affaire
  const im = modele(nom, k * P, dir, L.froid), c = index.cadre * d; g.save(); g.rotate(k * P - a); g.globalAlpha = .52; g.globalCompositeOperation = 'source-atop'; g.drawImage(im, -c / 2, -c / 2, c, c); g.restore();      // le relief est préparé bras baissés : il ne se pose que sur ce qui est peint, sinon une nageoire fantôme flotte sous les bras levés
}
const chauds = new Set();
export function chaufferCalques(nom, d, vers = null) { for (const c of Object.keys(calques)) if (c.startsWith(nom + '_')) plusTard((g) => calque(vers || g, c, d)); }
const minis = new Map(), MINI = 38;      // pixels par mètre
function mini(rang, tenue) {
  const t = enTenue(tenue), nom = nomPerso(rang, t), cle = `${nom}|${t.t}|${t.y}|${t.c}`; let c = minis.get(cle); if (c || !calques[nom + '_tete']) return c; if (minis.size > 90) minis.clear();
  const d = ANIMAUX[rang].diametre * MINI; c = document.createElement('canvas'); c.width = c.height = Math.ceil(d * index.cadre); const g = c.getContext('2d'); g.translate(c.width / 2, c.width / 2); dessinerAnimal(g, rang, tenue, d, { ...etatNeutre(), humeur: 'peur', bouche: .9, bras: .75 }); minis.set(cle, c); return c;
}
export function prechauffer(rang, tenue, amb, pres = 40) {
  const t = enTenue(tenue), nom = nomPerso(rang, t), d = ANIMAUX[rang].diametre * pres, cle = `${nom}|${t.t}|${t.y}|${t.c}|${Math.round(d)}|${amb?.lum.froid}`; if (!calques[nom + '_tete'] || chauds.has(cle)) return; if (chauds.size > 60) chauds.clear(); chauds.add(cle);
  chaufferCalques(nom, d); for (const a of [t.t, t.y, t.c]) if (a && calques['acc_' + a]) plusTard((g) => accessoire(g, a, d, 0, 0, 1, 1.7)); if (t.y === 'solaires') for (const humeur of ['calme', 'joie']) plusTard((g) => reflets(g, .1, 0, 1, d, { humeur }));
  plusTard((g) => { const c = mini(rang, tenue); if (c) g.drawImage(c, 0, 0); }); plusTard((g) => ombrePortee(g, rang, tenue, d)); for (const k of [0, 1, -1, 2, -2, 3, -3, 4, -4]) plusTard((g) => modeler(g, rang, tenue, d, k * Math.PI / 12, amb));
}
export function chaufferSur(g, L) {
  if (!g.gl) return; const vus = new Set(); for (const [r, x] of L) { const t = enTenue(x), nom = nomPerso(r, t); for (const c of Object.keys(calques)) if (c.startsWith(nom + '_') || c === 'acc_' + t.t || c === 'acc_' + t.y || c === 'acc_' + t.c) vus.add(c); }
  for (const c of vus) plusTard(() => { if (calques[c] && g.canvas.isConnected) g.texture(calques[c]); });
}
export const etatNeutre = () => ({ rx: 0, ry: 0, cligne: 0, humeur: 'calme', bouche: 0, bras: 0, vent: 0, sx: 1, sy: 1, dort: false });
export function dessinerAnimal(g, rang, tenue, d, e = etatNeutre()) {
  const t = enTenue(tenue); let nom = nomPerso(rang, t); if (!calques[nom + '_tete']) { chargerPerso(nom); nom = persoDe(rang, 'copains'); if (!calques[nom + '_tete']) return; }
  const base = nom.split('@')[0], pelote = base === 'pelote', p = index.persos[base], F = ANIMAUX[rang], h = F.h * d / 2, assis = !!calques[nom + '_bas'], tete = (assis ? (e.vent || 0) * .30 - (e.rx || 0) * .045 : 0) + (e.tilt || 0);
  const autour = (x, y, a, f) => { g.save(); g.translate(x * d, y * d); g.rotate(a); g.translate(-x * d, -y * d); f(); g.restore(); };
  g.save(); g.imageSmoothingQuality = 'high'; g.translate(0, h); g.scale(e.sx, e.sy); g.translate(0, -h);
  const patte = (c) => { const s = c === 'brasG' ? -1 : 1; const q = e.bras + (s > 0 ? e.coucou || 0 : 0), O = OUVRE[base], ou = O ? ouvrir(q) : 0; if (O) { g.save(); g.translate(s * O[1] * ou * d, O[2] * ou * d); } autour(s * p.p[0], -p.p[1], -s * (q * (AMPLES[base] || (assis ? 1.02 : .9)) + (O ? O[0] * ou : 0)), () => calque(g, `${nom}_${c}`, d)); if (O) g.restore(); };
  for (const c of assis ? ASSIS : BLOC) {
    const n = `${nom}_${c}`;
    if (c === 'visage') autour(0, .06, tete, () => { g.translate((e.rx || 0) * d * .014, -(e.ry || 0) * d * .008); visage(g, p, d, e, MI_CLOS[base]); if (t.y && !pelote && !devant(t.y, p)) lunettes(g, t.y, p, d, F.l, e, base); if (t.t && !pelote) { let [x, z, k, r] = ancreTete(base, rang, t.t); if (t.t === 'couronne') { k *= .74; z += .06; } accessoire(g, t.t, d, x + .2 * k * Math.sin(r * Math.PI / 180), -z - .2 * k * Math.cos(r * Math.PI / 180), k, 1.7, r); const V = devantChapeau(base, t.t); if (V) pardessus(g, V, d, e, `${nom}_tete`); } if (!pelote && devant(t.y, p)) lunettes(g, t.y, p, d, F.l, e, base); if (t.y && POINTU[base]) pardessus(g, POINTU[base], d, e, `${nom}_tete`); });
    else if (c === 'col' && t.c && !pelote) { const [x, z, k] = ancreCou(base, rang, t.c); accessoire(g, t.c, d, x, -z, k, 1.7); if (base === 'loutre') { coeurDevant(g, `${nom}_bas`, d); g.save(); g.beginPath(); g.rect(-d, .19 * d, 2 * d, d); g.clip(); patte('brasG'); patte('brasD'); g.restore(); } }
    else if (c === 'pan' && t.c) continue;
    else if (!calques[n]) continue;
    else if (c === 'tete') autour(0, .06, tete, () => calque(g, n, d));
    else if (c === 'brasG' || c === 'brasD') patte(c);
    else if (c === 'pan') autour(-.24 * F.l, .13 * F.h, e.vent || 0, () => calque(g, n, d));
    else if (c === 'dos' && EVENTAIL[base]) { const k = 1 + EVENTAIL[base] * Math.min(1, e.bras); g.save(); g.translate(0, .20 * d); g.scale(k, k); g.translate(0, -.20 * d); calque(g, n, d); g.restore(); }
    else if (c === 'dos') autour(.10, .20, COUSUS.has(base) ? 0 : (e.vent || 0) * -.45 + e.bras * .08, () => calque(g, n, d));
    else calque(g, n, d);
  }
  g.restore();
}

export function cercle(g, x, y, r, a = 1) { if (a <= 0) return; const e = Math.max(3, r * .13); g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(-.5); g.lineCap = 'round'; g.beginPath(); g.ellipse(0, 0, r * 1.06, r * .98, 0, .15, Math.PI * 2 + .02); g.lineWidth = e * 1.9; g.strokeStyle = '#fffaf0'; g.stroke(); g.lineWidth = e; g.strokeStyle = '#d9322a'; g.setLineDash([e * 2.1, e * 1.5]); g.stroke(); g.restore(); }
export const calme = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };      // le téléphone demande de réduire les animations : l'écran ne tremble plus
const lerp = (a, b, t) => a + (b - a) * t, borne = (v, a, b) => Math.max(a, Math.min(b, v)), alea = (a, b) => a + Math.random() * (b - a);
export class Scene {
  constructor(canvas, fond) { this.c = canvas; this.g = contexte(canvas); this.fond = fond; this.dt = 0; this.parts = []; this.vus = new Map(); this.zoom = 1; this.t = 0; this.secousse = 0; this.cam = { x: 0, y: 0, z: 1, loin: 0 }; this.ambiants = []; this.nageurs = []; this.but = 165; this.mesurer(); }
  mesurer() {
    let l = this.c.clientWidth || innerWidth, h = this.c.clientHeight || innerHeight; if (!l || !h) { if (this.l) return; l = 390; h = 844; } this.dpr = Math.min(this.dprMax || 2.5, devicePixelRatio || 1); if (l * this.dpr > 1300) this.dpr = 1300 / l; this.l = l; this.h = h; this.haut = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--haut')) || 0;
    this.c.width = Math.round(l * this.dpr); this.c.height = Math.round(h * this.dpr); this.efface = true; this.base = Math.min(l / LARGEUR_VUE, h / (this.vueH || 15.2)); this.yEau = h * (this.niveauEau || .745); this.yH = this.yEau - 2.45 * this.base;
  }
  async carte(id) {
    const vieux = [this.banquise, ...(this.fond.rangs || [])], [ban] = await Promise.all([image(`cartes/${id}_banquise.webp`), this.fond.carte(id)]); this.banquise = ban; for (const x of vieux) if (x !== ban && !this.fond.rangs?.includes(x)) this.g.jeter?.(x);      // 10 Mo par monde quitté, sinon gardés une minute
    this.amb = AMBIANCE[id]; this.idCarte = id; this.ambiants = [];
    const n = { neige: 46, braises: 40, poussiere: 30, petales: 16, sakura: 34, bonbons: 26, flocons: 44, lucioles: 30 }[this.amb.part] || 0;
    for (let i = 0; i < n; i++) this.ambiants.push({ x: Math.random(), y: Math.random(), z: Math.random(), p: Math.random() * 9 });
  }
  vider(suite) { this.remous = null; const v = this.houle || 0; this.houle = Math.min(v, 1 - v, .25); this.parts = []; this.nageurs = suite ? this.nageurs.filter((n) => n.t > 0) : []; this.nageurs.forEach((n, i) => { n.plonge = -(i * .37 % 1) * .10; }); this.vus.clear(); this.secousse = 0; this.fixe = false; Object.assign(this.cam, { x: 0, y: 0, z: 1, loin: 0 }); }
  get s() { return this.base * this.zoom; }
  X(x) { return this.l / 2 + x * this.s; }
  Y(y) { return this.yEau - y * this.s; }
  get milieu() { return this.cam.y + (this.yEau - this.h / 2) / this.s; }
  visible(y, marge = 2.5) { return Math.abs(this.recul(0, y).y - this.milieu) < this.h / 2 / this.s / this.cam.z + marge; }
  recul(x, y) {
    const c = this.cam, e = c.loin; if (!e) return { x, y, k: 1, a: 0 }; const d = c.cime - y, k = 1 / Math.max(1, 1 + c.fuite * e * d), v = c.cime / (1 + c.fuite * e * c.cime), u = Math.max(0, 1 - d * k / v);
    return { x: lerp(x, c.x + (x - c.pied) * k * c.serre + c.base + c.courbe * u * u, e), y: c.cime - d * k, k, a: -Math.atan(2 * c.courbe * u / v) * e };
  }
  auLoin(x, y, f) { if (!this.cam.loin) return f(); const g = this.g, p = this.recul(x, y); g.save(); g.translate(this.X(p.x), this.Y(p.y)); g.scale(p.k, p.k); g.translate(-this.X(x), -this.Y(y)); f(); g.restore(); }

  etatDe(id) { let e = this.vus.get(id); if (!e) { e = { ...etatNeutre(), id, sv: 0, s: 0, prochain: alea(.6, 4), phase: alea(0, 9), joie: 0, peur: 0, retard: [] }; this.vus.set(id, e); } return e; }
  vivre(e, a, dt, { cible, danger = 0, pente = 0, moi = false } = {}) {
    for (const r of e.retard) { r.t -= dt; if (r.t <= 0) { if (r.s) { e.tient = { t: r.d, s: r.s, v: r.v }; e.plisse = true; } else e.sv += r.f; if (r.joie) e.joie = Math.max(e.joie, r.joie); if (r.ola) e.ola = r.ola; } } if (e.retard.length) e.retard = e.retard.filter((r) => r.t > 0);
    const n = e.tient ? 0 : Math.max(1, Math.ceil(dt / .012)), q = dt / n; if (e.tient) { const w = e.tient; e.s += (w.s - e.s) * (1 - Math.exp(-dt * 75)); e.sv = 0; if ((w.t -= dt) <= 0) { e.tient = null; e.sv = -w.s * w.v; } } for (let i = 0; i < n; i++) { e.sv += (-e.s * 420 - e.sv * 15.5) * q; e.s += e.sv * q; } e.s = borne(e.s, -.20, .30); e.sy = 1 - e.s; e.sx = 1 + e.s * .72;
    e.joie = Math.max(0, e.joie - dt); e.peur = Math.max(0, e.peur - dt); e.choc = Math.max(0, (e.choc || 0) - dt);
    const peur = danger > .78 || e.peur > 0; e.humeur = peur ? 'peur' : e.joie > 0 || e.choc > 0 ? 'joie' : danger > .42 ? 'inquiet' : 'calme';
    e.prochain -= dt; if (e.prochain < 0) e.prochain = Math.random() < .2 ? .22 : alea(1.4, 4.8); e.cligne = e.prochain < .13 ? Math.sin(e.prochain / .13 * Math.PI) : 0; if (e.plisse) { if (!e.tient && e.s < .03) e.plisse = false; else e.cligne = Math.max(e.cligne, Math.min(1, e.s * 9)); }
    let rx = 0, ry = 0; if (cible) { const dx = cible.x - a.x, dy = cible.y - a.y, m = Math.hypot(dx, dy) || 1, c = Math.cos(-a.a), z = Math.sin(-a.a); rx = (dx * c - dy * z) / m; ry = (dx * z + dy * c) / m; }
    e.rx = lerp(e.rx, rx, Math.min(1, dt * 9)); e.ry = lerp(e.ry, ry, Math.min(1, dt * 9));
    const agit = peur ? 1 : e.joie > 0 ? .8 : danger * .7 + .06; e.phase += dt * (3 + agit * 19); e.bras = lerp(e.bras, Math.sin(e.phase) * agit * .42 + agit * .55, Math.min(1, dt * 15)); e.vent = Math.sin(this.t * 2.6 + e.id) * .08 - pente * .35;
    if (e.ola > 0) { e.ola = Math.max(0, e.ola - dt * 2.6); e.bras = Math.max(e.bras, Math.sin(Math.min(1, e.ola * 1.15) * Math.PI * .62) * 1.25); }
    e.manieT = (e.manieT ?? alea(1.5, 7)) - dt; if (e.manieT < 0) { if (e.manie) { e.manie = 0; e.manieT = alea(3, 9); } else { e.manie = 1 + (Math.random() * 2 | 0); e.manieT = alea(.9, 1.7); e.manieS = Math.random() < .5 ? -1 : 1; } }
    const zen = e.humeur === 'calme'; e.tilt = lerp(e.tilt || 0, zen && e.manie === 1 ? e.manieS * .15 : pente * -.25, Math.min(1, dt * 7)); e.coucou = lerp(e.coucou || 0, zen && e.manie === 2 ? .95 + Math.sin(this.t * 13) * .35 : 0, Math.min(1, dt * 12));
    e.bouche = lerp(e.bouche, e.joie > 0 ? .8 : zen && e.manie === 2 ? .6 : peur ? .9 : 0, Math.min(1, dt * 14));
  }
  onde(ids, force, joie = 0) { ids.forEach((id, i) => { const e = this.etatDe(id); e.retard.push({ t: i * .036, f: force * .84 ** i, joie: joie && i < 9 ? joie : 0 }); }); }

  impact(ids, s, tenu, joie, { vague: [pas, reste], rebond }, poids = 1) { ids.forEach((id, i) => this.etatDe(id).retard.push({ t: i * pas, f: 0, s: Math.max(.012, Math.min(.30, s * (i ? poids : 1) * reste ** i)), d: tenu * (i ? .7 : 1), v: rebond, joie: joie && i < 9 ? joie : 0 })); }

  part(p) { if (this.parts.length < 420) this.parts.push({ vx: 0, vy: 0, g: 0, r: .08, vie: 1, t: 0, a: 0, va: 0, f: .98, ...p }); }
  flocons(x, y, n, force = 1) { for (let i = 0; i < n; i++) this.part({ k: 'duvet', x: x + alea(-.5, .5) * force, y: y + alea(0, .12), vx: alea(-2.6, 2.6) * force, vy: alea(.3, 2.2) * force, g: 3.5, r: alea(.05, .15), vie: alea(.4, .9), coul: this.amb.lave ? '#c9a090' : '#fff', f: .94 }); }
  parfait(x, y, large, serie) {
    const n = Math.min(serie, 8), c = ['#ffe27a', '#ffd84a', '#ffb04a', '#ff8fa8', '#ff7fd0', '#c79bff', '#8fd0ff', '#8ff0c8'][Math.min(7, serie - 1)];
    this.part({ k: 'anneau', x, y, r: large * .5, r2: large * (1.05 + n * .07), vie: .42 + n * .015, coul: '#fff' }); this.part({ k: 'anneau', x, y, r: large * .42, r2: large * (.86 + n * .07), vie: .5, coul: c, delai: .05 });
    for (let i = 0; i < 7 + n; i++) { const s = i % 2 ? 1 : -1, v = alea(1.4, 3.6 + n * .3); this.part({ k: i % 3 ? 'duvet' : 'etoile', x: x + s * large * alea(.25, .5), y: y + alea(-.1, .2), vx: s * v, vy: alea(.6, 3), g: 3.2, r: alea(.05, .11) * (i % 3 ? 1 : 1.5), vie: alea(.45, .9), va: alea(-5, 5), f: .94, coul: i % 3 ? '#fffdf5' : c }); }
  }
  plouf(x, f = 1) {
    const c = this.amb.lave ? '#ffb347' : '#eafcff'; for (let i = 0; i < 34 * f; i++) { const a = alea(-1, 1); this.part({ k: 'goutte', x: x + a * .5 * f, y: .05, vx: a * 3.4 * f, vy: alea(3, 9.5) * Math.sqrt(f) * (1 - Math.abs(a) * .45), g: 17, r: alea(.05, .16) * f ** .5, vie: alea(.7, 1.3), coul: c, f: .995 }); }
    for (let i = 0; i < (f < .5 ? 1 : 3); i++) this.part({ k: 'rond', x, y: 0, r: .3 * f, r2: (1.5 + i * .8) * f, vie: .9 + i * .3, coul: c, delai: i * .12 }); if (f >= .5) for (let i = 0; i < 16 * f; i++) this.part({ k: 'bulle', x: x + alea(-.8, .8) * f, y: alea(-2.2, -.4) * f, vy: alea(.6, 1.7), r: alea(.04, .14), vie: alea(.8, 1.8), coul: '#dff8ff', f: 1 }); this.secousse = Math.max(this.secousse, .12 * f);
  }
  pluie(n, x, y) { const C = ['#ffd84a', '#ff8fa8', '#8fd0ff', '#8ff0a8', '#c79bff', '#fffaf0']; for (let i = 0; i < n; i++) this.part({ k: i % 4 ? 'papier' : 'etoile', x: x + alea(-2.6, 2.6), y: y + alea(-.5, 1.6), vx: alea(-1.6, 1.6), vy: alea(.5, 4), g: 7, r: i % 4 ? alea(.07, .13) : alea(.09, .17), vie: alea(.9, 1.7), va: alea(-7, 7), a: alea(0, 6), coul: C[i % 6], f: .98 }); }
  confettis() { for (let i = 0; i < 90; i++) this.part({ k: 'papier', x: this.cam.x + alea(-5, 5), y: this.cam.y + alea(9, 17), vx: alea(-1, 1), vy: alea(-3, 0), g: 2.2, r: alea(.09, .17), vie: alea(2, 4), va: alea(-8, 8), a: alea(0, 6), coul: ['#ff5d5d', '#ffc93a', '#4fc3ff', '#6fdc8c', '#fff'][i % 5], f: .985 }); }

  nager(rang, tenue, x, ampleur = 1) { if (this.nageurs.length > 8) return; const pris = this.nageurs.map((n) => n.but); let but = borne(x, -3.4, 3.4), k = 0; while (pris.some((p) => Math.abs(p - but) < 1.05) && k++ < 24) but = -3.5 + ((but + 3.5 + 1.31) % 7); this.nageurs.push({ rang, tenue, ampleur, t: -alea(.15, .6), x: borne(x, -4, 4), but, p: alea(0, 6) }); }
  dessinerNageurs(dt) {
    if (this.nageurs.some((n) => n.plonge > .44)) this.nageurs = this.nageurs.filter((n) => !(n.plonge > .44));      // on rejoue : ils plongent au lieu de disparaître
    const g = this.g; for (const n of [...this.nageurs].sort((a, b) => b.rang - a.rang)) {
      n.t += dt; if (n.t < 0) continue; const k = Math.min(1, n.t / .45), d = Math.min(1.75, ANIMAUX[n.rang].diametre * .86), x = lerp(n.x, n.but, 1 - Math.exp(-n.t * 2)), y = lerp(-1.6, .12 + Math.sin(this.t * 3 + n.p) * .07, 1 - (1 - k) ** 3) + Math.max(0, Math.sin(Math.min(1, n.t / .7) * Math.PI)) * .5 + (this.remous ? Math.sin(borne((this.t - this.remous.t - Math.abs(n.but - this.remous.x) * .07) / .62, 0, 1) * Math.PI) * 1.15 : 0) - (n.plonge === undefined ? 0 : Math.max(0, n.plonge += dt) ** 2 * 48), a = Math.sin(this.t * 2.2 + n.p) * .10, R = d * .62;
      const anneau = (av) => { g.save(); g.lineCap = 'butt'; g.translate(this.X(x), this.Y(y + d * .02)); g.rotate(a); g.scale(1, .36); for (let i = 0; i < 8; i++) { const m = (i + .5) * Math.PI / 4; if ((Math.sin(m) > 0) !== av) continue; g.beginPath(); g.arc(0, 0, R * this.s, i * Math.PI / 4, (i + 1) * Math.PI / 4 + .02); g.lineWidth = d * .34 * this.s; g.strokeStyle = i % 2 ? '#fffaf0' : '#f0523f'; g.stroke(); } g.restore(); };
      anneau(false); g.save(); g.translate(this.X(x), this.Y(y + d * .30)); g.rotate(a); dessinerAnimal(g, n.rang, n.tenue, d * this.s, { ...etatNeutre(), sy: 1 - (n.plop || 0) * .28, sx: (1 + (n.plop || 0) * .16) * n.ampleur, humeur: n.neige ? 'inquiet' : n.t > .9 ? 'joie' : 'calme', bouche: n.neige ? .2 : .7, bras: .5 + Math.sin(this.t * 9 + n.p) * .45, vent: a, cligne: n.neige ? Math.max(0, Math.sin(this.t * 9)) : 0 }); if (n.neige) this.bonnet(-ANIMAUX[n.rang].h * d * .47 * this.s * (1 - (n.plop || 0) * .28), ANIMAUX[n.rang].l * d * .20 * this.s); if (n.plop) n.plop = Math.max(0, n.plop - dt * 5); g.restore(); anneau(true);

    }
  }

  bouleDeNeige(x, y, r, { t = 0, trace = [], vise = 0, ratee = false } = {}) {
    const g = this.g, bleu = '#12305f'; g.fillStyle = '#eaf6ff'; for (let i = trace.length - 1; i > 0; i--) { const [a, b, e] = trace[i]; g.globalAlpha = .20 * (1 - i / 14); g.beginPath(); g.arc(a, b, r * e * (1 - i / 15) * .80, 0, 7); g.fill(); }
    g.globalAlpha = 1; g.save(); g.translate(x, y); g.rotate(Math.sin(t * 7) * .10); g.fillStyle = 'rgba(8,20,64,.34)'; g.beginPath(); g.arc(r * .10, r * .24, r * 1.02, 0, 7); g.fill();
    const bord = (q) => { g.beginPath(); for (let i = 0; i <= 11; i++) { const a = i * Math.PI * 2 / 11 + .3, k = q * (1 + .035 * Math.sin(i * 2.3)), b = a - Math.PI / 11, m = q * 1.055; if (i) g.quadraticCurveTo(Math.cos(b) * m, Math.sin(b) * m, Math.cos(a) * k, Math.sin(a) * k); else g.moveTo(Math.cos(a) * k, Math.sin(a) * k); } g.closePath(); };
    g.fillStyle = '#6f9ed0'; bord(r * 1.03); g.fill(); const d = g.createRadialGradient(-r * .32, -r * .42, r * .08, 0, 0, r); d.addColorStop(0, '#ffffff'); d.addColorStop(.55, '#e4f2ff'); d.addColorStop(1, '#a5caec'); g.fillStyle = d; bord(r * .95); g.fill();
    g.strokeStyle = 'rgba(110,160,212,.55)'; g.lineWidth = r * .055; g.lineCap = 'round'; for (const [a, b, q, u] of [[-.50, -.52, .16, 3.6], [.58, -.40, .13, 5.2], [-.62, .38, .14, 1.2], [.50, .52, .16, .3], [.02, -.74, .11, 4]]) { g.beginPath(); g.arc(a * r, b * r, q * r, u, u + 2.2); g.stroke(); }
    const vx = vise * r * .10, vy = ratee ? -r * .06 : r * .08; g.save(); g.translate(vx, vy); g.fillStyle = 'rgba(255,120,130,.42)'; for (const c of [-1, 1]) { g.beginPath(); g.ellipse(c * r * .56, r * .16, r * .15, r * .10, 0, 0, 7); g.fill(); }
    for (const c of [-1, 1]) { g.fillStyle = '#171a26'; g.beginPath(); g.arc(c * r * .32, -r * .04, r * (ratee ? .165 : .145), 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(c * r * .32 - r * .045, -r * .09, r * .048, 0, 7); g.fill(); g.strokeStyle = bleu; g.lineWidth = r * .105; g.beginPath(); if (ratee) { g.moveTo(c * r * .46, -r * .34); g.lineTo(c * r * .20, -r * .40); } else { g.moveTo(c * r * .54, -r * .36); g.lineTo(c * r * .15, -r * .19); } g.stroke(); }
    g.strokeStyle = bleu; g.lineWidth = r * .085; g.beginPath(); if (ratee) { g.fillStyle = bleu; g.ellipse(0, r * .33, r * .09, r * .12, 0, 0, 7); g.fill(); } else { g.arc(0, r * .44, r * .17, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); } g.restore(); g.restore();
  }
  bonnet(y, l, k = 1) { const g = this.g; g.save(); g.globalAlpha = Math.min(1, k * 3); for (const [coul, dy] of [['rgba(60,100,160,.30)', l * .16], ['#ffffff', 0]]) { g.fillStyle = coul; g.beginPath(); for (const [x, q, e] of [[-.75, .02, .55], [0, -.30, .78], [.75, .02, .55], [-.35, .10, .5], [.35, .10, .5]]) { g.moveTo(x * l + e * l, y + q * l + dy); g.arc(x * l, y + q * l + dy, e * l, 0, 7); } g.fill(); } g.restore(); }

  maj(dt) {
    this.t += dt; this.dt = dt; this.secousse *= Math.exp(-dt * 7); this.houle = Math.max(0, (this.houle || 0) - dt / 1.5);
    for (const p of this.parts) { if (p.delai > 0) { p.delai -= dt; continue; } p.t += dt; const f = p.f ** (dt * 60); p.vx *= f; p.vy = p.vy * f - p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; if (p.k === 'goutte' && p.y < 0 && p.vy < 0) p.t = p.vie; if (p.k === 'bulle' && p.y > -.05) p.t = p.vie; }
    this.parts = this.parts.filter((p) => p.t < p.vie);
  }
  dessinerFond(balance = 0) {
    const l = this.l, h = this.h, f = this.fixe, z = f ? 1 : this.zoom * this.cam.z, yE = f ? this.yEau : h / 2 + (this.yEau - h / 2) * this.cam.z; this.yH = yE - 2.45 * this.base * (.55 + .45 * z); this.dtF = (this.dtF || 0) + this.dt; this.saute = !!this.demi && (this.pair = !this.pair) && !this.efface; if (this.saute) return; const dt = this.dtF, c = this.cam; this.dtF = 0; this.fond.loin = c.loin ? { e: c.loin, mer: this.ecranY(0), cime: this.ecranY(c.cime), haut: c.cime, arc: this.ecranY(this.arc), lune: this.ecranY(this.but) } : null;
    if (f) return this.fond.dessiner(this.t, dt, l, h, this.yH, yE, 1, 0, f.y * this.s, this.s, f.y + (this.yEau - h / 2) / this.s, this.but, this.arc);
    this.fond.dessiner(this.t, dt, l, h, this.yH, yE, .72 + .28 * z, borne(balance * -.03 + this.cam.x * .006, -.045, .045), this.cam.y * this.s * this.cam.z, this.s, this.milieu, this.but, this.arc, this.cam.y * this.s);
  }
  ecranY(y) { const h = this.h / 2, Y = this.yEau - (this.recul(0, y).y - this.cam.y) * this.s; return h + (Y - h) * this.cam.z; }
  get pres() { return this.s * this.dpr * this.cam.z; }      // pixels de l'écran par mètre
  effacer() { const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, this.c.width, this.c.height); avancer(g, this.demi && !this.pair && !this.efface ? null : this.fond.g); }      // toucher la toile du fond une image où il n'est pas redessiné l'effacerait : un éclair noir
  debut() {
    const g = this.g, d = this.dpr; g.setTransform(d, 0, 0, d, 0, 0); const S = calme.matches ? 0 : this.secousse * this.s, sx = S * Math.sin(this.t * 61), sy = S * Math.cos(this.t * 53); g.translate(this.l / 2 + sx, this.h / 2 + sy); g.scale(this.cam.z, this.cam.z); g.translate(-this.l / 2 - this.cam.x * this.s, -this.h / 2 + this.cam.y * this.s);
  }
  ecran(f) { const g = this.g; g.save(); g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); f(g); g.restore(); }
  glace(phi, bob = 0, x = 0) { const k = borne((Math.abs(phi) - 1.1) / 1.2, 0, 1); if (!k) return this.morceau(phi, bob, x); const g = this.g, y = this.Y(0) + 6; for (const sous of [0, 1]) { g.save(); g.beginPath(); g.rect(-999, sous ? y : -4000, this.l + 1998, sous ? 4000 : 4000 + y); g.clip(); if (sous) g.globalAlpha = 1 - .72 * k; this.morceau(phi, bob, x); g.restore(); } }
  morceau(phi, bob, x) { if (this.banquise && this.visible(0, 6)) this.auLoin(x, 0, () => this.bloc(phi, bob, x)); }
  bloc(phi, bob, x) { const g = this.g, s = this.s; g.save(); g.translate(this.X(x), this.Y(GLACE.pivot + bob + 2.3 * Math.max(0, Math.abs(phi) - .4) / 2.74)); g.rotate(phi); const L = GLACE.demiLargeur / 3.95, w = 9 * s * L, h = 7 * s, haut = (GLACE.surface - GLACE.pivot) * s; g.drawImage(this.banquise, -w / 2, -haut - .75 * s, w, h); g.restore(); }
  petit(rang, tenue, x, y, a, k, large = 1) { const g = this.g, c = mini(rang, tenue); if (!c) return; const q = c.width / MINI * k * this.s; g.save(); g.translate(this.X(x), this.Y(y)); g.rotate(-a); g.drawImage(c, -q * large / 2, -q / 2, q * large, q); g.restore(); }
  animal(a, e) {
    const g = this.g, d = ANIMAUX[a.rang].diametre * (a.e ?? 1) * this.s; g.save(); g.translate(this.X(a.x), this.Y(a.y)); g.rotate(-a.a); if (a.ampleur) g.scale(a.ampleur, 1 + (a.ampleur - 1) * .25); if (!a.libre) { g.save(); g.rotate(a.a); g.translate(d * .035, d * .075); g.rotate(-a.a); ombrePortee(g, a.rang, a.tenue, d * 1.04); g.restore(); }
    e.a = a.a; dessinerAnimal(g, a.rang, a.tenue, d, e); if (e.sx !== 1 || e.sy !== 1) { const b = ANIMAUX[a.rang].h * d / 2; g.translate(0, b); g.scale(e.sx, e.sy); g.translate(0, -b); } g.rotate(a.a); modeler(g, a.rang, a.tenue, d, a.a, this.amb, a.vite); g.restore();
  }
  lueur(x, y, r, k) {
    if (!this.lum) { const c = this.lum = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), o = g.createRadialGradient(64, 64, 6, 64, 64, 64); o.addColorStop(0, 'rgba(255,240,170,.95)'); o.addColorStop(.45, 'rgba(255,205,90,.42)'); o.addColorStop(1, 'rgba(255,190,80,0)'); g.fillStyle = o; g.fillRect(0, 0, 128, 128); }
    const g = this.g, q = r * this.s; g.save(); g.globalAlpha = Math.min(1, k); g.drawImage(this.lum, this.X(x) - q, this.Y(y) - q, 2 * q, 2 * q); g.restore();
  }
  halo(x, y, d, rare) {
    const g = this.g, r = d * this.s * (1 + .03 * Math.sin(this.t * 6)), C = [0, ['#fff4d2', '#ffd45c'], ['#ffd45c', '#ff9d3a'], ['#ffb4ea', '#8f6bff']][rare], q = rare === 3 ? 12 : 14; g.save(); g.translate(this.X(x), this.Y(y));
    [[1.16, .90, C[1], this.t * .45], [1.0, .80, C[0], -this.t * .30]].forEach(([R1, R2, c, a0], j) => { g.beginPath(); for (let i = 0; i < q * 2; i++) { const a = a0 + i * Math.PI / q, z = r * (i % 2 ? R2 : R1); g.lineTo(Math.cos(a) * z, Math.sin(a) * z); } g.closePath(); g.save(); g.translate(0, r * .05); g.fillStyle = 'rgba(10,20,64,.30)'; g.fill(); g.restore(); g.fillStyle = c; g.fill(); g.lineWidth = 1.4; g.strokeStyle = 'rgba(255,255,255,.65)'; g.stroke(); });
    g.restore();
  }
  coeur(x, y, r, coul, a = 0) { const g = this.g; g.save(); g.translate(this.X(x), this.Y(y)); g.rotate(a); g.scale(r * this.s, r * this.s); g.beginPath(); g.moveTo(0, .9); g.bezierCurveTo(-1.5, -.1, -.9, -1.1, 0, -.35); g.bezierCurveTo(.9, -1.1, 1.5, -.1, 0, .9); g.fillStyle = coul; g.fill(); g.restore(); }
  astre(x, y, r, coul, a = 0, k = 1) { const g = this.g, q = r * this.s * Math.min(1, .3 + .7 * k); g.save(); g.globalAlpha = Math.min(1, k * 2.5); g.translate(this.X(x), this.Y(y)); g.rotate(a); g.beginPath(); for (let i = 0; i < 10; i++) { const b = i * Math.PI / 5, z = i % 2 ? q * .50 : q; g.lineTo(Math.sin(b) * z, -Math.cos(b) * z); } g.closePath(); g.lineJoin = 'round'; g.lineWidth = q * .42; g.strokeStyle = '#12305f'; g.stroke(); g.lineWidth = q * .16; g.strokeStyle = coul; g.stroke(); g.fillStyle = coul; g.fill(); g.restore(); }
  ombrelle(x, y, r, a = 0, k = 1) {
    const g = this.g, R = r * this.s, C = ['#8f6bff', '#fff4dc', '#ff6f9f', '#fff4dc', '#8f6bff']; g.save(); g.globalAlpha = k; g.translate(this.X(x), this.Y(y)); g.rotate(-a); g.lineCap = 'round'; g.strokeStyle = '#7a4a2c'; g.lineWidth = R * .07; g.beginPath(); g.moveTo(0, R * .35); g.lineTo(0, -R * .9); g.stroke();
    g.translate(0, -R * .30); const bord = (n) => -R + 2 * R * n / 5, dome = () => { g.beginPath(); g.moveTo(-R, 0); g.bezierCurveTo(-R * .92, -R * .95, R * .92, -R * .95, R, 0); for (let i = 5; i > 0; i--) g.quadraticCurveTo((bord(i) + bord(i - 1)) / 2, -R * .20, bord(i - 1), 0); g.closePath(); };
    g.save(); g.translate(0, R * .07); dome(); g.fillStyle = 'rgba(10,20,64,.30)'; g.fill(); g.restore(); g.save(); dome(); g.clip(); for (let i = 0; i < 5; i++) { g.fillStyle = C[i]; g.beginPath(); g.moveTo(0, -R * .75); g.quadraticCurveTo(bord(i) * .95, -R * .62, bord(i), R * .1); g.lineTo(bord(i + 1), R * .1); g.quadraticCurveTo(bord(i + 1) * .95, -R * .62, 0, -R * .75); g.fill(); }
    const o = g.createLinearGradient(-R, 0, R, 0); o.addColorStop(0, 'rgba(255,255,255,.28)'); o.addColorStop(.45, 'rgba(255,255,255,0)'); o.addColorStop(1, 'rgba(30,10,80,.30)'); g.fillStyle = o; g.fillRect(-R, -R, 2 * R, 1.2 * R); g.restore(); dome(); g.lineWidth = Math.max(1.2, R * .035); g.strokeStyle = 'rgba(255,255,255,.75)'; g.setLineDash([R * .09, R * .07]); g.stroke(); g.setLineDash([]); g.fillStyle = '#ffd84a'; g.beginPath(); g.arc(0, -R * .74, R * .09, 0, 7); g.fill(); g.restore();
  }
  sousMenu(y, demi) { if (this.t > (this.lireMenu || 0)) { this.lireMenu = this.t + 1; const b = document.querySelector('.hud .rondBt'); if (b) this.basMenu = b.getBoundingClientRect().bottom - this.c.getBoundingClientRect().top; } return borne((this.ecranY(y) - demi - (this.basMenu || 70)) / 26, 0, 1); }
  ruban(y, k = 1, pres = 0, casse = 0, xc = 0) {
    if (!this.visible(y, 4)) return; if (!casse && !this.cam.loin) k *= this.sousMenu(y, .45 * this.s); k *= borne((1 - casse) * 2.5, 0, 1); if (k <= 0) return; y = this.recul(0, y).y; const g = this.g, s = this.s, demi = this.l / 2 / s / this.cam.z + .4, x0 = this.cam.x - demi, x1 = this.cam.x + demi, H = .33 * s, n = 16;
    const moitie = (a, b, sens) => {      // de a, accroché au bord, à b, libre
      const L = (b - a) * s, V = []; for (let i = 0; i <= n; i++) { const u = i / n; V.push([L * u, Math.sin(u * 8 - this.t * (2.6 + pres * 6 + casse * 14)) * s * (casse ? .05 + .5 * casse * u : .04 + pres * .055) * (casse ? 1 : Math.sin(u * Math.PI) + .15) + (casse ? 0 : Math.sin(u * Math.PI) * .16 * s)]); }
      const corps = (h, d) => { g.beginPath(); V.forEach(([x, v], i) => (i ? g.lineTo(x, v - h + d) : g.moveTo(x, v - h + d))); if (casse) g.lineTo(L - sens * H * .7, V[n][1] + d); for (let i = n; i >= 0; i--) g.lineTo(V[i][0], V[i][1] + h + d); g.closePath(); g.fill(); };
      g.save(); g.globalAlpha = k; g.translate(this.X(a), this.Y(y) + casse ** 1.6 * 2.2 * s); g.rotate(sens * casse ** 1.1 * 1.15); g.fillStyle = 'rgba(8,16,60,.30)'; corps(H, .12 * s); g.fillStyle = '#b82c18'; corps(H, .045 * s); g.fillStyle = '#e5432a'; corps(H, 0);
      g.strokeStyle = 'rgba(255,240,214,.9)'; g.lineWidth = Math.max(1.4, .04 * s); g.lineCap = 'round'; g.setLineDash([.14 * s, .12 * s]); for (const h of [-.72, .72]) { g.beginPath(); V.forEach(([x, v], i) => (i ? g.lineTo(x, v + h * H) : g.moveTo(x, v + h * H))); g.stroke(); } g.setLineDash([]);
      g.fillStyle = '#ffd84a'; for (const u of casse ? [.35, .75] : [.14, .32, .5, .68, .86]) { const i = Math.round(u * n), q = H * (u === .5 ? .92 : .56), a = Math.sin(this.t * 2 + i) * .12; g.beginPath(); for (let j = 0; j < 10; j++) { const w = a + j * Math.PI / 5, z = j % 2 ? q * .5 : q; g.lineTo(V[i][0] + Math.sin(w) * z, V[i][1] - Math.cos(w) * z); } g.closePath(); g.fill(); } g.restore();
    };
    if (casse) { const c = borne(xc, x0 + 1.5, x1 - 1.5); moitie(x0, c, 1); moitie(x1, c, -1); } else moitie(x0, x1, 1);
  }
  ambiance(force = 1) {
    if (force <= .02) return; const g = this.g, l = this.l, h = this.h, t = this.t, k = this.amb?.part; if (!k) return; g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); const yE = Math.min(h, this.ecranY(0));
    for (const p of force < 1 ? this.ambiants.slice(0, Math.ceil(this.ambiants.length * force)) : this.ambiants) { const z = .35 + p.z * .65;
      if (k === 'neige') { const y = ((p.y + t * .035 * (.5 + z)) % 1) * yE, x = ((p.x + Math.sin(t * .5 + p.p) * .03 + t * .008) % 1) * l; g.globalAlpha = .75 * z * borne((yE - y) / 60, 0, 1); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 1 + 2.3 * z * z, 0, 7); g.fill(); }
      else if (k === 'braises') { const q = (p.y + t * .06 * (.5 + z)) % 1, x = ((p.x + Math.sin(t * .9 + p.p) * .05) % 1 + 1) % 1 * l, y = yE * (1 - q); g.globalAlpha = (1 - q) * (.6 + .4 * Math.sin(t * 7 + p.p)); g.fillStyle = p.z > .5 ? '#ffb03a' : '#ff6a1e'; g.beginPath(); g.arc(x, y, .8 + 2 * z, 0, 7); g.fill(); }
      else if (k === 'poussiere') { const x = ((p.x + t * .006 * z) % 1) * l, y = (p.y + Math.sin(t * .3 + p.p) * .02) * yE; g.globalAlpha = .35 + .45 * Math.sin(t * 1.6 + p.p * 3); if (g.globalAlpha <= 0) continue; g.fillStyle = this.amb.poudre || '#f3dcff'; g.beginPath(); g.arc(x, y, .8 + 1.6 * z, 0, 7); g.fill(); }
      else if (k === 'petales') { const y = ((p.y + t * .03 * (.6 + z)) % 1) * yE, x = ((p.x + t * .02 + Math.sin(t + p.p) * .03) % 1) * l; g.save(); g.translate(x, y); g.rotate(t * 1.4 + p.p); g.globalAlpha = .85 * borne((yE - y) / 60, 0, 1); g.fillStyle = p.z > .5 ? '#ff9fc4' : '#ffe08a'; g.beginPath(); g.ellipse(0, 0, 3 + 3 * z, (2 + z) * Math.abs(Math.cos(t * 2 + p.p)) + .6, 0, 0, 7); g.fill(); g.restore(); }
      else if (k === 'sakura') voler(g, p, t, l, yE);
      else if (k === 'bonbons') saupoudrer(g, p, t, l, yE);
      else if (k === 'flocons') neiger(g, p, t, l, yE);
      else if (k === 'lucioles') luire(g, p, t, l, yE);
      else if (k === 'mouettes') { const x = ((p.x + t * .022 * (.6 + z)) % 1.3 - .15) * l, y = (.16 + p.y * .26) * h + Math.sin(t * .7 + p.p) * 8, b = Math.sin(t * 5 * (1.2 - z * .4) + p.p) * .5 + .15, q = 7 + 10 * z; g.globalAlpha = .9; g.strokeStyle = '#fff'; g.lineWidth = 1.6 + z; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - q, y - q * b); g.quadraticCurveTo(x - q * .4, y - q * .45, x, y); g.quadraticCurveTo(x + q * .4, y - q * .45, x + q, y - q * b); g.stroke(); } }
    if (k === 'sakura') bourrasque(g, t, l, h, force);
    g.globalAlpha = 1;
  }
  eau() {
    if (this.ecranY(0) > this.h + 3 * this.s) { this.ecran((g) => eclairer(g, this.amb, this.l, this.h, Math.min(this.h * .8, this.yH + this.cam.y * this.s * .5))); return; }
    const g = this.g, l = this.l, s = this.s, a = this.amb, m = l * Math.max(.7, .5 / this.cam.z), p = this.recul(0, 0), v = Math.max(.3, p.k), yE = this.Y(p.y), c = (h, k) => h + Math.round(k * 255).toString(16).padStart(2, '0'), d = g.createLinearGradient(0, yE, 0, yE + 6.5 * s);
    g.save(); g.globalCompositeOperation = 'source-atop'; const V = a.voile || (a.lave ? [.45, .62, .80] : [.22, .42, .80]); d.addColorStop(0, c(a.sous[0], V[0])); d.addColorStop(.5, c(a.sous[0], V[1])); d.addColorStop(1, c(a.sous[1], V[2])); g.fillStyle = d; g.fillRect(-m, yE, l + 2 * m, this.h + m); g.restore();
    g.save(); g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); eclairer(g, a, l, this.h, Math.min(this.h * .8, this.yH + this.cam.y * this.s * .5)); g.restore();
    const H = Math.sin(Math.PI * this.houle); if (H > .01) this.fond.vagues(g, this.t * 2.2, -m, l + m, yE - H * 1.5 * s, 6.2 * s, l, this.houleSens || 1, Math.min(1, H * 1.6), 2, 3.2);
    this.fond.vagues(g, this.t * (1 + H * .02), -m, l + m, yE + .04 * s - H * .55 * s, 4.4 * s * v, l, 1, 1, 3, 1.4 * v + H * 2);
    
  }
  particules() {
    const g = this.g, s = this.s; for (const p of this.parts) { if (p.delai > 0 || (p.k !== 'onde' && p.k !== 'anneau' && p.k !== 'rond' && !this.visible(p.y, .6))) continue; const k = p.t / p.vie, x = this.X(p.x), y = this.Y(p.y); g.globalAlpha = borne((1 - k) * 1.6, 0, 1); g.fillStyle = g.strokeStyle = p.coul; const r = p.r * s;
      if (p.k === 'duvet') { const R = r * (1 + k * .7) * 1.3; g.drawImage(flocon(p.coul), x - R, y - R, 2 * R, 2 * R); }
      else if (p.k === 'goutte') { const v = Math.hypot(p.vx, p.vy), a = Math.atan2(-p.vy, p.vx); g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(0, 0, r * (1 + v * .06), r * .8, 0, 0, 7); g.fill(); g.restore(); }
      else if (p.k === 'bulle') { g.globalAlpha *= .6; const im = bulle(p.coul, r, this.dpr), R = im.demi; g.drawImage(im, x + Math.sin(p.t * 5 + p.x * 9) * 3 - R, y - R, 2 * R, 2 * R); }
      else if (p.k === 'anneau') { g.lineWidth = s * .13 * (1 - k) ** 1.4; const R = lerp(p.r, p.r2, 1 - (1 - k) ** 3) * s, al = g.globalAlpha; g.beginPath(); g.ellipse(x, y, R, R * .30, 0, 0, Math.PI); g.stroke(); g.globalAlpha = al * .28; g.beginPath(); g.ellipse(x, y, R, R * .30, 0, Math.PI, Math.PI * 2); g.stroke(); g.globalAlpha = al; }      // l'arc du fond, à peine visible : il passe derrière le doudou
      else if (p.k === 'onde') { g.lineWidth = s * .14 * (1 - k); g.beginPath(); g.arc(x, y, lerp(p.r, p.r2, 1 - (1 - k) ** 3) * s, 0, 7); g.stroke(); }
      else if (p.k === 'rond') { g.lineWidth = s * .07 * (1 - k); g.beginPath(); g.ellipse(x, y, lerp(p.r, p.r2, 1 - (1 - k) ** 2) * s, lerp(p.r, p.r2, k) * s * .16, 0, 0, 7); g.stroke(); }
      else if (p.k === 'papier') { g.save(); g.translate(x, y); g.rotate(p.a); g.scale(1, Math.cos(p.a * 1.7)); g.fillRect(-r, -r * .6, 2 * r, 1.2 * r); g.restore(); }
      else if (p.k === 'coeur') { this.coeur(p.x + Math.sin(p.t * 4 + p.x * 5) * .12, p.y, p.r * Math.min(1, k * 6), p.coul, Math.sin(p.t * 5 + p.y) * .25); }
      else if (p.k === 'etoile') { g.save(); g.translate(x, y); g.rotate(p.a); const q = r * (1 - k * .5) * 1.4; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, z = i % 2 ? q * .48 : q; g.lineTo(Math.sin(a) * z, -Math.cos(a) * z); } g.fill(); g.restore(); } }
    g.globalAlpha = 1;
  }
}
export { alea, borne, lerp };
