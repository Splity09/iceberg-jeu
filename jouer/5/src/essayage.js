import { ANIMAUX } from './regles.js';
import { Fond, aPart, partager } from './fond.js';
import { Scene, calme, chargerFamille, dessinerAnimal, modeler, ombrePortee } from './rendu.js';
import * as Son from './audio.js';

const CHAMPS = ['plans', 'a', 'id', 'monde', 'im', 'om', 'brut', 'rangs', 'rubans', 's', 'qualite'], borne = (x, a, b) => Math.max(a, Math.min(b, x));
let toiles = null, scene = null, vue = null, demande = 0, file = null, enCours = null;
export const couvre = () => !!vue && toiles[0].isConnected;      // vrai : elle cache tout le reste, inutile de dessiner le jeu dessous
export const fini = () => { if (file && !toiles?.[0].isConnected) fermer(); };

export async function ouvrir(hote, { monde, tour, coiffe = 0, part = .8, jeu = null, calmer = false }) {
  const moi = ++demande; vue = null; file ??= aPart(); partager(true); if (enCours) enCours.parti = true; if (!toiles || toiles.some((c) => c.gl2d?.perdu)) toiles = ['fond', 'scene'].map((n) => { const c = document.createElement('canvas'); c.className = `essayage ${n}`; return c; });
  hote.classList.remove('vivant'); hote.prepend(...toiles); const fond = enCours = new Fond(toiles[0]), sc = new Scene(toiles[1], fond); sc.dprMax = jeu?.dprMax; sc.mesurer();
  const memes = jeu && jeu.idCarte === monde && jeu.fond.id === monde; if (memes) { for (const c of CHAMPS) fond[c] = jeu.fond[c]; Object.assign(sc, { banquise: jeu.banquise, amb: jeu.amb, idCarte: monde, ambiants: jeu.ambiants.map((x) => ({ ...x })) }); }
  await Promise.all([memes ? null : sc.carte(monde), ...tour.map(([r, t]) => chargerFamille(r, t))]); if (moi !== demande || !hote.isConnected) return false;
  if (jeu) fond.qualite = jeu.fond.qualite; scene = sc; sc.t = jeu?.t || 6; vue = { hote, tour, coiffe, part, t: 0, lu: -1, salut: [], repos: 3.2, arrive: !calmer && !calme.matches }; dessiner(0); hote.classList.add('vivant'); return true;
}
export function fermer() { demande++; vue = null; scene = null; partager(false); if (enCours) enCours.parti = true; enCours = null; if (file) { aPart(file); file = null; } for (const c of toiles || []) { c.gl2d?.liberer?.(); c.width = c.height = 1; c.remove(); } }
export async function changer(tour, coiffe = 0) { const v = vue; if (!v) return; await Promise.all(tour.map(([r, t]) => chargerFamille(r, t))); if (vue !== v) return; Object.assign(v, { tour, coiffe }); scene.vus.clear(); }
export function saluer(son) { if (!vue || vue.salut.length || vue.t < 1) return; vue.repos = 5.5; vue.tour.forEach((_, i) => vue.salut.push({ i, t: .04 + i * .085, son })); if (son) Son.jouer('ola', { v: .6, min: 0 }); }
export function feter() { if (!vue) return; scene.confettis(); saluer(false); }

export function dessiner(dt) {
  const v = vue, s = scene; if (!v) return; if (v.lu < 0 || (v.lu -= dt) <= 0) placer(); v.t += dt; const l = s.l, t = s.t, th = calme.matches ? 0 : Math.sin(t * 1.15) * .035 + Math.sin(t * 2.3) * .012, H = v.bas - v.haut, w = Math.min(H * .92, l * 1.02), yS = v.haut + H * .885;
  s.yEau = yS + w * .115; s.maj(dt); s.effacer(); s.dessinerFond(th); s.ambiance(); s.debut(); const g = s.g; g.save(); g.translate(l / 2, yS); g.rotate(-th); if (s.banquise) g.drawImage(s.banquise, -w * .56, -w * .09, w * 1.12, w * .87);
  const L = v.tour, som = L.reduce((n, [r]) => n + ANIMAUX[r].hauteur * .82, v.coiffe), k = Math.min((yS - v.haut) * .985 / som, l * v.part / Math.max(...L.map(([r]) => ANIMAUX[r].largeur))); let y = -H * .010, dec = 0; g.rotate(-th * 1.3);
  if ((v.repos -= dt) < 0) saluer(false);
  L.forEach(([r, tenue], i) => {
    const F = ANIMAUX[r], D = F.diametre * k, e = s.etatDe('e' + i), o = v.salut.find((q) => q.i === i); if (o && (o.t -= dt) <= 0) { v.salut.splice(v.salut.indexOf(o), 1); e.sv += 8; e.ola = 1.15; e.joie = .7; e.saut = { t: 0, h: i === L.length - 1 ? .30 : .10, d: .32 }; if (o.son) { Son.noteOla([7, 4, 0, 4, 7][i % 5]); if (i === L.length - 1) Son.voix(r, { v: .7, delai: .06 }); } }
    s.vivre(e, { x: 0, y: 0, a: 0 }, dt, { cible: { x: Math.sin(t * .7) * 3, y: 1.2 + Math.cos(t * .5) } }); if (e.saut) { const u = (e.saut.t += dt) / e.saut.d; if (u >= 1) e.saut = null; else dec += e.saut.h * 4 * u * (1 - u) * k; }
    let chute = 0; if (v.arrive) { const u = borne((v.t - .05 - i * .10) / .26, 0, 1); chute = (1 - u * u) * (yS + D); if (u >= 1 && !e.pose) { e.pose = true; e.sv -= 7; e.joie = .5; Son.jouer('toc', { v: .28, r: 1 + i * .09, min: 0 }); } }
    const h2 = F.hauteur * k * .41; y -= h2; if (!chute || chute < yS + D) { g.save(); g.translate(Math.sin(t * 1.3 + i) * k * .028 * i, y - dec - chute); g.rotate(Math.sin(t * 1.3 + i * .7) * .016 * i); if (i && !chute) ombrePortee(g, r, tenue, D * 1.04); dessinerAnimal(g, r, tenue, D, e); modeler(g, r, tenue, D, 0, s.amb); g.restore(); } y -= h2; dec -= e.s * F.hauteur * k * .8;
  }); g.restore(); s.eau(); s.particules();
}
function placer() {
  const v = vue, s = scene, c = toiles[1]; v.lu = .4; if (c.clientWidth !== s.l || c.clientHeight !== s.h) s.mesurer(); const r = c.getBoundingClientRect(), e = r.height / Math.max(1, s.h) || 1, lire = (q, b) => { const x = v.hote.querySelector(q)?.getBoundingClientRect(); return x?.height ? ((b ? x.bottom : x.top) - r.top) / e : null; };
  const haut = (lire('h2', true) ?? s.h * .16) + 18, bas = (lire('.boutons') ?? s.h * .72) - 2; v.haut = v.haut === undefined ? haut : v.haut + (haut - v.haut) * .5; v.bas = v.bas === undefined ? bas : v.bas + (bas - v.bas) * .5; if (Math.abs(haut - v.haut) + Math.abs(bas - v.bas) > 1) v.lu = .02;
}
