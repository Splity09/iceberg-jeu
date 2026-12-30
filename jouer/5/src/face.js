import { ANIMAUX, FACE, GEANT, TEMPS } from './regles.js';
import { Scene, alea, borne, chaufferSur, etatNeutre } from './rendu.js';
import { Fond, image } from './fond.js';
import * as Son from './audio.js';
import * as J from './partie.js';
import { S } from './donnees.js';
import { I } from './icones.js';
import { nouvelleGraine } from './code.js';
import { doigts } from './doigts.js';
import { T, langue } from './textes.js';
import * as Portail from './portail.js';

export let F = null;             // le match en cours
let app, ui, haut = null, reserve = null, couronne = null; image('ui/ic_couronne.webp').then((i) => { couronne = i; }).catch(() => {});
const $ = (q, r = ui) => r.querySelector(q), rien = () => {};

export function ouvrir({ scene, fond, troupe, charger, quitter, passer = null }) {
  app = document.querySelector('#app'); ui = document.querySelector('#ui'); ui.innerHTML = document.querySelector('#derriere').innerHTML = ''; app.className = 'face';
  haut = reserve?.every((c) => !c.gl2d?.perdu) ? reserve : ['fond', 'scene'].map((c) => { const k = document.createElement('canvas'); k.className = `duHaut ${c}`; return k; }); reserve = haut; for (const k of haut) document.querySelector('#vignette').before(k);
  const fond2 = new Fond(haut[0]), scene2 = new Scene(haut[1], fond2); 
  for (const c of ['plans', 'a', 'id', 'monde', 'im', 'om', 'brut', 'rangs', 'rubans', 's', 'qualite']) fond2[c] = fond[c]; scene2.pair = !scene.pair; fond.duo = fond2.duo = true;
  Object.assign(scene2, { banquise: scene.banquise, amb: scene.amb, idCarte: scene.idCarte, ambiants: [] });
  F = { cotes: [scene, scene2].map((s, k) => ({ k, scene: s, fond: k ? fond2 : fond, P: null, victoires: 0, pret: false, O: null })), manche: 0, boules: [], averse: [], pause: false, etape: 'attente', t: 0, troupe, quitter, passer }; ajuster(); chaufferSur(scene2.g, troupe.flatMap((L, r) => L.map((x) => [r, x])));
  for (const c of F.cotes) c.O = { main: rien, guider: rien, score: rien, vignette: rien, palier: rien, record: rien, libre: rien, garder: rien, finir: rien, charger, perdu: () => perdre(c), pret: () => pret(c), boule: () => lancerBoule(c) };
  ui.innerHTML = `<div class="duo"><div class="cote sommet"><div class="manches"></div></div><div class="cote pied"><div class="manches"></div></div><div class="couture"><button class="rondBt" data-f="pause" aria-label="${T.pause}">${I.pause}</button></div></div>`;
  F.dom = [$('.cote.pied'), $('.cote.sommet')]; $('.duo').addEventListener('click', (e) => { const b = e.target.closest('[data-f]'); if (!b) return; Son.jouer('touche'); Son.vibrer(0); ({ pause: arreter, reprendre, rejouer: () => { if (!Portail.videos()) return revanche(); if (!Portail.occupe()) Portail.entracte(() => Son.suspendre(true), () => Son.suspendre(document.hidden)).then(() => { if (F?.etape === 'fini') revanche(); }); }, sortir: () => F.quitter(), passer: () => F.passer() })[b.dataset.f](); });
  F.cotes.forEach((c, k) => brancher(c, k ? haut[1] : scene.c)); compter(); manche(); Son.relancer(S.carte); Son.musique(S.carte);
}
export function ajuster() {
  if (!F) return; F.large = Portail.actif && app.clientWidth > app.clientHeight; app.classList.toggle('large', F.large); for (const { scene: s } of F.cotes) { if (F.large) { delete s.vueH; delete s.niveauEau; } else { s.vueH = 12; s.niveauEau = .80; } s.mesurer(); }
}
const touches = (k) => (k ? [langue === 'fr' ? 'Q' : 'A', 'D'] : ['←', '→']).map((t) => `<kbd>${t}</kbd>`).join('');
const passer = (de, l, x, y) => (F.large ? [x + (de ? -l : l), y] : [l - x, -y]);
export function fermer(scene) {
  if (!F) return; F.debrancher?.forEach((f) => f()); F.cotes[0].fond.duo = false; F = null; app.classList.remove('face', 'large'); haut?.forEach((c) => { c.gl2d?.liberer(); c.width = c.height = 1; c.remove(); }); haut = null; delete scene.vueH; delete scene.niveauEau; scene.mesurer(); Son.etouffer(0);
}
function brancher(c, toile) {
  const sens = () => (c.k && !F?.large ? -1 : 1), r = toile.getBoundingClientRect(), ech = r.width / Math.max(1, toile.clientWidth) || 1; const D1 = doigts(); c.O.ecart = () => D1.ecart() * sens() / ech; const L = F.debrancher || (F.debrancher = []), sur = (o, t, f) => { o.addEventListener(t, f); L.push(() => o.removeEventListener(t, f)); };
  sur(toile, 'pointerdown', (e) => { if (e.button > 0 || !F) return; D1.poser(e.pointerId, e.clientX); if (F.pause) return; Son.reveiller(); try { toile.setPointerCapture(e.pointerId); } catch {} if (F.etape === 'attente') pret(c); else if (F.etape === 'chute' && F.t > 2.7) F.t = Math.max(F.t, 3.31); });      // dès que la boule finale est posée, un appui passe à la suite
  sur(toile, 'pointermove', (e) => { const d = D1.bouger(e.pointerId, e.clientX, e.timeStamp) * sens() / ech; if (!d || !F || F.pause) return; if (c.P.attend) { c.essai = borne((c.essai || 0) + d / (c.scene.s * c.scene.cam.z), -2.6, 2.6); c.P.tour.cible = c.essai; return; } J.dans(c, () => J.glisser(d)); });
  const leve = (e) => D1.lever(e.pointerId); sur(toile, 'pointerup', leve); sur(toile, 'pointercancel', leve);
  const T = c.k ? { d: 1, a: -1, q: -1 } : { ArrowLeft: -1, ArrowRight: 1 }, cle = (e) => (e.key.length === 1 ? e.key.toLowerCase() : e.key), on = new Set(), dire = () => { let s = 0; for (const t of on) s += T[t]; s *= sens(); J.dans(c, () => { c.P.touche = borne(s, -1, 1); }); if (s && F.etape === 'attente') pret(c); };
  sur(window, 'keydown', (e) => { const t = cle(e); if (T[t] && F) { e.preventDefault(); if (e.repeat) return; Son.reveiller(); on.add(t); dire(); } }); sur(window, 'keyup', (e) => { if (on.delete(cle(e)) && F) dire(); }); sur(window, 'blur', () => { on.clear(); if (F) dire(); });
}

function manche() {
  const graine = nouvelleGraine(), cran = Math.min(2, F.manche); F.boules = F.averse = []; F.etape = F.manche ? 'reprise' : 'attente'; F.t = 0; Son.cran(cran); Son.fete(0, .1); Son.etouffer(0);
  for (const c of F.cotes) { c.pret = false; c.essai = 0; c.neige = 0; c.gagne = false; c.plop = null; J.dans(c, () => J.lancer('face', { graine, troupe: c.k ? F.troupe.map((x) => [...x].reverse()) : F.troupe, cran })); if (!F.manche) c.dom = F.dom[c.k]; $('.glisse', F.dom[c.k])?.remove(); if (!F.manche) F.dom[c.k].insertAdjacentHTML('beforeend', F.large ? `<div class="glisse touches">${touches(c.k)}</div>` : `<div class="glisse"><i></i>${I.geste}</div>`); }
}
function pret(c) {
  if (c.pret || F.etape !== 'attente') return; c.pret = true; $('.glisse', F.dom[c.k])?.remove(); const m = c.P.tour, s = m.sommet(), e = c.scene.etatDe(m.L.at(-1).id); e.joie = 2; e.ola = 1.2; e.sv += 9; Son.voix(m.L.at(-1).rang, { v: .6 }); Son.jouer('point', { v: .9, r: c.k ? 1.26 : 1 }); Son.vibrer(1); c.scene.pluie(6, s.x, s.y + .6);
  if (F.cotes.every((x) => x.pret)) { F.etape = 'depart'; F.t = 0; }
}
function partir() { F.etape = 'jeu'; Son.jouer('libre', { v: .8 }); Son.vibrer(2); for (const c of F.cotes) { c.P.attend = false; c.P.tour.cible = c.essai || 0; c.scene.etatDe(c.P.tour.L[0].id).joie = 1; } }
function perdre(c) {
  if (F.etape !== 'jeu') return; F.etape = 'chute'; F.t = 0; const g = F.cotes[1 - c.k], m = g.P.tour; g.victoires++; g.gagne = true; m.triompher(); for (const q of m.L) g.scene.etatDe(q.id).joie = 9; g.P.astres = []; F.boules = F.boules.filter((b) => b.vers === c.k && b.t > 0); compter(g.k); renverser(c);
  setTimeout(() => { if (!F || !g.gagne) return; g.scene.confettis(); Son.jouer('record', { v: .9 }); Son.voix(4, { v: .5, delai: .25 }); }, 420);
}
function finMatch() {
  F.etape = 'fini'; F.t = 0; const g = F.cotes.find((c) => c.gagne); if (g) g.matchs = (g.matchs || 0) + 1; compter(-1, true); $('.couture').innerHTML = `${F.passer ? `<button class="rondBt" data-f="passer" aria-label="${T.passer}">${I.partage}</button>` : ''}<button class="rondBt grand" data-f="rejouer" aria-label="${T.rejouer}">${I.rejouer}</button><button class="rondBt" data-f="sortir" aria-label="${T.accueil}">${I.maison}</button>`; $('.couture').classList.add('ouverte'); Son.cran(0); Son.relancer(S.carte);
}
const coudre = () => { $('.couture').classList.remove('ouverte'); $('.couture').innerHTML = `<button class="rondBt" data-f="pause" aria-label="${T.pause}">${I.pause}</button>`; };
function revanche() { coudre(); F.manche = 0; for (const c of F.cotes) c.victoires = 0; compter(); Son.relancer(S.carte, true); manche(); for (const c of F.cotes) pret(c); }
function compter(neuf = -1, fin = false) { const total = F.cotes.reduce((n, c) => n + (c.matchs || 0), 0); F.cotes.forEach((c, k) => { $('.manches', F.dom[k]).innerHTML = Array.from({ length: FACE.manches }, (_, i) => I.etoile.replace('"et"', `"et ${i < c.victoires ? '' : 'non'} ${k === neuf && i === c.victoires - 1 ? 'neuf' : ''}"`)).join('') + (fin && total > 1 ? `<b class="matchs">${I.couronne}${c.matchs || 0}</b>` : ''); }); }
export function arreter() { if (!F || F.pause || F.etape === 'fini') return; F.pause = true; Son.etouffer(.8); $('.couture').classList.add('ouverte'); $('.couture').innerHTML = `<button class="rondBt grand" data-f="reprendre" aria-label="${T.reprendre}">${I.jouer || I.fleche}</button><button class="rondBt" data-f="sortir" aria-label="${T.accueil}">${I.maison}</button>`; }
function reprendre() { F.pause = false; F.souffle = J.SOUFFLE; for (const c of F.cotes) J.dans(c, J.souffler); Son.etouffer(0); coudre(); }

const ecran = (sc, x, y) => ({ x: sc.l / 2 + (x - sc.cam.x) * sc.s * sc.cam.z, y: sc.ecranY(y) });
function lancerBoule(c) {
  if (F.etape !== 'jeu') return; const o = F.cotes[1 - c.k], s = c.P.tour.sommet(), p = ecran(c.scene, s.x, s.y + .7), but = o.P.tour.sommet(), e = c.scene.etatDe(c.P.tour.L.at(-1).id); e.ola = 1.3; e.joie = 1; e.sv += 7;
  F.boules.push({ vers: o.k, cote: Math.floor(c.P.tour.temps / TEMPS / 2 + .25) % 2 ? 1 : -1, t: -FACE.elan, x0: p.x, u0: p.y, px: p.x, pu: p.y, e: 1, x: but.x, trace: [], tour: alea(-4, 4) }); c.scene.flocons(s.x, s.y + .6, 5, .8);
}
function boules(dt) {
  const [la] = F.boules; for (const b of F.boules) {
    if (b === la) b.t += dt; if (b.t < 0) { const c = F.cotes[1 - b.vers], T1 = c.P.tour; if (T1.etat === 'perdu') { b.fini = true; continue; } const s = T1.sommet(), p = ecran(c.scene, s.x, s.y + .55); b.x0 = b.px = p.x; b.u0 = b.pu = p.y; b.e = .25 + .75 * (1 + b.t / FACE.elan); b.x = F.cotes[b.vers].P.tour.sommet().x; continue; }
    if (!b.parti) { b.parti = true; Son.jouer('zip', { v: .9 }); Son.vibrer(1); }
    const o = F.cotes[b.vers], c = F.cotes[1 - b.vers], sc = o.scene, l = sc.l, k = b.t / FACE.vol, m = o.P.tour, vivant = m.etat !== 'perdu', som = vivant ? m.sommet() : { x: b.x, y: b.haut ?? 2 }; b.haut = b.haut === undefined ? som.y : b.haut + (som.y - b.haut) * Math.min(1, dt * 5);      // un doudou se pose pendant le vol : elle vise le nouveau sommet en douceur
    if (vivant && k < FACE.vise) b.x += (som.x - b.x) * Math.min(1, dt * 12);
    const a = ecran(sc, b.x, b.haut - .5), [xa, ua] = passer(b.vers, l, a.x, a.y), v = Math.min(k, 1.7), mi = (b.x0 + xa) / 2, saute = Math.sin(Math.min(1, k) * Math.PI), arc = F.large ? 0 : b.cote * Math.min(FACE.courbe * sc.s, Math.max(0, (b.cote > 0 ? l - mi : mi) - sc.s));
    b.px = b.x0 + (xa - b.x0) * v + arc * saute; b.pu = b.u0 + (ua - b.u0) * v - (F.large ? Math.max(sc.s * .6, Math.min(FACE.courbe * 2 * sc.s, Math.min(b.u0, ua) - sc.s)) * saute : 0); b.e = 1 + saute * .75; if (k > 1) b.e = Math.max(.25, 1 - (k - 1) * 1.1); b.trace.unshift([b.px, b.pu, b.e]); if (b.trace.length > 14) b.trace.pop();
    if (k > FACE.vise && !b.vu && vivant) { b.vu = true; const q = sc.etatDe(m.L.at(-1).id); q.peur = Math.max(q.peur, .7); q.sv += 4; Son.jouer('ola2', { v: .5, r: .8 }); }
    if (k >= 1 && !b.arrive) {
      b.arrive = true; if (!vivant || o.gagne) continue; const d = som.x - b.x;
      if (Math.abs(d) < FACE.large) { b.fini = true; const s = F.large ? (b.vers ? -1 : 1) : Math.sign(arc * Math.PI - (xa - b.x0)) || b.cote; m.frapper(s); o.neige = 3.2; sc.secousse = .16; sc.flocons(som.x, som.y - .3, 16, 1.7); sc.part({ k: 'onde', x: som.x, y: som.y - .5, r: .5, r2: 3, vie: .45, coul: '#ffffff' }); const L = m.L.slice(-7); for (const q of L) sc.etatDe(q.id).peur = .8; Son.jouer('neige', { v: 1 }); Son.jouer('rate', { v: 1 }); Son.jouer('eclat', { v: .5, r: .8 }); Son.voix(m.L.at(-1).rang, { v: .55, r: .75 }); Son.vibrer(2); const f = c.P.tour.etat !== 'perdu' && c.P.tour.L.slice(-6); if (f) for (const q of f) c.scene.etatDe(q.id).joie = 1.2; }
      else { for (const q of m.L.slice(-5)) { const e = sc.etatDe(q.id); e.joie = 1.2; e.peur = 0; } Son.jouer('ouh', { v: .8 }); Son.voix(m.L.at(-1).rang, { v: .5, r: 1.2, delai: .16 }); Son.jouer('point', { v: .5 }); }      // esquivée !
    }
    if (k > 1.7) b.fini = true;
  }
  F.boules = F.boules.filter((b) => !b.fini);
}
function dessinerBoules(c) {
  const sc = c.scene; if (!F.boules.length) return; sc.ecran((g) => {
    for (const b of F.boules) { const ici = b.vers !== c.k, P = ([x, u]) => ici ? [x, u] : passer(1 - b.vers, sc.l, x, u), R = FACE.boule * sc.s, [x, y] = P([b.px, b.pu]); if (x > -3 * R * b.e && x < sc.l + 3 * R * b.e && y > -3 * R * b.e && y < sc.h + 3 * R * b.e) sc.bouleDeNeige(x, y, R * b.e, { t: b.t, trace: b.trace.map((q) => [...P(q), q[2] / b.e]), ratee: b.arrive }); }
    g.globalAlpha = 1;
  });
}
const taille = (sc) => sc.s * Math.max(.85, sc.cam.z);      // chez le gagnant, ils tombent tout près de nous, même quand sa vue a reculé
function renverser(c) {
  if (F.large) return;      // côte à côte, il n'y a rien au-dessous : la tour tombe toute chez elle
  const sc = c.scene, m = c.P.tour, n = m.L.length, L = m.corps.slice(0, n).filter((q) => q.rang !== GEANT).reverse().slice(0, Math.min(FACE.deborde, n >> 1)); m.corps = m.corps.filter((q) => !L.includes(q));
  const R = m.corps.slice(0, n - L.length).at(-1), T1 = Math.sqrt(2 * Math.max(1, R.y) / m.gFin), D = c.P.camY0 + (sc.yEau - sc.h * .575) / sc.s; c.P.suivis = [{ q: { get x() { return R.x; }, get y() { return -D * (m.tFin / T1) ** 2; } }, y0: 0 }];      // ceux que la vue suivait sont partis : elle arrive à la mer avec le plus haut de ceux qui restent
  F.averse = L.map((q, i) => { const p = ecran(sc, q.x, q.y); return { ...q, vers: 1 - c.k, t: -.26 - i * .06, x: p.x, u: p.y, u0: p.y, z0: sc.s * sc.cam.z, a0: q.a, v: sc.h * .62, vx: (i % 3 ? sc.l * (.12 + .76 * ((i * .618 + .2) % 1)) - p.x : 0) / 1.1, tour: i % 2 ? Math.PI : -Math.PI, e: { ...etatNeutre(), humeur: 'peur', bouche: .9 } }; });
}
function couler(dt) {
  for (const q of F.averse) {
    const g = F.cotes[q.vers], sc = g.scene; if ((q.t += dt) < 0) continue; q.v += sc.h * 1.35 * dt; q.u -= q.v * dt; q.x += q.vx * dt; const r = ANIMAUX[q.rang].diametre * .5 * taille(sc), x = sc.l - q.x, y = -q.u, s = g.P.tour.sommet(), T1 = ecran(sc, s.x, s.y); if (y > 0) { q.e.humeur = 'joie'; q.e.bouche = .8; }
    if (!q.bond && y > T1.y - r && y < T1.y + r * 2 && Math.abs(x - T1.x) < r * 1.7) { q.bond = q.t; q.v = -sc.h * .62; q.vx = (x < T1.x ? 1 : -1) * sc.l * alea(.35, .7); const e = sc.etatDe(g.P.tour.L.at(-1).id); e.sv += 8; Son.jouer('pose' + q.rang, { v: .5, r: 1.2 }); Son.voix(q.rang, { v: .35, r: 1.25 }); }
    if (y > 0 && sc.ecranY(0) < y) { q.fini = true; const X = sc.cam.x + (x - sc.l / 2) / sc.s / sc.cam.z; sc.plouf(X, .7); sc.nager(q.rang, q.tenue, X); Son.jouer('plouf', { v: .6, r: 1.1 }); } else if (y > sc.h + r * 2) q.fini = true;
  }
  F.averse = F.averse.filter((q) => !q.fini);
}
function dessinerAverse(c) {
  const sc = c.scene, z = sc.s * sc.cam.z; for (const q of F.averse) {
    const ici = q.vers !== c.k, [x, u] = ici ? [q.x, q.u] : [sc.l - q.x, -q.u], k = borne((q.u0 - q.u) / (q.u0 + sc.h * .35), 0, 1), d = (q.z0 + (taille(F.cotes[q.vers].scene) - q.z0) * k) * (1 + .4 * Math.sin(k * Math.PI)); if (u < -d * 2 || u > sc.h + d * 2) continue;
    const a = q.a0 + q.tour * k * k * (3 - 2 * k) + (q.bond ? (q.t - q.bond) * q.tour * 1.4 : 0) + (ici ? 0 : Math.PI); q.e.bras = .7 + Math.sin(q.t * 26 + q.id) * .5; sc.animal({ rang: q.rang, tenue: q.tenue, x: sc.cam.x + (x - sc.l / 2) / z, y: sc.cam.y + (sc.yEau - sc.h / 2 - (u - sc.h / 2) / sc.cam.z) / sc.s, a: Math.atan2(Math.sin(a), Math.cos(a)), e: d / z, libre: true, vite: true }, q.e);
  }
}
function coiffer(c, dt) {
  const m = c.P.tour, r = c.P.poses?.at(-1), sc = c.scene, g = sc.g; if (m.etat === 'perdu' || !r) return; const F1 = ANIMAUX[m.L.at(-1).rang], s = sc.s; if (c.neige > 0) c.neige -= dt; if (c.neige <= 0 && !c.gagne) return;
  g.save(); g.translate(sc.X(r.x), sc.Y(r.y)); g.rotate(-r.a); const y = -F1.hauteur * .50 * s, l = F1.largeur * .21 * s;
  if (c.neige > 0 && !c.gagne) { sc.bonnet(y, l, c.neige); }
  if (c.gagne && couronne) { const k = Math.min(1, (F.etape === 'chute' ? Math.max(0, F.t - .35) : 9) * 3.5), w = 1.75 * s * (k < 1 ? k * (2.4 - 1.4 * k) : 1), h = w * couronne.height / couronne.width; if (k > 0) g.drawImage(couronne, -w / 2, y - h * .72 - (1 - k) * 2 * s, w, h); }
  g.restore();
}

function moquerie(dt) {
  const c = F.cotes.find((x) => !x.gagne), sc = c.scene; if (!c.plop && F.t > 1.75) { const n = [...sc.nageurs].filter((x) => x.t > .5).sort((a, b) => Math.abs(a.but) - Math.abs(b.but))[0]; if (n) c.plop = { n, y: sc.milieu + sc.h / 2 / sc.s / sc.cam.z + .6, v: 0 }; } const q = c.plop; if (!q || q.fini) return;
  const d = Math.min(1.75, ANIMAUX[q.n.rang].diametre * .86), haut = .12 + d * .72; q.v += 26 * dt; q.y -= q.v * dt; if (q.y <= haut) { q.fini = true; q.n.neige = 1; q.n.plop = 1; sc.flocons(q.n.but, haut, 10, .7); Son.jouer('neige', { v: .9 }); Son.voix(q.n.rang, { v: .5, r: .8, delai: .12 }); Son.vibrer(1); return; }
  const g = sc.g, x = sc.X(q.n.but), y = sc.Y(q.y), r = .24 * sc.s; J.dans(c, () => { sc.debut(); const o = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); o.addColorStop(0, '#fff'); o.addColorStop(1, '#b4d4f0'); g.fillStyle = o; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
}

export function jouer(dt) {
  if (F.pause) { for (const c of F.cotes) { c.scene.t += dt * .4; c.scene.dt = 0; if (c.scene.efface || c.scene.g.vide) J.dans(c, () => { J.jeu(0); c.scene.debut(); coiffer(c, 0); }); else c.scene.dessinerFond(0); } return; }
  if (F.souffle > 0) F.souffle -= dt; else F.t += dt; if (F.etape === 'depart' && F.t > .75) partir(); if (F.etape === 'reprise' && F.t > .9) partir(); if (F.etape === 'jeu' || F.etape === 'chute') boules(F.souffle > 0 ? 0 : dt); couler(F.souffle > 0 ? 0 : dt);
  for (const c of Math.random() < .5 ? F.cotes : [F.cotes[1], F.cotes[0]]) J.dans(c, () => {
    const m = c.P.tour; if (c.P.attend) { m.X += ((c.essai || 0) - m.X) * Math.min(1, dt * 14); m.th = 0; if (c.P.touche) c.essai = borne((c.essai || 0) + c.P.touche * 6 * dt, -2.6, 2.6); }
    if (c.gagne && F.etape !== 'jeu') { for (const q of m.L.slice(-9)) c.scene.etatDe(q.id).joie = 1; if (Math.random() < dt * 3) c.scene.pluie(5, alea(-3, 3), m.sommet().y + 3); }
    J.jeu(dt); dessinerBoules(c); c.scene.debut(); dessinerAverse(c); coiffer(c, dt);
  });
  if (F.etape === 'chute' || F.etape === 'fini') moquerie(dt);
  const M = F.cotes.map((c) => c.P.mix); if ((F.son = (F.son || 0) - dt) < 0 && F.etape === 'jeu') { F.son = .2; Son.fete(Math.max(...M.map((x) => x.fete)) || .4, .2); Son.intensite(Math.max(...M.map((x) => x.force))); }
  if (F.etape === 'chute' && F.t > 3.3) { if (F.cotes.some((c) => c.victoires >= FACE.manches)) finMatch(); else { F.manche++; Son.relancer(S.carte, true); manche(); } }
}
