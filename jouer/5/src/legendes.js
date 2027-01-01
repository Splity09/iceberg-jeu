import { dessinerAnimal, modeler, chargerPerso, chaufferCalques, etatNeutre } from './rendu.js';
import { image, plusTard } from './fond.js';
export const LEGENDES = { desert: ['sphinx', [18, 56, 92]], ville: ['robot', [18, 56, 92]], couchant: ['mammouth', [28, 57, 88]], aurore: ['renne', [26, 57, 88]], bleu: ['empereur', [15, 56, 92]], lagon: ['tortue', [18, 56, 92]], volcan: ['phenix', [25, 62, 96]], lune: ['alien', [25, 64, 106]], noel: ['bonhomme', [26, 57, 88]], sakura: ['kitsune', [18, 56, 92]], automne: ['cerf', [18, 56, 92]], bonbons: ['guimauve', [18, 56, 92]], foire: ['poney', [18, 56, 92]], jurassique: ['diplo', [18, 56, 92]], lanternes: ['dragonnet', [18, 56, 92]], chambre: ['nounours', [18, 56, 92]] };      // jamais là où passe une baleine (10, 22, 36, 52, 68, 84, 100, 116 : voir ETAGES), ni sur l'arc-en-ciel ou la lune. Le mammouth est le sommet de la toute première partie : à 12, il partait 4 s après la première baleine, pour tout le monde
const AUTRES = [18, 75, 155], PICHENETTE = { couchant: [18, 55, 108], aurore: [22, 55, 108], bleu: [15, 65, 135], volcan: [22, 75, 155], lune: [24, 85, 175], noel: [16, 55, 108] };      // les hauteurs de ce gameplay, où l'on monte plus haut ; `AUTRES` pour les autres mondes. Jamais un multiple de 10 : c'est la place d'une baleine
export const RANG = 3, ETOILES = 3;
export const butDe = (carte, etoiles, geste = 'glisse') => (geste === 'pichenette' ? PICHENETTE[carte] || AUTRES : LEGENDES[carte][1])[etoiles] || 0;
let bloc = null;
export const chargerLegende = async (carte) => { [bloc] = await Promise.all([image('ui/bloc.webp'), chargerPerso(LEGENDES[carte][0])]); };
const BORD = [[-.150, -.428], [.158, -.428], [.374, -.230], [.448, .075], [.290, .352], [.004, .455], [-.270, .335], [-.425, .082], [-.392, -.215]];
function hasard(n) { let a = n; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; }
const fissures = {};
function tracesDe(nom) {
  if (fissures[nom]) return fissures[nom]; const q = hasard(nom.length * 7919 + nom.charCodeAt(0)), L = [], x0 = .06, y0 = -.05;
  for (let i = 0; i < 12; i++) { const a = i * 2.399 + q() * .5, R = .44 * (.72 + q() * .28); let x = x0, y = y0, b = a; const t = [[x, y]]; for (let k = 1; k <= 6; k++) { b = a + (q() - .5) * 1.1; x += Math.cos(b) * R / 6; y += Math.sin(b) * R / 6; t.push([x, y]); if (k === 3) { const c = b + (q() < .5 ? -.9 : .9); L.push({ i, fin: true, t: [[x, y], [x + Math.cos(c) * .07, y + Math.sin(c) * .07], [x + Math.cos(c + .4) * .13, y + Math.sin(c + .4) * .13]] }); } } L.push({ i, t }); }
  return fissures[nom] = L;
}
export function dessinerBloc(g, nom, d, { part = 0, t = 0, lueur = 0 } = {}) {
  const e = { ...etatNeutre(), dort: true, bras: .05 + Math.sin(t * 1.3) * .03, sy: 1 + Math.sin(t * 1.3) * .012 };
  if (part > .74 && t % 5 < 1.1) { e.dort = false; e.cligne = t % 5 < .15 || t % 5 > .95 ? .6 : 0; }
  const contour = () => { g.beginPath(); BORD.forEach(([x, y], i) => (i ? g.lineTo(x * d, y * d) : g.moveTo(x * d, y * d))); g.closePath(); }; g.save(); contour(); g.save(); g.clip();
  const f = g.createRadialGradient(0, 0, 0, 0, 0, d * .5); f.addColorStop(0, '#c4ecfd'); f.addColorStop(.6, '#7cc3ec'); f.addColorStop(1, '#3f86c4'); g.fillStyle = f; g.fillRect(-d / 2, -d / 2, d, d);
  g.save(); g.translate(0, d * .045); dessinerAnimal(g, RANG, nom, d * .60, e); g.restore();
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(110,190,240,.13)'; g.fillRect(-d / 2, -d / 2, d, d); g.globalCompositeOperation = 'source-over'; g.restore();
  if (bloc) { g.globalAlpha = .82; g.drawImage(bloc, -d / 2, -d / 2, d, d); g.globalAlpha = 1; }
  const n = Math.round(part * 12); if (n) { g.save(); contour(); g.clip(); g.lineCap = g.lineJoin = 'round'; const L = tracesDe(nom).filter((q) => q.i < n); for (const [c, w, o] of [['rgba(16,62,120,.55)', .022, .007], ['#ffffff', .014, 0]]) { g.strokeStyle = c; for (const q of L) { g.lineWidth = d * w * (q.fin ? .6 : 1); g.beginPath(); q.t.forEach(([x, y], i) => (i ? g.lineTo(x * d + o * d, y * d + o * d) : g.moveTo(x * d + o * d, y * d + o * d))); g.stroke(); } } g.restore(); }
  const l = Math.max(lueur, part > .4 ? (part - .4) * .5 * (.7 + .3 * Math.sin(t * 3)) : 0); if (l > 0) { g.globalCompositeOperation = 'lighter'; const h = g.createRadialGradient(0, 0, 0, 0, 0, d * .5); h.addColorStop(0, `rgba(255,214,120,${l})`); h.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = h; contour(); g.fill(); }
  g.restore();
}
export function dessinerLibre(g, nom, d, amb, t, plus = {}) { const e = { ...etatNeutre(), id: 7, humeur: t % 6 > 4.6 ? 'joie' : 'calme', bouche: .55, bras: .85 + Math.sin(t * 4) * .12, vent: Math.sin(t * 2) * .12, cligne: t % 3.7 < .13 ? Math.sin(t % 3.7 / .13 * Math.PI) : 0, ry: .5, ...plus }; dessinerAnimal(g, RANG, nom, d, e); modeler(g, RANG, nom, d, 0, amb); }

export class Bloc {
  constructor(carte) { this.nom = LEGENDES[carte][0]; this.image = document.createElement('canvas'); this.image.width = this.image.height = 330; this.vu = -1; }
  chauffer(pres, amb) { const q = this.image.getContext('2d'); chaufferCalques(this.nom, 330 * .6, q); chaufferCalques(this.nom, 2 * pres); if (bloc) plusTard(() => q.drawImage(bloc, 0, 0, 330, 330)); for (const part of [0, .6, .9]) plusTard((g) => { this.vu = -1; this.dessiner(g, 2.5 * pres, 1, part); }); for (const a of [0, 1]) plusTard((g) => modeler(g, RANG, this.nom, 2 * pres, a * Math.PI / 12, amb)); plusTard((g) => { this.vu = -1; g.drawImage(this.image, 0, 0); }); }
  dessiner(g, d, t, part = 0, lueur = 0) { const ip = Math.floor(t * 14); if (ip !== this.vu) { this.vu = ip; const T = this.image.width, q = this.image.getContext('2d'); q.clearRect(0, 0, T, T); q.save(); q.translate(T / 2, T / 2); dessinerBloc(q, this.nom, T, { part, t, lueur }); q.restore(); this.image.version = (this.image.version || 0) + 1; } g.drawImage(this.image, -d / 2, -d / 2, d, d); }
}
