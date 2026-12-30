import { ANIMAUX, ARC, BALEINE, CIEL, DOUCEUR, ETAGE, GEANT, GLACE, LUNE, POUCE, TOUR } from './regles.js';
import { Tour, vivacite, epaisseur } from './tour.js';
import { alea, borne, etatNeutre, lerp } from '../rendu.js';
import { Son } from '../film.js';
import { S, jourISO, sauver, statsDe } from '../donnees.js';
import { LEGENDES, RANG, butDe } from '../legendes.js';
import { choisir, duJour, ranger, vedette } from '../vedettes.js';
import { image, plusTard } from '../fond.js';
import { nomPerso } from '../persos.js';

export let P = null;
export const oublier = () => { P = null; };
let O, scene, fond;                 // outils d'interface fournis par main.js
export function relier(o) { O = o; ({ scene, fond } = o); }
const pan = (x) => borne(x / 5, -.8, .8), vers = (a, b, dt, v) => a + (b - a) * (1 - Math.exp(-dt * v));
const novice = () => S.tutoP < 1;      // sa leçon à elle : la main d'exemple, tant que quatre bonnes pichenettes ne se sont pas suivies
let couronne = null; image('ui/ic_couronne.webp').then((i) => { couronne = i; }).catch(() => {});

export function lancer(mode = 'solo', { joueur = null, graine, cible = 0, best: sien = 0, troupe, bloc = null }) {
  const suite = P?.phase === 'fini', moi = statsDe(joueur, 'pichenette'), n = moi.parties - moi.avant, jour = mode === 'solo' ? duJour() : null, best = cible || sien;
  P = { mode, joueur, graine, cible, best, record: sien, but: best, troupe, jour: jourISO(), carte: S.carte, creature: bloc, fanions: [], deja: [], gardes: [], prises: [], partis: [], pieces: 0, duree: 0, oisif: 0, phase: 'jeu', pause: false, attend: true, gel: 0, zoom: suite ? P.zoom : 0, phi: 0, g: null, leve: suite, haut: 0, ciel: { vit: 0, v: 1 } };
  const sorte = (q) => {
    if (best && q.n === best + 1 && !P?.suite) q.or = true; if (q.rang === GEANT) return; if (bloc && q.n === bloc.n) { q.genre = 'legende'; q.rang = RANG; q.tenue = { f: bloc.nom }; return; }
    if (q.genre !== 'rare') return; const v = jour && !jour.pris && !P.deja.length ? vedette(jour.id) : choisir(q.rang, q.rare, P.deja); P.deja.push(v.id); q.vid = v.id; q.rang = v.rang; q.rare = v.rare; q.tenue = v.look; P.gardes.push([v.rang, v.look, v.id]); O.charger(v.rang, v.look);
  };
  if (bloc) O.charger(RANG, { f: bloc.nom }); P.tour = new Tour(graine, evenement, { douceur: DOUCEUR, sorte });
  if (P.tour.lecon = novice()) P.tour.e = Math.sign(P.tour.e || 1) * .85;      // première tour : elle penche franchement, on voit pourquoi la main pousse de ce côté
  scene.vider(suite); scene.fixe = { y: 0 }; fond.nu = true; { const m0 = (scene.yEau - scene.h / 2) / scene.s; scene.but = altitude(LUNE) + m0; scene.arc = altitude(ARC) + m0 + SUR_ARC * scene.h / scene.s; } fond.eveil = fond.eveilArc = -1; fond.agite = 0; Son.cran(0); Son.fete(0, .1); Son.relancer(S.carte, true); Son.etouffer(0);
  P.tour.L.forEach((q, i) => { const e = scene.etatDe(q.id); e.tombe = { t: -i * .045, y: 8 }; }); Son.jouer('ola', { v: .35, min: 0 });      // ils pleuvent les uns sur les autres : une demi-seconde, et la tour est là
  return P;
}
function costumer(q) {
  if (!q.tenue) { let L = P.troupe[q.rang]; const vus = P.derniers || (P.derniers = []), neufs = L.filter((t) => !vus.includes(nomPerso(q.rang, t))); if (neufs.length) L = neufs; else if (L.length > 1) L = L.filter((t) => nomPerso(q.rang, t) !== vus.at(-1)); q.tenue = L[Math.floor(q.sort * L.length) % L.length]; vus.push(nomPerso(q.rang, q.tenue)); if (vus.length > 3) vus.shift(); }
  return q;
}
export const tenueDe = (q) => costumer(q).tenue;

const seuil = () => scene.l * POUCE.seuil;
export function toucher(x = null, t = performance.now()) {
  if (!P || P.pause) return; if (P.phase === 'chute') { if (P.tour.tFin > .2) finir(); return; } if (P.phase !== 'jeu') return; if (x !== null) P.g = { x0: x, x, av: t, dep: null, fait: false, bouton: !P.oisif };      // `bouton` : ce doigt vient de « Rejouer », posé avant la première image
}
export function glisser(x, t = performance.now()) {
  const g = P?.g; if (!g || g.fait || P.pause || P.phase !== 'jeu') return; const d = x - g.x0, n = Math.abs(d), L = seuil(), avant = Math.abs(g.x - g.x0);
  if (g.dep === null) { if (n > L * .06) g.dep = Math.max(g.av, t - 20); else if (t - g.av > 120) g.x0 = x; }      // un doigt posé qui dérive lentement n'est pas un départ
  if (n >= L) { const fin = n > avant && avant < L ? g.av + (t - g.av) * (L - avant) / (n - avant) : t; g.x = x; return partir(Math.sign(d), Math.max(.012, (Math.max(fin, g.dep + 8) - g.dep) / 1000)); }      // le moment exact où le seuil est passé, entre deux relevés
  g.x = x; g.av = t;
}
export function relever(x = null, t = performance.now()) {
  const g = P?.g; if (!g) return; P.g = null; if (x === null || g.fait || P.pause || P.phase !== 'jeu') return; const d = x - g.x0;
  const n = Math.abs(d); if (n > POUCE.petit) return void partir(Math.sign(d), Math.max(.012, (t - (g.dep ?? g.av)) / 1000) * seuil() / n, lerp(.5, 1, borne(n / seuil(), 0, 1))); if (n > 8 || g.bouton) return;
  const q = P.tour.L[0]; if (!q) return; const e = scene.etatDe(q.id); e.sv += 9; e.joie = .7; e.ola = 1.1; Son.voix(q.rang, { v: .4, r: 1.2 }); Son.vibrer(0); P.montre = 1.6;
}
export function clavier(s, t = .08) { if (P && !P.pause && P.phase === 'jeu') partir(s, t); }
function partir(s, t, part = 1) { if (P.g) P.g.fait = true; P.gel = 0; P.attend = false; P.oisif = 0; P.vif = vivacite(t) * part; P.tour.chiper(s, t, part); }
export function redresser() {
  const m = P?.tour; if (!m?.redresser()) return false; for (const q of m.L) q.or = false; Object.assign(P, { phase: 'jeu', pause: false, attend: true, but: 0, oisif: 0, gel: 0, arrive: false, pluie: false, eau: 0, g: null, montre: 0, partis: [], haut: 0, ciel: { vit: 0, v: 1 } });
  scene.mesurer(); scene.vider(true); scene.fixe = { y: 0 }; fond.nu = true; fond.agite = 0; Son.cran(0); Son.fete(feteDe(m.score), .3); Son.relancer(P.carte, true); Son.etouffer(0); m.L.forEach((q, i) => { const e = scene.etatDe(q.id); e.peur = 0; e.joie = 1.4; e.ola = 1; e.tombe = { t: -i * .045, y: 8 }; }); Son.jouer('sauve', { v: .8 }); Son.vibrer(2); return true;
}
export const SOUFFLE = .9;
export function souffler() { if (P && P.phase === 'jeu' && !P.attend) P.gel = SOUFFLE; }

const feteDe = (n) => n < ETAGE ? 0 : P.but && n > P.but ? 1.1 : Math.round(20 * Math.min(1, .55 + .45 * (n - ETAGE) / (borne(P.but || 0, 25, 60) - ETAGE + 1))) / 20;
function evenement(e, d) {
  if (!P?.tour) return; const m = P.tour, sc = scene;
  if (e === 'part') {
    const { q, s, bien } = d, r = P.bas || { x: m.pied, y: GLACE.surface + 1, a: 0 }, f = sc.etatDe(q.id), gros = q.rang === GEANT; costumer(q); f.joie = 9; f.ola = 0; f.sv -= 6; P.partis.push({ q, s, x: r.x, y: r.y, a: r.a, vx: s * lerp(13, 21, P.vif ?? .5) * (gros ? .8 : 1), vy: lerp(6.5, 4.5, P.vif ?? .5), va: -s * lerp(5, 11, P.vif ?? .5) * (gros ? .4 : 1), t: 0 });
    m.L.forEach((c, i) => { const a = sc.etatDe(c.id); a.sv -= 2.6 * .86 ** i; }); O.score(m.score); Son.jouer('pop', { v: .75, r: (gros ? .62 : 1.12 - q.rang * .07) * lerp(.94, 1.10, P.vif ?? .5), min: 0, pan: s * .35 }); Son.noteOla(15 - Math.min(15, bien ? m.serie : 0)); if (Math.random() < .35 || gros) Son.voix(q.rang, { v: gros ? .5 : .26, r: 1.18, delai: .03 }); Son.vibrer(gros ? 1 : 0);
    if (gros) { sc.secousse = .07; for (let i = 0; i < 12; i++) sc.part({ k: P.haut ? 'duvet' : 'goutte', x: s * alea(2.2, 3.4), y: .1, vx: s * alea(1, 5), vy: alea(3, 7), g: 15, r: alea(.07, .16), vie: .9, coul: P.haut ? '#fff' : sc.amb.lave ? '#ffb347' : '#eafcff', f: .99 }); }
    if (novice() && m.serie >= 4) { S.tutoP = 1; sauver(); } P.montre = novice() && !bien ? 1.2 : 0; Son.fete(feteDe(m.score), .5); prime(q, r);
    if (m.score % ETAGE === 0) O.garder(P);
  }
  else if (e === 'tasse') { const f = borne(d.vt / 17, .5, 1.3); m.L.forEach((c, i) => sc.etatDe(c.id).retard.push({ t: i * .018, f: 7.2 * f * .88 ** i })); Son.jouer('toc', { v: .5, r: alea(.96, 1.05), min: 0 }); Son.vibrer(0); }
  else if (e === 'pose') { costumer(d); const L = m.L, f = sc.etatDe(d.id); f.sv += 7; f.joie = .5; for (let i = L.length - 2, k = 0; i >= 0 && k < 4; i--, k++) sc.etatDe(L[i].id).retard.push({ t: .02 + k * .025, f: (d.rang === GEANT ? 7 : 4) * .7 ** k }); Son.jouer('pose' + d.rang, { v: d.rang === GEANT ? .5 : .20, min: 0 }); if (d.or) { Son.jouer('point', { v: .5, r: 1.5 }); f.joie = 2; } if (d.genre) Son.jouer('rare', { v: .5 }); }
  else if (e === 'sauve') { for (const c of m.L) { const a = sc.etatDe(c.id); a.joie = 1; a.peur = 0; a.ola = 1; } Son.jouer('ouh', { v: .45 }); Son.vibrer(1); }
  else if (e === 'plouf') { P.eau = (P.eau || 0) + 1; sc.plouf(d.x, d.rang === GEANT ? 1.3 : P.eau < 5 ? .6 : .3); const t = performance.now(); if (t - (P.dernierPlouf || 0) > 70) { P.dernierPlouf = t; Son.jouer('plouf', { r: 1.25 - d.rang * .1 + alea(-.05, .05), min: 0, pan: pan(d.x) }); Son.vibrer(1); } if (P.eau <= 5) sc.nager(d.rang, tenueDe(d), borne(d.x, -3.2, 3.2)); fond.agite = 1; if (m.corps.every((c) => c.mouille)) P.arrive = P.pluie = true; }
  else if (e === 'perdu') { P.phase = 'chute'; P.g = null; O.guider(null); Son.arreterBande(); Son.jouer('chute', { v: .9 }); Son.jouer('craque', { v: .8 }); [0, 1, 2].forEach((k) => m.L[k * 2] && Son.voix(m.L[k * 2].rang, { v: .45, r: .8 + k * .1, delai: k * .07 })); Son.vibrer(2); sc.secousse = .18; for (const c of m.corps) sc.etatDe(c.id).peur = 9; P.gel = .20; O.perdu(P); }      // le seul arrêt sur image du jeu : clic, la photo de la catastrophe
}
function prime(q, r) {
  const sc = scene;
  if (q.genre === 'rare') { const neuf = ranger(q.vid); P.prises.push({ id: q.vid, neuf }); P.pieces += [6, 25, 40, 100][neuf]; Son.jouer('rarePris', { v: neuf ? 1 : .7 }); Son.vibrer(2); }
  if (q.genre === 'legende') { const n = O.libre(); P.pieces += 30; P.creature = null; P.liberee = n; Son.jouer('libre', { v: .9 }); Son.vibrer(2); sc.pluie(18, r.x, r.y + 1.5); }
  if (q.or) { P.pieces += 15; O.record(); Son.jouer('record', { v: .9 }); Son.vibrer(3); sc.confettis(); for (const c of P.tour.L) { const a = sc.etatDe(c.id); a.joie = 1.6; a.ola = 1.2; } }
}
function finir() { if (P.phase === 'fini') return; P.phase = 'fini'; O.finir(P); }

export function jeu(dt) {
  if (!P) return; const m = P.tour, sc = scene; if (P.phase === 'jeu') { P.oisif += dt; if (P.gel > 0) P.gel -= dt; else if (!P.attend) { m.avancer(dt); P.duree += dt; } }
  else if (P.gel > 0) P.gel -= dt; else { m.avancer(dt * plonger(dt)); if (!P.prise && P.phase === 'chute') { P.prise = true; O.prise(); } if (P.phase === 'chute' && m.tFin > (P.arrive ? .35 : 1.05)) finir(); }
  if (P.phase === 'jeu') monter(m, P.gel > 0 ? 0 : dt); sc.fixe.y = P.haut; fond.agite *= Math.exp(-dt * 1.4);
  sc.maj(P.gel > 0 && P.phase !== 'jeu' ? dt * .05 : dt); sc.effacer(); cadrer(dt); sc.dessinerFond(); sc.debut();
  const bob = Math.sin(sc.t * 1.3) * .035, vivant = m.etat !== 'perdu'; P.phi = vers(P.phi, vivant ? -m.e * .028 : 0, dt, 9); nuage(false, bob); sc.glace(P.phi, bob, m.pied * .25); nuage(true, bob); if (P.leve) sc.dessinerNageurs(dt);
  if (vivant) tour(m, dt, bob); else chute(m, dt); partis(dt); mer(); sc.particules(); guider(m, dt); sc.efface = false;
}
const altitude = (n) => { const k = Math.floor(n / ETAGE), E = CIEL.etages, d = E.length - 1; return k <= d ? E[k] : E[d] + (k - d) * CIEL.suite; };
const SUR_ARC = .19;      // l'arc-en-ciel s'arrête dans le tiers haut de l'écran : ses deux nuages de chaque côté de la tour, sous le score
function monter(m, dt) {
  const c = P.ciel, g = P.g, a = altitude(m.score), r = a - P.haut; if (!r) return;
  c.v = vers(c.v, (g && !g.fait && g.dep !== null) || Math.abs(m.e) > TOUR.bout * CIEL.libre ? 0 : 1, dt, 20); const q = dt * c.v, k = CIEL.elan; c.vit += (r * k * k - 2 * k * c.vit) * q; P.haut += c.vit * q; if (r > .3) return; if (r < .01) { P.haut = a; c.vit = 0; }
  if (!P.arc && m.score >= ARC) { P.arc = true; fond.eveilArc = 0; saluer('libre', .9); for (let i = 0; i < 6; i++) Son.jouer('point', { v: .5, r: [1, 1.125, 1.25, 1.5, 1.667, 2][i], min: 0, delai: .1 + i * .17 }); }      // il se colorie, une note par couleur
  if (!P.lune && m.score >= LUNE) { P.lune = true; fond.eveil = 0; saluer('record', 1); }      // elle ouvre les yeux
}
function saluer(son, v) { scene.confettis(); Son.jouer(son, { v }); [2, 1, 0].forEach((k, i) => Son.voix(k, { v: .4, delai: .5 + i * .15 })); Son.vibrer(3); for (const c of P.tour.L) { const a = scene.etatDe(c.id); a.joie = 2.6; a.ola = 1.2; } }
function plonger(dt) {
  const c = P.ciel; if (!c.T) { if (!P.haut) return 1; Object.assign(c, { de: P.haut, u: 0, T: .35 + .35 * Math.min(1, P.haut / 100) }); }
  if (c.u < 1) { c.u = Math.min(1, c.u + dt / c.T); P.haut = c.de * (1 - c.u ** 2); if (c.u < 1) return .25 / c.T; c.t = 0; scene.plouf(P.tour.pied * .25, 1.2); Son.jouer('plouf', { v: .8, r: .75, min: 0 }); fond.agite = 1; }
  c.t += dt; P.haut = -Math.sin(c.t * 9) * .5 * Math.exp(-c.t * 4.2); return 1;
}
const coussin = () => fond.brut.nuage1 || fond.im.nuage1;      // blanc : on le reconnaît parmi les nuages teintés du décor
function nuage(devant, bob) {
  const sc = scene, c = P.ciel, n = coussin(), h0 = c.T ? c.de : P.haut, k = borne(h0 / 5, 0, 1); if (k <= 0 || !n) return; const y = (h0 - P.haut) / sc.cam.z; if (y > 30) return;
  const w = (devant ? 7.4 : 9.6) * sc.s * (k + Math.sin(k * Math.PI) * .2), h = w * n.height / n.width; sc.g.drawImage(n, sc.X(devant ? -.5 : .4) - w / 2 + Math.sin(sc.t * .8 + devant) * sc.s * .06, sc.Y((devant ? -2.6 : -1.5) + y + bob * (devant ? .6 : 1.4)) - h / 2, w, h);
}
function mer() { const sc = scene, y = P.haut / sc.cam.z; sc.cam.y += y; sc.debut(); sc.eau(); sc.cam.y -= y; sc.debut(); }
const ZMAX = 1.10;
function cadrer(dt) {
  const sc = scene, m = P.tour; if (P.phase === 'fini' && P.eau0) sc.yEau = vers(sc.yEau, Math.min(P.eau0, sc.h * .745), dt, 6); let H = 0; for (const q of m.L) H += epaisseur(q); for (const a of m.V) H += epaisseur(a.q); if (m.etat !== 'perdu') P.haute = P.haute ? vers(P.haute, H, dt, 1.4) : H;      // eau0 : la troupe qui barbote reste au-dessus du bilan
  const libre = sc.yEau - (sc.haut + 14 + Math.min(sc.l * .2, sc.h * .105)), z = Math.min(ZMAX, libre / ((GLACE.surface + P.haute + .9) * sc.s)); P.zoom = P.zoom ? vers(P.zoom, z, dt, 2.2) : z; sc.cam.x = 0; sc.cam.z = P.zoom; sc.cam.y = (sc.yEau - sc.h / 2) * (1 / P.zoom - 1) / sc.s;
}
function tour(m, dt, bob) {
  const sc = scene, R = m.placer(), H = m.hauteur, g = P.g, la = Math.abs(m.e) / TOUR.bout, s0 = Math.sign(m.e) || 1, tire = g && !g.fait ? borne((g.x - g.x0) / seuil(), -1, 1) : 0, arrive = m.V[0], haut = m.sommet(), u = arrive ? borne((arrive.t - POUCE.retour + .5) / .5, 0, 1) : 0, cible = u > 0 ? { x: haut.x, y: haut.y + 5 } : { x: s0 * 6 * la, y: haut.y + 2 }; let tasse = 0;
  P.cri = la > .72 ? P.cri || (Son.jouer('craque', { v: .35 }), Son.voix(m.L.at(-1).rang, { v: .35, r: 1.3 }), Son.vibrer(1), true) : la < .4 ? false : P.cri;
  R.forEach((r) => {
    const q = costumer(m.L[r.i]), e = sc.etatDe(q.id), k = r.i / Math.max(1, R.length - 1); sc.vivre(e, r, dt, { cible, danger: la * .96, pente: borne(m.e / TOUR.bout, -1, 1) }); if (e.humeur === 'calme') e.humeur = 'content';
    if (e.tombe) { const f = e.tombe; f.t += dt; const w = borne(f.t / .30, 0, 1); r.y += f.y * 2.2 * (1 - w * w); e.bras = 1; if (w >= 1) { e.tombe = null; e.sv += 6; if (r.i === R.length - 1) Son.jouer('toc', { v: .5 }); } }
    if (!r.i) { if (tire) { r.x += tire * .80; r.a -= tire * .10; e.bras = Math.max(e.bras, Math.abs(tire)); e.humeur = 'joie'; e.bouche = .7; e.rx = tire; e.sx *= 1 + Math.abs(tire) * .10; } else if (P.montre > 0 || P.attend && P.oisif > .8) { const w = Math.max(0, Math.sin(sc.t * 3.4)); r.x += s0 * w * .16; r.a -= s0 * w * .05; e.bras = Math.max(e.bras, w); } P.bas = { x: r.x, y: r.y + bob, a: r.a }; }
    else if (r.i === 1 && tire) r.x += tire * .08;
    if (la > .6) { const w = (la - .6) * 1.6; r.a += Math.sin(sc.t * 30 + r.i) * .012 * w; e.bras = Math.max(e.bras, .8 + Math.sin(sc.t * 26 + r.i) * .2); }
    const d = q.rang === GEANT ? BALEINE : 1; r.y += bob - tasse; tasse += e.s * epaisseur(q) * .5; if (q.genre) sc.lueur(r.x, r.y, ANIMAUX[q.rang].diametre * .95, .75 + .15 * Math.sin(sc.t * 4));
    sc.animal({ rang: q.rang, tenue: q.tenue, x: r.x, y: r.y, a: r.a, e: d }, e); e.vu = { x: r.x, y: r.y, a: r.a }; if (q.or) coiffer(q, r, e);
  });
  let pile = 0; for (const arrive of m.V) { const u = borne((arrive.t - POUCE.retour + .5) / .5, 0, 1); if (u <= 0) continue; const q = costumer(arrive.q), e = sc.etatDe(q.id), h = epaisseur(q), ciel = sc.milieu + sc.h / 2 / sc.s / sc.cam.z + 1.6, y1 = haut.y + pile + h / 2 + m.assise(q, h) + bob - tasse, r = { x: haut.x + (1 - u) * arrive.q.cote * .9, y: lerp(ciel, y1, u ** 1.7), a: (1 - u) * arrive.q.cote * -.25 }; pile += h; sc.vivre(e, r, dt, { cible: haut }); e.humeur = 'joie'; e.bouche = .8; e.bras = 1.05 + Math.sin(sc.t * 24) * .15; e.sy = 1.05; e.sx = .97; if (q.genre) sc.lueur(r.x, r.y, ANIMAUX[q.rang].diametre * .95, .8); sc.animal({ rang: q.rang, tenue: q.tenue, x: r.x, y: r.y, a: r.a, e: q.rang === GEANT ? BALEINE : 1, libre: true }, e); if (q.or) coiffer(q, r, e); }
}
function coiffer(q, r, e) { if (!couronne) return; const sc = scene, g = sc.g, F = ANIMAUX[q.rang], d = q.rang === GEANT ? BALEINE : 1, w = 1.05 * sc.s * (1 + .04 * Math.sin(sc.t * 5)), h = w * couronne.height / couronne.width; g.save(); g.translate(sc.X(r.x), sc.Y(r.y)); g.rotate(-r.a); g.drawImage(couronne, -w / 2, -F.hauteur * d * .47 * sc.s * e.sy - h * .72, w, h); g.restore(); }
function partis(dt) {
  const sc = scene, bord = sc.l / 2 / sc.s / sc.cam.z + 2.2; for (const c of P.partis) { const k = P.gel > 0 ? 0 : dt; c.t += k; c.vy -= 17 * k; c.x += c.vx * k; c.y += c.vy * k; c.a += c.va * k; const e = sc.etatDe(c.q.id); sc.vivre(e, c, dt, {}); e.humeur = 'joie'; e.bouche = .9; e.bras = 1.1; e.sx = 1.06; e.sy = .96; sc.animal({ rang: c.q.rang, tenue: tenueDe(c.q), x: c.x, y: c.y, a: c.a, e: c.q.rang === GEANT ? BALEINE : 1, libre: true, vite: true }, e); if (c.q.or) coiffer(c.q, c, e); if (Math.abs(c.x) > bord) { c.fini = true; sc.vus.delete(c.q.id); } }
  if (P.partis.some((c) => c.fini)) P.partis = P.partis.filter((c) => !c.fini);
}
function chute(m, dt) { const sc = scene; P.leve = true; for (const c of m.corps) { if (c.mouille) continue; const e = sc.etatDe(c.id); sc.vivre(e, c, dt, { danger: 1 }); e.bras = Math.sin(sc.t * 34 + c.id) * .6 + .5; const d = e.vu || (e.vu = { x: c.x, y: c.y, a: c.a }), k = Math.exp(-dt * 12); if (!e.lache) e.lache = { x: d.x - c.x, y: d.y - c.y, a: d.a - c.a }; e.lache.x *= k; e.lache.y *= k; e.lache.a *= k; sc.animal({ rang: c.rang, tenue: tenueDe(c), x: c.x + e.lache.x, y: c.y + e.lache.y, a: c.a + e.lache.a, e: c.rang === GEANT ? BALEINE : 1, libre: true, vite: true }, e); if (c.or) coiffer(c, c, e); } }
function guider(m, dt) {
  P.montre = Math.max(0, (P.montre || 0) - dt); const oui = P.phase === 'jeu' && !P.g && (P.montre > 0 || P.attend && P.oisif > (novice() ? .5 : 4) || novice() && !P.attend && P.oisif > .9 && Math.abs(m.e) > .7); if (!oui || !P.bas) return O.guider(null); const sc = scene; O.guider({ x: sc.l / 2 + P.bas.x * sc.s * sc.cam.z, y: sc.ecranY(P.bas.y - .5), s: Math.sign(m.e) || 1 });
}

export function repeter(i) {
  const sc = scene, x = 0, y = sc.milieu, avant = sc.parts; sc.debut();
  if (i === 0) { sc.parts = ['duvet', 'goutte', 'bulle', 'anneau', 'onde', 'rond', 'papier', 'etoile'].map((k, j) => ({ k, x: x + j * .3 - 1.5, y, vx: 1, vy: 1, g: 0, r: .3, r2: 2, vie: 1, t: .3, a: .4, va: 0, f: 1, coul: '#ffd84a' })); sc.particules(); sc.parts = avant; }
  if (i === 1) { sc.lueur(x, y, 2, .8); if (couronne) coiffer({ rang: 1 }, { x, y, a: .1 }, etatNeutre()); sc.eau(); chauffer(sc.g); }
}
export const REPETITIONS = 2;
const chauffer = (g) => { const n = coussin(), w = 9 * scene.s; if (n) g.drawImage(n, 0, 0, w, w * n.height / n.width); };
export function repeterMonde() { if (!scene) return; plusTard(chauffer); if (LEGENDES[S.carte] && butDe(S.carte, 0)) plusTard(() => O?.charger(RANG, { f: LEGENDES[S.carte][0] })); }
