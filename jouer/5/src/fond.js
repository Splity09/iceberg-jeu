import { contexte } from './gl2d.js';
import { sakura } from './sakura.js';
import { bonbons } from './bonbons.js';
import { noel } from './noel.js';
import { foire } from './foire.js';
import { jurassique } from './jurassique.js';
import { lanternes } from './lanternes.js';
import { chambre } from './chambre.js';
import { IMAGES_CIEL, arche, decalageCiel, feuilles, lune, objets, preparer } from './ciel.js';
const MONDES = { sakura, noel, bonbons, foire, jurassique, lanternes, chambre };
const A = new URL('../assets/', import.meta.url).href;
const paquets = globalThis.KOALASKA_PORTAIL?.paquets ? new Map() : null;
function ouvrirPaquet(nom) { let p = paquets.get(nom); if (!p) { p = fetch(`${A}animaux/${nom}.pack`).then((r) => { if (!r.ok) throw new Error(nom); return r.arrayBuffer(); }).then((b) => { const n = new DataView(b).getUint32(0, true), L = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); return new Map(L.map(([c, de, a]) => [c, new Blob([new Uint8Array(b, 4 + n + de, a)], { type: 'image/webp' })])); }); paquets.set(nom, p); p.catch(() => {}).then(() => setTimeout(() => paquets.delete(nom), 4000)); } return p; }
async function adresse(u) { const m = paquets && /^animaux\/(?!acc_)((.+)_[^_]+)\.webp$/.exec(u); if (!m) return null; const b = (await ouvrirPaquet(m[2])).get(m[1]); if (!b) throw new Error(u); return URL.createObjectURL(b); }
const parBalise = (u) => new Promise((ok, ko) => { const i = new Image(); i.decoding = 'async'; i.onload = () => (i.decode ? i.decode().catch(() => {}).then(() => ok(i)) : ok(i)); i.onerror = ko; i.src = plein(u); });
const parFichier = async (u) => { const r = await fetch(plein(u)); if (!r.ok) throw new Error(u); return createImageBitmap(await r.blob(), { premultiplyAlpha: 'premultiply' }); };
let ouvrier = null, pret = false, numero = 0; const cours = new Map();
try { ouvrier = new Worker(new URL('./decodeur.js', import.meta.url)); ouvrier.onmessage = ({ data: { n, im } }) => { if (!n) { pret = !!im; im?.close(); return; } const q = cours.get(n); cours.delete(n); if (!q) return im?.close(); im ? q.ok(im) : q.ko(); }; ouvrier.onerror = () => { pret = false; ouvrier = null; for (const q of cours.values()) q.ko(); cours.clear(); }; ouvrier.postMessage({ n: 0, u: A + 'ui/perle.webp' }); } catch { ouvrier = null; }
const parOuvrier = (u) => new Promise((ok, ko) => { if (!pret || !ouvrier) return ko(); const n = ++numero; cours.set(n, { ok, ko }); setTimeout(() => { if (cours.delete(n)) ko(); }, 4000); ouvrier.postMessage({ n, u: plein(u) }); });
const lire = async (u) => { const a = await adresse(u); if (!a) return decoder(u); try { return await decoder(a); } finally { URL.revokeObjectURL(a); } };
let gardees = null; export const partager = (oui) => { gardees = oui ? gardees || new Map() : null; };
export const image = (u) => { const m = gardees; if (!m || !/^(cartes|vie)\//.test(u)) return lire(u); if (!m.has(u)) { const q = lire(u); m.set(u, q); q.catch(() => m.delete(u)); } return m.get(u); };
const plein = (u) => (u.startsWith('blob:') ? u : A + u), decoder = async (u) => { if (window.createImageBitmap) { try { return await parOuvrier(u); } catch {} try { return await parFichier(u); } catch {} } return parBalise(u); };
const temoins = [];
export async function poserTemoins() { if (temoins.length) return temoins; try { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256); temoins.push(c, await image('ui/perle.webp')); if (imagesVides()) temoins.length = 0; } catch { temoins.length = 0; } return temoins; }
export function imagesVides() { if (!temoins.length) return false; const c = document.createElement('canvas'); c.width = c.height = 4; const g = c.getContext('2d', { willReadFrequently: true }); if (!g) return false; return temoins.some((i) => { g.clearRect(0, 0, 4, 4); try { g.drawImage(i, i.width * .4, i.height * .4, i.width * .2, i.height * .2, 0, 0, 4, 4); } catch { return true; } return g.getImageData(1, 1, 1, 1).data[3] < 128; }); }
const attente = [];
export const plusTard = (f, fond = false) => { attente.push([f, fond]); };
export const enAttente = () => attente.length > 0, aPart = (L = []) => { const q = attente.splice(0); attente.push(...L); return q; };      // la fiche d'un article dessine sur d'autres toiles : la file du jeu attend son retour
export function avancer(gs, gf) { if (attente[0]?.[1] && !gf) return; const q = attente.shift(); if (!q) return; const f = q[0], g = q[1] ? gf : gs; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(0, 0, 2, 2); g.clip(); g.globalAlpha = .01; g.imageSmoothingQuality = 'high'; try { f(g); } catch (e) { console.warn(e); } g.restore(); }
const envoyer = (i, w) => plusTard((g) => g.drawImage(i, 0, 0, w, w * i.height / i.width), true);
export const AMBIANCE = {
  desert: { n: '#ffead6', mer: ['#ffdcb8', '#a4e6da', '#58d4cd', '#26b2be'], sous: ['#4fcfca', '#17708a'], part: 'poussiere', lum: { cle: '#ffcf96', froid: '#5b4386', src: [.188, .45], force: .85 } },
  ville: { n: '#8b6bab', mer: ['#a8648c', '#6f4a8e', '#473882', '#332f74'], sous: ['#6a4f9e', '#211f56'], lum: { cle: '#ffbd92', froid: '#1c1650', src: [-.20, .75], force: .7 } },
  couchant: { n: '#ffd9c8', mer: ['#ffc59a', '#d98fb0', '#7f86cc', '#4f8fce'], sous: ['#3fb0cc', '#154a7c'], part: 'neige', lum: { cle: '#ffb15a', froid: '#33307a', src: [-.03, .27], force: 1 } },
  sakura: { n: '#ffe4ea', mer: ['#ffd0cb', '#e6cbe6', '#a9d9e2', '#6ecbce'], sous: ['#66cfcf', '#2a6f97'], part: 'sakura', lum: { cle: '#ffbf9c', froid: '#4a3a86', src: [.175, .52], force: .8 } },
  automne: { n: '#fff1e2', mer: ['#ffdccb', '#c9e8d4', '#84d0be', '#4db3a8'], sous: ['#58bcae', '#1b5c68'], part: 'poussiere', lum: { cle: '#ffd9a0', froid: '#5a3050', src: [-.175, .30], force: .6 } },
  aurore: { n: '#7fa8c8', mer: ['#3f9fae', '#2c809c', '#22688c', '#1f7fa8'], sous: ['#1f8ea4', '#0b2c4a'], part: 'neige', lum: { cle: '#6dffd0', froid: '#0a1c4c', src: [.05, .75], force: .75 }, aurore: 1 },
  noel: { n: '#9fb0ea', mer: ['#40509c', '#304388', '#243a78', '#22417c'], sous: ['#3f7fca', '#14286a'], part: 'flocons', lum: { cle: '#ffcb82', froid: '#101a56', src: [.194, .58], force: .8 } },
  foire: { n: '#bfe0dc', mer: ['#ffc3a0', '#8fb9b4', '#3f97a3', '#1f7c90'], sous: ['#2f9aa8', '#0e3a58'], part: 'poussiere', poudre: '#ffe0a0', lum: { cle: '#ffc28a', froid: '#0f3a5e', src: [0, .10], force: .62 } },
  bleu: { n: '#ffffff', mer: ['#c9f1fb', '#8fd8f4', '#5cbdec', '#3fa4e4'], sous: ['#4cc3ee', '#1a65a8'], part: 'poussiere', lum: { cle: '#fff0b8', froid: '#1c4fa0', src: [.32, .92], force: .8 } },
  lagon: { n: '#fff6e4', mer: ['#dff9ea', '#a4eedd', '#66d9d2', '#3cc2c8'], sous: ['#54dcd4', '#1b7a96'], part: 'petales', lum: { cle: '#ffeaa0', froid: '#0f5f8a', src: [-.34, .92], force: .85 } },
  bonbons: { n: '#ffffff', mer: ['#ffd9d4', '#ffbfcb', '#ffa8bf', '#ff95b3'], ecume: ['#fff1e4', '#ffe2e2', '#ffd0da', '#ffbccd'], sous: ['#ffb39c', '#6a2a78'], voile: [.06, .14, .55], part: 'bonbons', lum: { cle: '#fff0c4', froid: '#8a3a8c', src: [.22, 1.08], force: .75 } },
  jurassique: { n: '#f6f7dc', mer: ['#e2f2b2', '#a8e0ac', '#62c6a2', '#33a88e'], sous: ['#43b697', '#0f4f52'], part: 'lucioles', lum: { cle: '#ffe59a', froid: '#0f4a4a', src: [.065, .60], force: .62 } },
  lanternes: { n: '#2f7478', mer: ['#2f7078', '#165463', '#0d4051', '#0a3345'], ecume: ['#4a8f8a', '#1f6a76', '#124e60', '#0d3e50'], sous: ['#1a6470', '#06212c'], part: 'poussiere', poudre: '#ffce7c', lum: { cle: '#ffa050', froid: '#08303c', src: [0, .10], force: .62 } },
  chambre: { n: '#d6c6e2', mer: ['#c7d8f4', '#a9c2ec', '#7f9fdc', '#5c80cb'], ecume: ['#cfd4f2', '#e2bcc8', '#9cb2ea', '#7294da'], sous: ['#7396de', '#1f2a64'], part: 'poussiere', poudre: '#ffdca6', lum: { cle: '#ffb866', froid: '#2a2c74', src: [-.395, .245], force: .72 } },
  volcan: { n: '#7a3038', mer: ['#ffb255', '#f07a30', '#c24a2a', '#e2622a'], sous: ['#c83a18', '#3a1220'], lave: 1, part: 'braises', lum: { cle: '#ff7a2a', froid: '#1c0a24', src: [-.26, .60], force: 1 } },
  lune: { n: '#a98be6', mer: ['#cfaaff', '#a685ee', '#7f60d2', '#7a5ad8'], sous: ['#8a62e0', '#2e1c74'], part: 'poussiere', lum: { cle: '#ffb8ff', froid: '#160c4a', src: [.0, .22], force: .8 } },
};
export const vague = (x, t, agite = 0) => Math.sin(x * 9 + t * 1.3) * .0032 + Math.sin(x * 21 - t * 1.9) * .0016 + Math.sin(x * 4 + t * .7) * .004 + agite * Math.sin(x * 26 + t * 9) * .006;

const N = ['nuage1', 'nuage2', 'nuage3'], CIEL = (sup = [], n = 4) => [...sup, ...[[0, .10, .30, .44, .0065], [2, .55, .43, .23, .0036], [1, .92, .22, .36, .0052], [2, 1.25, .55, .19, .0028]].slice(0, n).map(([i, x, y, k, v]) => [N[i], x, y, k, v])];
const SCENES = {
  desert: { ciel: [] },
  ville: { ciel: [] },
  couchant: { ciel: CIEL([['mouette', .3, .60, .11, .022], ['mouette', .8, .50, .09, .018]]) },
  sakura: { ciel: [['nuage2', .03, .27, .22, 0], ['koinobori', .045, .47, .26, 0], ['lanterne', .925, .47, .135, 0], ['lanterne', .385, .245, .100, 0], ['lanterne', .795, .165, .080, 0], ['rameau', 1, .245, .42, 0], ['rameau', 0, .335, .34, 0], ['gruecorps', .3, .66, .19, .045], ['gruecorps', .75, .36, .14, .035]] },
  automne: { ciel: [] },
  aurore: { ciel: CIEL([['lune', .84, .34, .20, 0], ['etoile', .12, .40, .08, 0], ['etoile', .32, .28, .055, 0], ['etoile', .62, .31, .065, 0]], 0) },
  noel: { ciel: [['etoilenoel', .165, .40, .20, 0, [.42, 62, .13]], ['flocon1', .43, .17, .062, 0, 0], ['flocon2', .325, .35, .082, 0], ['flocon2', .56, .30, .056, 0], ['flocon1', .87, .37, .098, 0]] },
  foire: { ciel: [] },
  bleu: { ciel: CIEL([['soleil', .82, .33, .24, 0], ['mouette', .3, .62, .12, .022]]) },
  lagon: { ciel: CIEL([['soleil', .16, .33, .24, 0], ['mouette', .6, .60, .10, -.02]]) },
  bonbons: { ciel: [['abeille', .22, .60, .125, .020], ['chantilly1', 0, .45, .42, .0065], ['chantilly3', .55, .54, .22, .0036], ['chantilly2', .92, .37, .30, .0052], ['chantilly3', 1.25, .60, .19, .0028]] },      // la sucette-soleil est pendue par bonbons.js (haut), devant tous les nuages
  jurassique: { ciel: [['pterocorps', .30, .40, .24, .030], ['pterocorps', .85, .60, .17, -.022]] },      // le reste vit dans jurassique.js : promenade, cascade, nid, fumée
  lanternes: { ciel: [] },
  chambre: { ciel: [] },      // tout vit dans chambre.js : la veilleuse, le train, le mobile, les rideaux, le mouton de poussière
  volcan: { ciel: CIEL([], 3) },
  lune: { ciel: CIEL([['etoile', .10, .28, .08, 0], ['etoile', .50, .36, .055, 0], ['etoile', .93, .30, .07, 0]], 0) },
};
const rvb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), rgba = (c, a) => `rgba(${rvb(c)},${a})`;
const toile = (w, h) => { const k = document.createElement('canvas'); k.width = Math.max(1, Math.round(w)); k.height = Math.max(1, Math.round(h)); return k; };
function teinter(im, c, force = 1, base = '#ffffff') { const k = toile(im.width, im.height), g = k.getContext('2d'), b = rvb(base), m = rvb(c).map((v, i) => Math.min(255, Math.round(255 + (v * 255 / b[i] - 255) * force))); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(${m})`; g.fillRect(0, 0, k.width, k.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0); return k; }
export function silhouette(ims, w, h, dessiner, flou = 0) { const k = toile(w, h), g = k.getContext('2d'); g.imageSmoothingQuality = 'high'; if (flou) { const q = toile(w, h), p = q.getContext('2d'); p.imageSmoothingQuality = 'high'; dessiner(p, w, h); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 / 24; for (let i = 0; i < 24; i++) { const r = flou * Math.sqrt((i + .5) / 24), a = i * 2.39996; g.drawImage(q, r * Math.cos(a), r * Math.sin(a)); } g.globalAlpha = 1; } else dessiner(g, w, h); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#0c1238'; g.fillRect(0, 0, w, h); return k; }
const LO = 80;      // largeur de l'image dans son ombre
function ombre(im) { const m = 9, w = LO, h = Math.max(18, Math.round(w * im.height / im.width)); return silhouette(null, w + 2 * m, h + 2 * m, (g) => g.drawImage(im, m, m, w, h), 6); }

export class Fond {
  constructor(canvas) { this.c = canvas; this.g = contexte(canvas, { opaque: true }); this.qualite = 1; this.agite = 0; this.brut = {}; this.im = {}; this.om = {}; }
  async carte(id) {
    const s = SCENES[id], a = AMBIANCE[id], vus = [...new Set(s.ciel.map((x) => x[0]).concat('vague', MONDES[id]?.images || [], s.ciel.some((x) => x[0] === 'soleil') ? ['rayons'] : [], IMAGES_CIEL.filter((n) => !MONDES[id]?.sans?.includes(n))))];
    const [plans] = await Promise.all([Promise.all(['ciel', 'loin', 'pres', 'mer'].map((p) => image(`cartes/${id}_${p}.webp`))), ...vus.map(async (n) => { if (!this.brut[n]) try { this.brut[n] = await image(`vie/${n}.webp`); } catch {} })]);
    if (this.parti) return;      // la fiche s'est refermée pendant la lecture : rien à préparer
    for (const n of Object.keys(this.brut)) if (!vus.includes(n)) delete this.brut[n];
    this.g.liberer?.(); this.arcs = null;      // le ciel qu'on quitte rend sa mémoire tout de suite : 80 Mo par ciel, sinon
    this.plans = plans; this.a = a; this.id = id; this.nappe = 0; this.im = {}; this.om = {};
    for (const n of vus) { if (!this.brut[n]) continue; this.im[n] = n.startsWith('nuage') && a.n !== '#ffffff' ? teinter(this.brut[n], a.n) : this.brut[n]; this.om[n] = ombre(this.brut[n]); }
    this.monde = MONDES[id]; for (const n of this.monde?.images || []) if (this.im[n]) envoyer(this.im[n], 200); this.monde?.preparer?.(plusTard, this); this.rangs = (a.ecume || a.mer).map((c) => teinter(this.brut[this.monde?.vague] || this.brut.vague, c)); if (a.aurore) this.rubans = ruban();
    this.s = s;
  }
  poser(g, n, x, y, w, a = 0, sx = 1, sy = 1, om = 0) {
    const im = this.im[n]; if (!im) return; const h = w * im.height / im.width;
    if (om) { const o = this.om[n], ow = w * o.width / LO; g.save(); g.globalAlpha = .34; g.translate(x + w * .05 * om, y + w * .09 * om); if (a) g.rotate(a); g.scale(sx, sy); g.drawImage(o, -ow / 2, -ow * o.height / o.width / 2, ow, ow * o.height / o.width); g.restore(); }
    g.save(); g.translate(x, y); if (a) g.rotate(a); g.scale(sx, sy); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore();
  }
  retenir(l) { for (let j = 8; j > 0; j--) preparer(this, this.id, j, l); }
  dessiner(t, dt, l, h, yH0, yE0, z, dx, alt = 0, s = 1, milieu = 0, but = 165, arc = 0, montee = alt) {
    if (this.eveil >= 0) this.eveil += dt; if (this.eveilArc >= 0) this.eveilArc += dt;
    if (arc && milieu > arc * .35 && !this.arcs) { const A = this.arcs = {}; for (const n of ['arcenciel', 'arcencielveil']) image(`vie/${n}.webp`).then((i) => { envoyer(i, l * Math.min(2, devicePixelRatio || 1)); A[n] = i; }).catch(() => {}); }
    const V = this.loin, e = V?.e || 0, mele = (a, b) => a + (b - a) * e, yE = V ? V.mer : yE0 + alt, yF = yE - h * .085, yH = mele(yH0 + alt * .52, yF), dessous = yH < h + l * .6, mare = yE < h + 30, g = this.g, nu = this.nu, d = Math.min(2, devicePixelRatio || 1) * this.qualite, w = Math.round(l * d), hh = Math.round(h * d); if (this.c.width !== w || this.c.height !== hh) { this.c.width = w; this.c.height = hh; }
    if (!this.plans) return; const [ciel, loin, pres, mer] = this.plans, a = this.a, L = a.lum, dessus = 40; g.setTransform(d, 0, 0, d, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingQuality = 'high';
    let W = l * 1.10, H = W * ciel.height / ciel.width; const k = Math.max(1, (yH0 + dessus) / (H * .965)), dc = decalageCiel(montee); W *= k; H *= k; const yT0 = yH0 - H * .965 + dc, y1 = mele(yT0 + 26, Math.min(h * .60, yE - (yE - (V?.cime || 0)) * 23 / (V?.haut || 23))), yT = Math.min(mele(yT0, yF - H * .965), y1 - 26); if (V) H = Math.max(H, Math.min(h, yH) - yT + 4); if (yT + H > 0 && yT < h) g.drawImage(ciel, l / 2 - W / 2 + dx * l * .25, yT, W, H); this.monde?.mur?.(this, g, t, l, h, yH, z, dx, [l / 2 - W / 2 + dx * l * .25, yT, W, H]); if (nu && dc > 0) { const q = mele(1, Math.max(.24, Math.min(1, 24 / (V?.haut || 24)))); g.save(); g.scale(1, q); feuilles(this, g, this.id, l, h / q, y1 / q, dx); g.restore(); }
    const sx = l * (.5 + L.src[0]) + dx * l * .25, sy = yH - L.src[1] * l * z; if (a.aurore && yH < h * 1.9) { g.save(); g.translate(0, yH - yH0); this.aurore(g, t, l, yH0); g.restore(); }
    if (sy < h + l) this.eclat(g, t, sx, sy, l, L, .55); if (yH < h * 1.7) { this.large = h < l * 1.2 ? 0 : Math.max(0, Math.min(1, (yH0 / h - .40) / .08)); this.astres(g, t, l, yH, yH0); }
    const repere = (y0, y, k, la, f) => { const q = mele(1, k); g.save(); g.translate(l / 2, mele(y0, y)); g.scale(q, q); g.translate(-l / 2, -y0); f(mele(milieu, la)); g.restore(); };
    if (nu) {
      objets(this, g, t, l, h, s, milieu, false); if (V && V.haut > but) repere(h * .30, Math.min(V.lune, h * .42), .42, but, (m) => lune(this, g, t, l, h, s, m, but)); else lune(this, g, t, l, h, s, milieu, but);
      if (V && V.haut > arc) repere(h * .5, Math.min(V.arc, h * .60), .55, arc, (m) => arche(this, g, t, l, h, s, m, arc)); else arche(this, g, t, l, h, s, milieu, arc); objets(this, g, t, l, h, s, milieu, true); if (e < .2) this.monde?.hauteur?.(this, g, t, l, h, s, milieu, but, 1 - e * 5); if (!dessous) return;
    }
    if (!nu) this.monde?.haut?.(this, g, t, l, yH, yH, milieu, s);
    const plan = (im, larg, base, p) => { const iw = l * larg * z, ih = iw * im.height / im.width; g.drawImage(im, l / 2 - iw / 2 + dx * l * p - (im === pres && this.id === 'lune' ? Math.min(iw * .03, Math.max(0, (iw - l) / 2 + dx * l * p)) : 0), yH - ih * (1 - base), iw, ih); };      // la fusée de la lune, tout au bord, reste entière
    plan(loin, 1.14 / z ** .5, .036, .55); this.monde?.relief?.(this, g, t, l, yH, z, dx); let v = g.createLinearGradient(0, yH - l * .42, 0, yH); v.addColorStop(0, rgba(L.cle, 0)); v.addColorStop(1, rgba(L.cle, .30 * L.force)); g.fillStyle = v; g.fillRect(0, yH - l * .42, l, l * .42); plan(pres, 1.12 / z ** .5, .070, .9); this.monde?.devant?.(this, g, t, l, yH, z, dx); if (yH > h + l * .12 && this.id !== 'lagon') return;      // plus de mer à l'écran
    v = g.createLinearGradient(0, yH, 0, yE); a.mer.forEach((c, i) => v.addColorStop(i / 3, c)); g.fillStyle = v; g.fillRect(0, yH - 1, l, yE - yH + 30); this.monde?.rive?.(this, g, t, l, yH, yE, z);
    for (let i = 0; i < 4; i++) { const y = yH + (yE - yH) * [.10, .34, .64, .97][i]; if (y < h + 60) this.vagues(g, t, -4, l + 4, y, l * (.34 + .15 * i) * z ** .5, l, i % 2 ? -1 : 1, 1, i, .5 + .35 * i); if (!nu || this.monde?.vif) this.monde?.rang?.(this, g, i, t, l, yH, yE, sx, z); }
    if (!nu) { this.reflets(g, t, sx, l, yH, yE, L); this.monde?.eau?.(this, g, t, l, yH, yE); }
    v = g.createLinearGradient(0, yH, 0, yE); v.addColorStop(0, rgba(L.cle, .42 * L.force)); v.addColorStop(.7, rgba(L.cle, 0)); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .5; g.fillStyle = v; g.fillRect(0, yH, l, yE - yH); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    if (!mare) return; const mw = Math.max(l * 1.08, (h - yE + 20) * mer.width / mer.height); g.drawImage(mer, l / 2 - mw / 2 + dx * l * .5, yE + 2, mw, mele(mw * mer.height / mer.width, Math.max(60, h - yE + 20))); if (nu) return;
    this.rayonsMer(g, t, l, h, yE); this.monde?.fonds?.(this, g, t, l, h, yE);
  }
  reflets(g, t, sx, l, yH, yE, L) { if (this.monde?.reflets) return this.monde.reflets(this, g, t, sx, l, yH, yE, L);
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rgba(L.cle, 1); const H = yE - yH;
    for (let i = 0; i < 46; i++) { const u = ((i * .6180) % 1), b = Math.sin(t * (1.1 + (i % 7) * .17) + i * 2.4); if (b < .1) continue; const y = yH + H * (.05 + .9 * u), e = l * (.05 + .30 * u), x = sx + Math.sin(i * 12.9) * e + Math.sin(t * .5 + i) * 3, w = l * (.010 + .022 * u) * (.6 + .4 * b); g.globalAlpha = b * b * .85 * L.force; g.beginPath(); g.moveTo(x - w, y); g.lineTo(x, y - w * .20); g.lineTo(x + w, y); g.lineTo(x, y + w * .20); g.fill(); }
    g.restore();
  }
  eclat(g, t, x, y, l, L, force) {
    g.save(); g.globalCompositeOperation = 'lighter'; const R = l * 1.25, p = .9 + .1 * Math.sin(t * .7); let d = g.createRadialGradient(x, y, 0, x, y, R * .8); d.addColorStop(0, rgba(L.cle, .42 * force * L.force)); d.addColorStop(.35, rgba(L.cle, .13 * force * L.force)); d.addColorStop(1, rgba(L.cle, 0)); g.globalAlpha = p; g.fillStyle = d; g.fillRect(x - R, y - R, 2 * R, 2 * R); g.globalAlpha = 1; if (this.nu) return g.restore();
    d = g.createRadialGradient(x, y, l * .08, x, y, R); d.addColorStop(0, rgba(L.cle, .20 * L.force)); d.addColorStop(1, rgba(L.cle, 0)); g.fillStyle = d; g.translate(x, y);
    for (let i = 0; i < 9; i++) { const a = i * .698 + t * .02 + Math.sin(t * .11 + i * 2.1) * .10, e = .035 + .035 * Math.sin(i * 1.9 + t * .16) ** 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - e) * R, Math.sin(a - e) * R); g.lineTo(Math.cos(a + e) * R, Math.sin(a + e) * R); g.fill(); } g.restore();
  }
  astres(g, t, l, yH, yH0 = yH) {
    let i = 0, nuages = 0; const nu = this.nu; const q = this.large ?? 1; for (let [n, x0, y0, k, v, autre] of this.s.ciel) {      // `autre` : sa place [x, pixels depuis le haut, taille] quand le ciel est court (accueil, duel) ; 0 : l'objet s'efface, comme sur un écran trop court. Il glisse de l'une à l'autre avec la caméra
      i++; if (nu && !(/^(soleil|lune)/.test(n) || v && /nuage/.test(n) && nuages++ < 2)) continue; let py = y0 * yH0; if (q < 1 && autre !== undefined) { let [a, b, c] = autre || [x0, py, 0]; c *= Math.max(0, Math.min(1, (yH0 - 230) / 30)); x0 = a + (x0 - a) * q; py = b + (py - b) * q; k = c + (k - c) * q; if (k < .01) continue; } const tour = 1 + k * 1.3, x = (v ? (((x0 + t * v) % tour) + tour) % tour - k * .65 : x0) * l, w = k * l, L = py + Math.sin(t * .6 + i * 1.7) * 4 + 40; g.save(); g.translate(x, yH - yH0 - 40); g.rotate(Math.sin(t * .55 + i * 2.3) * .016);
      if (!nu && !['mouette', 'gruecorps', 'rameau', 'abeille', 'pterocorps'].includes(n)) { g.strokeStyle = 'rgba(255,250,235,.6)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, L - w * .12); g.stroke(); }
      if (this.monde?.astre?.(this, g, t, l, n, x, L, w, i, v)) { g.restore(); continue; }
      if (n === 'mouette') this.poser(g, n, 0, L, w, Math.sin(t * 1.4 + i) * .07, v > 0 ? -1 : 1, .86 + .16 * Math.sin(t * 5 + i * 2), 1.4); else if (n === 'soleil') { this.poser(g, 'rayons', 0, L, w * 1.12, t * .10, 1, 1, 1); this.poser(g, n, 0, L, w, 0, 1, 1, .5); } else this.poser(g, n, 0, L, w, n === 'etoile' ? Math.sin(t * .9 + i) * .18 : Math.sin(t * .7 + i) * .014, 1, 1, 1);
      g.restore();
    }
  }
  aurore(g, t, l, yH) {
    g.save(); g.globalCompositeOperation = 'lighter'; const n = 88; this.rubans.forEach((im, r) => { const H = yH * .40, w = l * 1.3 / n, Y = (u) => yH * (.26 + r * .17) + Math.sin(u * 5 + t * (.28 + r * .07) + r * 2) * yH * .075 + Math.sin(u * 11 - t * .4 + r) * yH * .025 - H; let y = Y(0);
    for (let i = 0; i < n; i++) { const u = i / n, x = -l * .15 + i * w, y1 = Y((i + 1) / n), k = (y1 - y) / w; g.globalAlpha = (.62 - r * .12) * (.72 + .28 * Math.sin(u * 9 + t * .9 + r * 3)); g.translate(x, y); g.transform(1, k, 0, 1, 0, 0); g.drawImage(im, u * im.width, 0, im.width / n, im.height, 0, 0, w, H); g.transform(1, -k, 0, 1, 0, 0); g.translate(-x, -y); y = y1; } }); g.restore();
  }
  vagues(g, t, x0, x1, yE, w, l, sens, alpha = 1, rang = 3, amp = 1.6) {
    const im = this.rangs?.[rang]; if (!im) return; const h = w * im.height / im.width, d = ((t * (5 + rang * 2.4) * sens) % w + w) % w, y = yE - vague(rang * .3, t, this.agite) * l * amp + Math.sin(t * (.9 + rang * .13) + rang * 2) * 2.2; g.globalAlpha = alpha; for (let x = Math.floor((x0 - d) / w) * w + d; x < x1; x += w) g.drawImage(im, x - .5, y - h * .34, w + 1, h); g.globalAlpha = 1;
  }
  rayonsMer(g, t, l, h, yE) { const H = h - yE, c = this.a.mer[0]; g.save(); g.globalCompositeOperation = 'lighter'; const d = g.createLinearGradient(0, yE, 0, yE + H * .9); d.addColorStop(0, rgba(c, .30)); d.addColorStop(1, rgba(c, 0)); g.fillStyle = d; for (let i = 0; i < 6; i++) { const x = l * (.06 + i * .18 + .03 * Math.sin(t * .23 + i * 2)), w = l * (.03 + .025 * Math.sin(t * .31 + i * 1.7) ** 2), p = l * .16; g.beginPath(); g.moveTo(x - w, yE); g.lineTo(x + w, yE); g.lineTo(x + w * 2.6 + p, h); g.lineTo(x - w * 2 + p, h); g.fill(); } g.restore(); }
}
function ruban() { return [['#38ffb0', '#3f8cff'], ['#5affc8', '#a060ff'], ['#2fe0ff', '#ff6fd8']].map(([c1, c2], r) => { const k = toile(264, 128), g = k.getContext('2d'); for (let x = 0; x < 264; x += 3) { const q = .45 + .55 * Math.abs(Math.sin(x * .19 + r * 2) * Math.sin(x * .053 + r)), h = 128 * (.55 + .45 * Math.abs(Math.sin(x * .08 + r * 3))), d = g.createLinearGradient(0, 128, 0, 128 - h); d.addColorStop(0, rgba(c1, 0)); d.addColorStop(.06, rgba(c1, q)); d.addColorStop(.35, rgba(c1, q * .45)); d.addColorStop(.7, rgba(c2, q * .24)); d.addColorStop(1, rgba(c2, 0)); g.fillStyle = d; g.fillRect(x, 0, 2.6, 128); } return k; }); }
export function eclairer(g, a, l, h, yH) {
  const L = a.lum, x = l * (.5 + L.src[0]), y = yH - L.src[1] * l; g.save(); g.globalCompositeOperation = 'source-atop'; let d = g.createLinearGradient(0, yH * .7, 0, h); d.addColorStop(0, rgba(L.froid, 0)); d.addColorStop(.45, rgba(L.froid, .05 * L.force)); d.addColorStop(1, rgba(L.froid, .16 * L.force)); g.fillStyle = d; g.fillRect(0, 0, l, h);
  d = g.createRadialGradient(x, y, 0, x, y, l * 1.05); d.addColorStop(0, rgba(L.cle, .11 * L.force)); d.addColorStop(.5, rgba(L.cle, .06 * L.force)); d.addColorStop(1, rgba(L.cle, 0)); g.fillStyle = d; g.fillRect(0, 0, l, h); g.restore();
}
