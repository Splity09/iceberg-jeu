import { ANIMAUX, ARC, BOUCLE, DEPART, deboutPour, ETAGE, GEANT, GLACE, LUNE, OUVERTURES, PERCHE, POSE, SENS, SENSATIONS, TEMPS, TOUR, creerPioche, etageDe } from './regles.js';
import { Tour, PAS } from './tour.js';
import { alea, borne, calme, cercle, etatNeutre, lerp } from './rendu.js';
import { Son, viser as entourer } from './film.js';
import { S, jourISO, sauver, statsDe, tenueDe as tenuePingouin } from './donnees.js';
import { Bloc, LEGENDES, dessinerLibre } from './legendes.js';
import { choisir, combien, duJour, ranger, vedette } from './vedettes.js';
import { plusTard } from './fond.js';
import { arche } from './ciel.js';
import { nomPerso } from './persos.js';
import { marches } from './copains.js';
import * as Oeuf from './oeuf.js';

export const COUPABLE = { des: 4, montre: 1.05 };      // doudous dans la tour ; secondes où le fil rouge l'entoure pendant la chute
export let P = null;
export const oublier = () => { P = null; };
let O, scene, fond;                 // outils d'interface fournis par main.js
export function relier(o) { O = o; ({ scene, fond } = o); }
export function dans(c, f) { const avant = [P, scene, fond, O]; ({ P, scene, fond, O } = c); try { return f(); } finally { c.P = P; [P, scene, fond, O] = avant; } }
const fete = (k, d) => { if (P?.face) P.mix.fete = k; else Son.fete(k, d); }, etouffer = (k) => { if (P?.face) P.mix.etouffe = k; else Son.etouffer(k); }, intensite = (k) => { if (P?.face) P.mix.force = k; else Son.intensite(k); };
const pan = (x) => borne(x / 5, -.8, .8), vers = (a, b, dt, v) => a + (b - a) * (1 - Math.exp(-dt * v));

const PAS_MOYEN = 1.52, PAS_GEANT = 2.62;
const monteeDe = (n, d = 0, k = 0) => { let h = 0; for (let i = 0; i < n; i++) if (++d >= etageDe(k)) { h += PAS_GEANT; d = 0; k++; } else h += PAS_MOYEN; return h; };      // `d` : doudous déjà posés depuis la dernière baleine, `k` : baleines déjà passées
const SOUS_ARC = 2.4;      // l'arc-en-ciel passe juste au-dessus de la tour quand elle l'atteint
let socle = 0;      // hauteur des doudous offerts au départ
const hauteurDe = (n) => GLACE.surface + 1.9 + socle + monteeDe(n);

export function lancer(mode = 'solo', { joueur = null, graine, cible = 0, best = 0, record = best, troupe, bloc = null, cran = 0, invite = false, perche = null, perches = null }) {
  const suite = P?.phase === 'fini' && mode !== 'face', deLa = suite ? borne(scene.cam.y, -5, 6) : 0, ici = suite ? P.tour.X + (P.colle || 0) : 0, deX = suite ? scene.cam.x - ici : 0, restes = !suite ? [] : (P.tour.corps || []).filter((c) => !c.mouille && c.y < 13).map((c) => ({ ...c, id: 'z' + c.id, x: c.x - ici, g: P.tour.gFin * (c.leger || 1), tard: 0, tenue: tenueDe(c) }));      // on relance : la vue repart d'où elle était et rejoint la tour en glissant, sans coupure ; de l'ancienne tour, seuls restent ceux qui touchent déjà la mer (la grande vue, elle, la montre tout entière : tous retombaient dans la partie neuve)
  const face = mode === 'face', solo = mode === 'solo', moi = mode === 'potes' ? statsDe(joueur) : S.moi, n = moi.avant >= DEPART.rodage ? moi.parties : moi.parties - moi.avant, genres = solo ? borne(n - 2, 1, 3) : 3, m = new Tour(graine, evenement, { genres, choix: !solo || n >= 2, fil: !solo || n >= OUVERTURES.fil, face, cran, seul: solo || mode === 'potes', rodage: (solo || mode === 'potes') && n < DEPART.rodage, premiere: solo && n === 0, debout: solo || mode === 'potes' ? deboutPour(statsDe(joueur).forme) : 1, forme: solo || mode === 'potes' ? statsDe(joueur).forme : DEPART.commune, perche, perches }), jour = solo ? duJour() : null;
  P = { mode, face, mix: { fete: 0, etouffe: 0, force: .2 }, jour: jourISO(), joueur, graine, cible, best, record, but: best || cible || record, troupe, invite, tour: m, carte: S.carte, restes, duree: 0, vitesse: 1, perche: null, reste: null, mousse: null, attache: 0, phase: 'jeu', pause: false, gel: 0, pieces: 0, dejaRecord: !record, pouls: 0, coeur: 0, lecon: S.tuto < 1, attend: face || invite || S.tuto < 1, rares: face ? [] : raretes(graine, genres, m.ouverture), gardes: [], prises: [], astres: Array.from({ length: m.etoiles }, () => ({ t: 0 })), libres: [], etats: new Map(), z: 1, calin: 0 };
  if (jour && !jour.pris) { const q = P.rares[!jour.k && combien() >= 12 && P.rares[1] ? 1 : 0]; P.duJour = jour.id; if (q) q.v = q.jour = vedette(jour.id); }
  prevoir(); prevoir(); socle = m.offerts * PAS_MOYEN;
  P.ruban = P.but ? { n: P.but, y: hauteurDe(P.but), k: 0, passe: false } : null;      // un seul repère dans le ciel, sans un mot : le score à battre
  if (perches) { for (const q of perches.flatMap((c) => c.L)) if (!P.gardes.some(([r, t]) => r === q.rang && t === q.tenue)) { O.charger(q.rang, q.tenue); P.gardes.push([q.rang, q.tenue]); } perche = m.perche; if (perche) habiter(perche, hauteurDe(perche.n)); } else if (perche) { P.perche = { ...perche, y: hauteurDe(perche.n), cote: -1, t: 0, etat: 'attend' }; O.charger(perche.rang, perche.tenue); P.gardes.push([perche.rang, perche.tenue]); }
  if (bloc) P.bloc = { ...bloc, y: hauteurDe(bloc.n), cote: perche && Math.abs(perche.n - bloc.n) < 5 ? 1 : P.but && Math.abs(P.but - bloc.n) < 3 ? -1 : 1, image: new Bloc(S.carte), t: 0, etat: 'attend' }; P.bloc?.image.chauffer(scene.pres, scene.amb);
  P.oeuf = Oeuf.OEUF.actif && solo && !P.lecon && n >= Oeuf.OEUF.des ? nicher({}) : null;
  scene.vider(suite); scene.cam.y = deLa; scene.cam.x = P.dx = deX; for (const n of scene.nageurs) { n.x -= ici; n.but -= ici; } scene.but = hauteurDe(LUNE); scene.arc = face ? 0 : hauteurDe(ARC) + SOUS_ARC; fond.nu = true; fond.eveil = fond.eveilArc = -1; if (!face) { Son.cran(0); Son.fete(0, .1); Son.relancer(S.carte, true); Son.etouffer(0); } m.L.forEach(costumer);
  m.L.forEach((q) => { scene.etatDe(q.id).retard.push({ t: .25, f: 6, joie: .7, ola: 1 }); }); if (!face) { m.L.forEach((q, i) => { const c = i % 2 ? 1 : -1; scene.etatDe(q.id).recale = { x: c * 2.7, y: -1.5 - i * .4, a: c * -.8 }; }); scene.plouf(-2.4, .5); Son.jouer('plouf', { v: .5, r: 1.35 }); }      // ils ressortent de l'eau et remontent sur la glace : on y retourne
  if (P.lecon && !face && !invite) { m.prevoir(); P.hote = m.chutes[0]; P.hoteT = 0; attendreGeste(m, 0); }
  return P;
}
function raretes(graine, genres, ouverture, max = 1500) { const p = creerPioche(graine, genres, ouverture), R = []; for (let i = 0; i < max; i++) { const q = p(); if (q.genre === 'rare') R.push(q); } return R; }
function prevoir() { const q = P.rares.find((r) => !r.v || (r.jour && !r.pret)); if (!q) return; q.pret = true; q.v = q.v || choisir(q.rang, q.rare, [...P.gardes.map((x) => x[2]), P.duJour]); P.gardes.push([q.v.rang, q.v.look, q.v.id]); O.charger(q.v.rang, q.v.look); }
function costumer(q) {
  if (q?.genre === 'rare' && !q.tenue) { const r = P.rares.shift() || { rang: q.rang, rare: q.rare }; if (!r.v) { r.v = choisir(r.rang, r.rare, [P.duJour]); O.charger(r.v.rang, r.v.look); } q.tenue = r.v.look; q.vid = r.v.id; q.rang = r.v.rang; q.rare = r.v.rare; prevoir(); }
  if (q && !q.tenue) { let L = P.troupe[q.rang]; const vus = P.derniers || (P.derniers = []), neufs = L.filter((t) => !vus.includes(nomPerso(q.rang, t))); if (neufs.length) L = neufs; else if (L.length > 1) L = L.filter((t) => nomPerso(q.rang, t) !== vus.at(-1)); q.tenue = L[Math.floor(q.sort * L.length) % L.length]; vus.push(nomPerso(q.rang, q.tenue)); if (vus.length > 3) vus.shift(); } return q;
}
export const tenueDe = (q) => costumer(q).tenue;

export function toucher(doigt) { if (P?.phase === 'chute' && (P.face ? P.tour.tFin > .2 : P.recul.t > RECUL.passe)) return O.finir(P), P.phase = 'fini'; reprendre(); if (doigt && P?.hote && P.appris !== null) { P.doigt = { e: 0 }; if (P.attend) return void (P.elan = 0); } if (P?.attend) demarrer(true); }
export function relever(px) {
  const d = P?.doigt; if (!d) return; P.doigt = null; if (px === undefined || d.e > 10 || P.pause || P.phase !== 'jeu' || P.appris === null) return; if (P.appris) P.appris = 0; const m = P.tour, x = borne((px - scene.l / 2) / (scene.s * scene.cam.z), -TOUR.bord + .4, TOUR.bord - .4), c = P.hote;
  m.L.forEach((q, i) => { const e = scene.etatDe(q.id); e.retard.push({ t: i * .04, f: -5, ola: 1.1, joie: .9 }); }); Son.jouer('neige', { v: .35, r: 1.4 }); Son.voix(m.L.at(-1).rang, { v: .4, r: 1.15, delai: .05 }); Son.vibrer(0); if (!P.attend) { P.appel = { x, t: 0 }; if (!P.lache || !m.chutes.includes(c) || c.etat !== 'vole') P.souris = x; return; }      // il lui tombe dans les bras : pendant ce temps-là, un appui de plus n'écarte pas l'iceberg
  P.appel = { x, t: 0 }; P.tapes = (P.tapes || 0) + 1; if (Math.abs(c.x0 - x) < 1 || P.tapes > 1) P.lache = true;
}
function attendreGeste(m, dt) {
  const c = P.hote, w = Math.PI * 2 / 2.4; if (!P.doigt) P.demo = (P.demo || 0) + dt; const a = Math.sin((P.demo || 0) * w) * borne(P.demo || 0, 0, 1), but = a * scene.l * .24 / scene.s / scene.cam.z, x0 = m.X, A = P.appel;
  if (A) { A.t += dt; const vise = P.lache || A.t < 1.2 ? A.x : but; m.X = m.cible = vers(m.X, vise, dt, 9); if (!P.lache && A.t > 1.2 && Math.abs(m.X - but) < .05) P.appel = null; } else m.X = m.cible = but;
  if (dt > 0) m.V = (m.X - x0) / dt * .4; P.montre = vers(P.montre ?? 1, A ? 0 : 1, dt, A ? 14 : 6); O.guider(a, P.montre);      // la main d'exemple tient vraiment l'iceberg
  if (!c) return; if (P.lache) { c.x0 = vers(c.x0, A.x, dt, 6); if (Math.abs(m.X - A.x) < .12 && Math.abs(c.x0 - A.x) < .5) return demarrer(true); } const s = m.sommet(); c.r = c.tA - m.tm; c.x = c.x0; c.y = s.y + ANIMAUX[c.rang].hauteur * .36 + c.v * c.r;
}
export function glisser(dx) { if (!P || P.pause || P.phase !== 'jeu') return; reprendre(); if (P.attend && Math.abs(P.tire = (P.tire || 0) + dx) > 6) demarrer(); if (P.gel > 0 && !P.face) P.gel = 0; if (P.doigt) P.doigt.e += Math.abs(dx); compris(dx); if (!P.doigt || P.doigt.e > 10) P.souris = null; P.tour.bouger(dx / (scene.s * scene.cam.z) * 1.15); }
export function viser(x) { if (P && P.phase === 'jeu') { reprendre(); P.souris = borne((x - scene.l / 2) / (scene.s * scene.cam.z), -TOUR.bord, TOUR.bord); if (P.attend) demarrer(); compris(x - (P.xs ?? x)); P.xs = x; } }
export function clavier(sens) { if (sens) reprendre(); if (P) { P.touche = sens; if (sens) P.souris = null; } if (sens && P?.attend) demarrer(); if (sens && P) compris(99); }
export const SOUFFLE = .75;
export function souffler() { if (P && !P.calme) { P.gel = SOUFFLE; P.vitesse = 0; } }
export function redresser() {
  const m = P?.tour; if (!m?.redresser()) return false; Object.assign(P, { phase: 'jeu', pause: false, gel: 1e9, vitesse: 0, calme: true, arrive: 0, pluie: false, recul: null, camX0: undefined, reste: null, mousse: null, vus: 0, touche: 0, souris: null, sifflet: null, hote: null, appris: null, ruban: null, but: 0, dejaRecord: true, astres: [], oeuf: P.oeuf && (P.oeuf.etat === 'vide' ? P.oeuf : nicher(P.oeuf)), colle: 0, vise: undefined, vy: 0, vx: 0, dx: 0, pan: 0, restes: [], coeur: 0, rouge: 0 }); m.etoiles = 0;
  const haut = m.L.length - 1, R = new Map(m.placer(Math.max(0, haut - 14)).map((r) => [r.i, r])); scene.vider(true); fond.nu = true; m.L.forEach((q, i) => { const e = scene.etatDe(q.id), k = haut - i, c = i % 2 ? 1 : -1; e.peur = 0; e.joie = 1.4; e.ola = 1; const r = R.get(i); if (r) { e.recale = { x: r.x + c * 2.7, y: Math.max(-2.2 - k * .25, r.y - 7 - k * .1), a: c * -.8 }; e.retard.push({ t: .3 + (14 - k) * .03, f: 6, joie: 1 }); } });
  Son.cran(m.cran); Son.fete(0, .1); Son.relancer(P.carte, true); Son.etouffer(0); Son.jouer('sauve', { v: .8 }); [0, 1, 2].forEach((k) => Son.voix(k, { v: .4, delai: .1 + k * .1, r: 1.1 })); Son.vibrer(2); return true;
}
const reprendre = () => { if (!P?.calme) return; P.calme = false; P.gel = .15; O.main(false); };      // le doigt est là : ça repart
function demarrer(tape) {
  if (P.face) return O.pret(); P.attend = false; P.tour.V = 0; P.appris = 0; const c = P.hote; if (c) { P.tour.xPrec = c.x0; const e = P.etats.get(c.id); if (e) { e.ne = 0; P.libres.push({ x: c.x, y: (e.yv ?? c.y) + ANIMAUX[c.rang].hauteur * .75, t: 0 }); } Son.voix(c.rang, { v: .4, r: 1.1 }); }
  if (tape) O.guider(null); else compris(99); }
function compris(dx) { if (P.face || P.attend || P.appris == null || (P.appris += Math.abs(dx)) < 30) return; P.appris = null; P.appel = null; O.main(false); if (S.tuto < 1) { S.tuto = 1; sauver(); } }

const presRecord = (m) => P.face || m.score > P.but || P.but < ETAGE ? 0 : borne(4 - P.but + m.score, 0, 4) / 4;
const feteDe = (m, la = 0) => P.phase !== 'jeu' || P.attend ? 0 : m.averse > 0 ? 1.1 : la > .8 || presRecord(m) ? 0 : P.but && m.score > P.but ? 1.1 : !m.stats.geants && !P.face ? 0 : Math.round(20 * Math.min(1, .55 + .45 * (m.score - ETAGE) / (borne(P.but || 0, 25, 60) - ETAGE))) / 20;      // elle entre franchement au premier géant et n'est pleine qu'en arrivant au record du joueur (25 au moins, 60 au plus)

function evenement(e, d) {
  if (!P) return; const m = P.tour;
  if (e === 'tombe') { costumer(d); if (d.saut && P.perche?.L?.length) { const B = P.perche; d.dou = { x: B.x, y: B.y + (B.L.length - 1) * ETAGE_NUAGE, cote: B.cote }; B.L = B.L.slice(1); B.etat = 'saute'; Son.voix(d.rang, { v: .5, r: 1.25 }); } if (d.pile) { d.pile.forEach(costumer); [0, 1].forEach((k) => Son.voix(0, { v: .30, r: 1.2 + k * .15, delai: k * .13 })); } if (d.genre === 'rare') { Son.jouer('rare', { v: .9 }); Son.vibrer(1); } else if (d.genre === 'presse') Son.jouer('zip', { v: .6, delai: .5 }); else if (d.rang === GEANT && !P.face) P.sifflet = { d, k: Math.max(.9, m.vite / (d.tA - m.tm)), s: null }; }
  else if (e === 'pose') { poser(d); if (P.oeuf) rechauffer(d); }
  else if (e === 'part') Son.jouer('ola1', { v: .4, r: 1.35, delai: .08, pan: pan(d.x) });
  else if (e === 'rate') {
    const s = m.sommet(), q = scene.etatDe('c' + d.id); q.peur = 9; Son.voix(d.rang, { v: .4, r: .78 }); if (d.doux) return; Son.jouer('rate', { v: .8, pan: pan(d.x) }); Son.vibrer(vif() ? 1 : 2); if (vif()) P.elan = Math.max(0, (P.elan || 0) - SENS.rechute); scene.secousse = .06;
    m.L.slice(m.ancre + 1).slice(-8).reverse().forEach((a, i) => { const f = scene.etatDe(a.id); f.tend = { t: -i * .03, s: Math.sign(d.d) }; f.choc = 0; });
  }
  else if (e === 'envol') { const s = m.sommet(); for (let i = 0; i < P.astres.length; i++) { const a = scene.t * 2.4 + i * Math.PI * 2 / m.prix; scene.part({ k: 'etoile', x: s.x + Math.cos(a) * .9, y: s.y, vx: Math.cos(a) * 1.6, vy: alea(.6, 1.6), g: 9, r: .19, vie: .9, va: alea(-5, 5), coul: '#ffd84a', f: .99 }); } P.astres = []; }      // il est vraiment tombé : les étoiles s'envolent avec lui
  else if (e === 'agrippe') { const q = scene.etatDe(m.L[d.k].id); q.joie = 1; q.ola = 1.2; Son.jouer('ola1', { v: .8 }); Son.voix(m.L[d.k].rang, { v: .5, r: 1.1 }); Son.vibrer(vif() ? 0 : 1); }
  else if (e === 'passe') { const q = scene.etatDe(m.L[d.k].id); q.joie = Math.max(q.joie, .6); q.ola = 1.1; q.sv += 3; Son.noteOla(Math.max(0, m.L.length - 1 - d.k)); if (!vif()) Son.vibrer(0); }
  else if (e === 'critique' && d.doux) manege(m, d.sens);
  else if (e === 'critique') { P.sens = d.sens; fete(0, .05); Son.jouer('danger', { v: .8 }); Son.jouer('craque', { v: .8 }); Son.vibrer(2); etouffer(.55); P.coeur = 0; }
  else if (e === 'calme' && d.doux) return;
  else if (e === 'calme') { etouffer(0); if (m.pic > m.seuil * 1.16) soulager(m); }
  else if (e === 'sauve') {     // sauvée de justesse : toute la tour se serre dans un câlin
    etouffer(0); fete(feteDe(m), .08); P.pieces += 3; P.seul = 1; P.calin = Math.max(P.calin, 1 - P.calin); const s = m.sommet(); Son.jouer('sauve', { v: .95 }); Son.vibrer(2); [0, 1, 2].forEach((k) => Son.voix(k, { v: .42, delai: .06 + k * .09, r: 1.08 })); scene.secousse = .08;
    m.L.slice(m.ancre + 1).forEach((q, i) => { const f = scene.etatDe(q.id); f.joie = 1.5; f.peur = 0; f.retard.push({ t: i * .02, f: 7 }); }); const R = m.placer(Math.max(0, m.ancre)); for (let i = 0; i < 5; i++) { const r = R[Math.random() * R.length | 0] || s; scene.part({ k: 'coeur', x: r.x + (i % 2 ? 1 : -1) * alea(1.1, 2.4), y: r.y + alea(-.4, .6), vx: alea(-1.2, 1.2), vy: alea(1.4, 3), g: -.4, r: alea(.30, .55), vie: alea(.8, 1.5), coul: ['#ff5f8a', '#ff8fb0', '#ffb3c8'][i % 3], delai: i * .02, f: .985 }); }
  }
  else if (e === 'plouf') { if (P.face ? (P.ploufs = (P.ploufs || 0) + 1) < 14 : scene.visible(0, 1)) { P.vus = (P.vus || 0) + 1; scene.plouf(d.x, P.face ? .7 + d.rang * .3 : d.rang === GEANT ? 1.9 : P.vus < 4 ? .6 : .28); } if (d.rang === GEANT && P.arrive && P.vus > 4 && !P.face) { scene.houle = 1; scene.houleSens = Math.sign(d.x) || 1; scene.remous = { t: scene.t, x: d.x }; Son.jouer('plouf', { v: 1, r: .62, min: 0 }); Son.vibrer(3); }      // la baleine arrive la dernière : la vague fait sauter tous les nageurs
    const t = performance.now(); if (t - (P.dernierPlouf || 0) > 75) { P.dernierPlouf = t; Son.jouer('plouf', { r: 1.2 - d.rang * .1 + alea(-.06, .06), min: 0, pan: pan(d.x) }); Son.vibrer(1); } scene.nager(d.rang, tenueDe(d), d.x, m.corps.find((c) => c.id === d.id)?.ampleur); fond.agite = 1; }
  else if (e === 'perdu') { P.phase = 'chute'; P.camY0 = scene.cam.y; if (!P.face) O.main(false); if (!P.suite && (P.mode === 'solo' || P.mode === 'potes')) accrocher(m); P.coupable = !P.face && !P.suite ? coupable(m) : null; Son.arreterBande(); Son.jouer('chute', { v: .9 }); Son.jouer('craque', { v: 1 }); Son.vibrer(2); scene.secousse = .28; for (const c of m.corps) { scene.etatDe(c.id).peur = 9; if (c.rang === GEANT) c.ampleur = m.L.find((q) => q.id === c.id)?.ampleur; } P.gel = m.net ? .09 : m.score ? .26 : .12; if (!P.face) { m.gFin = Math.min(m.gFin, Math.max(40, m.hFin / 4.8)); avalanche(m); reculer(m); if (m.net) briser(m); if (P.oeuf && P.oeuf.etat !== 'vide') Object.assign(P.oeuf, { etat: 'chute', t: 0, vx: -1.2 * m.sensFin, vy: 3 }); } O.perdu(); }      // le seul arrêt sur image du jeu : clic, la photo de la catastrophe, et le temps de voir l'un d'eux s'accrocher à un nuage. On tombe toujours aussi vite : de 20, une seconde et quart ; de 100 et plus, trois secondes de ciel
}
const RECUL = { monte: .33, photo: .42, passe: .46, tient: .85 }, LOIN = .34;      // LOIN : le recul s'arrête là, on reconnaît encore ceux du haut ; au-delà, c'est le bas qui rapetisse
function reculer(m) {
  const sc = scene, c = sc.cam, tour = new Set(m.L.map((q) => q.id)), T = m.corps.filter((q) => tour.has(q.id)), top = T.reduce((a, q) => (!a || q.y > a.y ? q : a), null), cime = Math.max(3, (top?.y || 0) + 1), S = Math.min(sc.h * .57, sc.l * 1.08) / sc.s, z = borne(S / cime, Math.min(LOIN, c.z), c.z), long = Math.min(cime, S / z), large = sc.l / sc.s / z, dx = (top?.x ?? m.X) - m.X, s = Math.sign(dx) || m.sensFin, e = Math.abs(dx), serre = Math.min(1, large * .36 / Math.max(.1, e)), courbe = Math.min(cime * .3, large * .58 - e * serre);
  Object.assign(c, { cime, pied: m.X, serre, fuite: (cime / long - 1) / cime, base: -s * (e * serre + courbe) / 2 }); P.recul = { t: 0, z, z0: c.z, haut: .80 - long * z * sc.s / sc.h, courbe: s * courbe, cime, pied: m.X }; if (!m.net) P.gel = lerp(P.gel, RECUL.tient, borne((m.score - 3) / 15, 0, 1));
}
function briser(m) { const V = m.verse, c = V?.coude && m.corps.find((q) => q.id === V.id); if (!c) return; const e = scene.etatDe(c.id), F = ANIMAUX[c.rang]; e.sv += 9; Son.voix(c.rang, { v: .6, r: 1.35, delai: .05 }); scene.part({ k: 'anneau', x: V.coude.x, y: V.coude.y, r: .5, r2: 2.6, vie: .45, coul: '#fff' }); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; scene.part({ k: 'duvet', x: V.coude.x + Math.cos(a) * F.largeur * .4, y: V.coude.y + Math.sin(a) * .2, vx: Math.cos(a) * alea(2, 6), vy: Math.sin(a) * alea(1.5, 4) + 1, g: 4, r: alea(.10, .24), vie: alea(.35, .7), coul: '#fff', f: .94 }); } }
export function grandeVue(photo) {
  if (!P?.recul || P.phase !== 'chute' || P.face) return false; const c = scene.cam, sc = scene, garde = { ...c }, G = P.recul, t = sc.t, voile = P.rouge; P.grande = sc.pair = true; Object.assign(c, { x: 0, loin: 1, z: G.z, courbe: G.courbe, y: c.cime - (sc.yEau - sc.h * (.5 + (G.haut - .5) / G.z)) / sc.s }); try { jeu(0); photo(); } finally { P.grande = false; sc.pair = true; Object.assign(c, garde); sc.t = t; P.rouge = voile; } return true;
}
function avalanche(m) {
  const bas = scene.milieu - scene.h / 2 / scene.s / scene.cam.z, b = m.corps.reduce((a, c) => (c.rang === GEANT && (!a || c.y > a.y) ? c : a), null); if (b) { b.tard = .45; b.vx = (Math.sign(b.x || m.sensFin) * 2.6 - b.x) / 1.4; b.va *= .3; }
  m.corps.forEach((c, i) => { if (c !== b && c.y < bas) { c.leger = 1 - (i * .382 % 1) * .5; const t = Math.sqrt(2 * Math.max(1, c.y) / m.gFin / c.leger); c.vx = ((i * .618 % 1) * 6.4 - 3.2 - c.x) / Math.max(.45, t); } });      // ceux qu'on ne voyait pas s'étalent sur toute la largeur, et n'arrivent pas tous ensemble
}
function soulager(m) {
  const s = P.sens || 1, L = m.L.slice(m.ancre + 1), R = m.placer(Math.max(0, m.ancre)).slice(-7); Son.jouer('ouh', { v: .5 }); Son.vibrer(1);
  L.forEach((q, i) => { const f = scene.etatDe(q.id); f.peur = 0; f.joie = Math.max(f.joie, .8); f.ola = 0; f.retard.push({ t: .02 + i * .028, f: 6, ola: 1.2 }); });
  R.forEach((r, i) => { for (let k = 0; k < 2; k++) scene.part({ k: 'goutte', x: r.x + s * ANIMAUX[m.L[r.i].rang].largeur * .55, y: r.y + alea(-.3, .5), vx: s * alea(3, 8), vy: alea(1.5, 5), g: 11, r: alea(.10, .19), vie: alea(.6, 1), coul: '#d9f4ff', f: .985, delai: (R.length - i) * .012 }); });
}
function chanter(d) {
  if (d.geant) { P.elan = P.averse = 0; return; } if (!d.pluie) P.averse = 0; if (d.suite || d.chaine) return;
  Son.monter((P.elan || 0) + (P.averse || 0), { pile: d.parfait, serie: d.serie, pan: pan(d.x) }); if (d.pluie) P.averse = (P.averse || 0) + 1; else P.elan = (P.elan || 0) + 1;
}
function manege(m, s) {
  if (P.duree - (P.rire ?? -9) > .9) { P.rire = P.duree; Son.voix(m.L.at(-1).rang, { v: .45, r: 1.35 }); Son.jouer('ola' + (Math.random() * 3 | 0), { v: .4, r: 1.2, delai: .05 }); } Son.vibrer(0);
  for (const q of m.L.slice(m.ancre + 1)) scene.etatDe(q.id).joie = .9; for (let i = 0; i < 7; i++) scene.part({ k: 'goutte', x: m.X + s * alea(1.8, 3.2), y: .1, vx: s * alea(.5, 4), vy: alea(3, 7.5), g: 14, r: alea(.07, .17), vie: alea(.6, 1), coul: scene.amb.lave ? '#ffb347' : '#eafcff', f: .99 });
}
const NID = { x: 1.82, haut: 1.86, bond: .52, tremble: .55 };      // à gauche du pied (m), sa hauteur (m), la durée du bond vers la nouvelle baleine et du tremblement avant d'éclore (s)
function nicher(o) { const x = Oeuf.preparer(); O.charger(x.rang, x.look); P.gardes.push([x.rang, x.look]); return Object.assign(o, { etat: 'couve', sorte: Oeuf.sorteDe(x), k: Oeuf.part(), k0: o.k0 ?? Oeuf.part(), nait: 0, t: 0, a: 0, va: 0, p: 0, vp: 0, x: null, y: null, ancre: null, saut: null, eclats: o.eclats || null, cligne: 2 }); }
function rechauffer(d) {
  const o = P.oeuf; if (d.geant && o.etat === 'vide') nicher(o); if (d.bebe) return; const avant = Oeuf.part(); S.oeuf.c++; if (o.etat !== 'couve') return; const k = o.k = Oeuf.part(), cran = [Oeuf.OEUF.fele, Oeuf.OEUF.ouvert].some((q) => avant < q && k >= q);
  o.va += (P.tour.score % 2 ? 1 : -1) * (cran ? 9 : 2.6 + k * 2); o.vp += cran ? 5 : 2.4; if (cran && o.x !== null) { Son.jouer('craque', { v: .55, r: 1.6 }); Son.vibrer(1); eclats(o, 7); }
}
function eclats(o, n) { for (let i = 0; i < n; i++) scene.part({ k: 'duvet', x: o.x + alea(-.4, .4), y: o.y + NID.haut * alea(.4, .8), vx: alea(-2.4, 2.4), vy: alea(1.5, 4.5), g: 9, r: alea(.06, .14), vie: alea(.4, .7), coul: o.sorte === 'or' ? '#ffd55e' : i % 2 ? '#fff4df' : '#ffb3c8', f: .98 }); }
function naitre(m, o) {
  const { x, neuf } = Oeuf.eclore(), c = m.recueillir(x.rang, x.look, -1); (P.nes ||= []).push({ x, neuf }); Object.assign(o, { etat: 'vide', k0: 0, eclats: { t: 0, x: o.x, y: o.y, sorte: o.sorte, a: o.a } }); if (c) scene.etatDe('c' + c.id); Son.jouer('rare', { v: .95 }); Son.jouer('sauve', { v: .7, delai: .05 }); Son.voix(x.rang, { v: .7, r: 1.55, delai: .12 }); Son.vibrer(3); eclats(o, 16); P.calin = Math.max(P.calin, 1 - P.calin);
  scene.part({ k: 'anneau', x: o.x, y: o.y + NID.haut * .5, r: .6, r2: 4.2, vie: .5, coul: '#fff' }); m.L.slice(m.ancre + 1).forEach((q, i) => { const f = scene.etatDe(q.id); f.joie = 1.6; f.peur = 0; f.retard.push({ t: i * .05, f: 7, ola: 1.2 }); }); for (let i = 0; i < 8; i++) scene.part({ k: 'coeur', x: o.x + alea(-1, 1.6), y: o.y + alea(.6, 2), vx: alea(-1.6, 1.6), vy: alea(2, 4.4), g: -.3, r: alea(.28, .52), vie: alea(.8, 1.5), coul: ['#ff5f8a', '#ff8fb0', '#ffd84a'][i % 3], delai: i * .03, f: .985 });
}
function couver(m, dt) {
  const o = P.oeuf; if (!o) return; const sc = scene, g = sc.g, v = dt * P.vitesse, E = o.eclats;
  if (E && (E.t += dt) < 1.1) { const im = (q, y, a, k) => { const i = Oeuf.coquille(E.sorte, q), c = NID.haut * 1.24 * sc.s; if (!i || k <= 0) return; g.save(); g.globalAlpha = k; g.translate(sc.X(E.x), sc.Y(E.y + y) - NID.haut * .5 * sc.s); g.rotate(a); g.drawImage(i, -c / 2, -c / 2, c, c); g.restore(); }; im('bas', 0, E.a, borne((1.1 - E.t) * 3, 0, 1)); im('haut', 9 * E.t - 11 * E.t * E.t, -E.t * 5, borne((.9 - E.t) * 4, 0, 1)); } else o.eclats = null;
  if (o.etat === 'vide' || o.etat === 'eau' || !Oeuf.pret(o.sorte)) return;
  if (o.etat === 'chute') { o.t += v; if (o.x === null) return; if (o.t > .16) { o.vy -= m.gFin * .72 * v; o.x += o.vx * v; o.y += o.vy * v; o.a += o.vx * 1.6 * v; } if (o.y < -.4) { o.etat = 'eau'; if (sc.visible(0, 1)) sc.plouf(o.x, .7); return; } }
  else {
    const bx = m.X + P.colle - NID.x, by = m.ancre >= 0 ? m.yAncre + ANIMAUX[GEANT].hauteur * .5 * POSE.tasse - .42 : GLACE.surface - .12; if (o.ancre !== m.ancre) { if (o.x !== null) { o.saut = { t: 0, x: o.x, y: o.y }; Son.jouer('ola1', { v: .3, r: 1.7 }); } o.ancre = m.ancre; } o.nait = Math.min(1, o.nait + dt * 3.4);
    if (o.saut) { const u = Math.min(1, (o.saut.t += v) / NID.bond), q = u * u * (3 - 2 * u); o.x = lerp(o.saut.x, bx, q); o.y = lerp(o.saut.y, by, q) + Math.sin(u * Math.PI) * 2.2; if (u >= 1) { o.saut = null; o.vp -= 5; } } else { o.x = bx; o.y = by; }
    if (o.etat === 'couve' && Oeuf.reste() <= 0 && !o.saut && P.phase === 'jeu' && !P.attend && m.averse <= 0 && m.etat !== 'perdu' && m.L.length > m.ancre + 2) { o.etat = 'eclot'; o.t = 0; Son.jouer('craque', { v: .6, r: 1.45 }); Son.vibrer(1); }
    if (o.etat === 'eclot') { o.t += v; o.va += Math.sin(o.t * 46) * 60 * v * (1 + o.t * 3); if (o.t > NID.tremble && !o.saut && m.L.length > m.ancre + 1) return naitre(m, o); } else if (Oeuf.reste() <= Oeuf.OEUF.bientot) o.va += Math.sin(sc.t * 30) * 14 * v * Math.max(0, Math.sin(sc.t * 2.2));
  }
  o.va += (-o.a * 110 - o.va * 8) * (o.etat === 'chute' ? 0 : dt); if (o.etat !== 'chute') o.a += o.va * dt; o.vp += (-o.p * 190 - o.vp * 13) * dt; o.p += o.vp * dt; if ((o.cligne -= dt) < -.14) o.cligne = alea(1.4, 3.6);
  const u = o.nait, k = u < 1 ? 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2 : 1, som = m.etat === 'perdu' ? null : m.sommet(); sc.auLoin(o.x, o.y, () => { g.save(); g.translate(sc.X(o.x), sc.Y(o.y)); g.rotate(o.a); g.scale(k * (1 + o.p * .5), k * (1 - o.p * .5)); Oeuf.dessiner(g, o.sorte, NID.haut * sc.s, o.k, { leve: o.etat === 'eclot' ? Math.min(1, o.t * 2) : Math.max(0, o.p * 2), cligne: o.cligne < 0 ? 1 : 0, vx: som ? borne((som.x - o.x) / 3, -1, 1) : 0, vy: som ? .9 : -.6 }); g.restore(); });
}
const vif = () => SENSATIONS && !P.face;      // les sensations ne valent que pour la partie à un joueur : en duel, deux tours sonneraient l'une sur l'autre
function poser(d) {
  const m = P.tour, q = m.L.at(-1), F = ANIMAUX[d.rang], e = scene.etatDe(d.id), v = P.etats.get(d.id); costumer(q); if (v) { Object.assign(e, { rx: v.rx, ry: v.ry, bras: v.bras, cligne: v.cligne }); if (vif()) e.bouche = v.bouche; P.etats.delete(d.id); } e.recale = v?.x !== undefined && (d.chaine || d.suite) ? { x: v.x, y: v.y, a: d.a || 0 } : { x: d.x, y: d.y, a: d.a || 0 }; e.ola = 1;
  const ids = m.L.slice(-12).map((a) => a.id).reverse(), s = m.sommet(), pied = s.y - F.hauteur * .95; const fort = d.geant ? 2 : d.parfait ? 1 : 0, gai = d.parfait ? .5 + Math.min(.5, d.serie * .06) : 0; if (vif() && !calme.matches) scene.impact(ids, SENS.ecrase[fort], SENS.tenu[fort], gai, SENS, SENS.poids[d.rang]); else scene.onde(ids, (d.parfait ? P.face ? 5.6 : 7.4 : 4.4) * (d.geant ? 1.9 : 1), gai);
  if (d.geant && !P.face) Son.cran(m.cran);      // la musique monte d'abord : le carillon sonne dans le nouveau ton
  Son.jouer('pose' + d.rang, { v: d.geant ? 1 : .75, pan: pan(d.x), r: alea(.96, 1.05) }); if (vif() && fort === 1) d.pluie || d.suite ? Son.vibrer(0) : Son.pile(); else Son.vibrer(fort); scene.secousse = Math.max(scene.secousse, d.geant ? .22 : .015 + d.rang * .010);
  if (d.chaine) { Son.jouer('defi', { v: .5, delai: .04 }); for (const i of ids.slice(0, 6)) scene.etatDe(i).joie = 1.1; }
  if (d.parfait) { P.pieces += d.serie && d.serie % 5 === 0 ? 2 : 0; scene.flocons(s.x, pied, 8); if (!vif() || d.geant) Son.note(d.serie, { pan: pan(d.x) }); }      // un peu de duvet : ce qui fête la prise parfaite, c'est l'étoile de plus sur sa tête, et elle seule
  if (d.suite) { Son.jouer('point', { v: .8, r: 2 ** ([4, 7, 12, 16, 19, 24, 28, 31][Math.min(7, d.k)] / 12), min: 0, pan: pan(d.x) }); e.joie = 1.4; }      // la bande s'assoit étage par étage, une note de plus à chaque fois
  if (d.audace) {     // attrapé pile au centre alors que tout penchait : un salto. Rien ne l'explique, les bons joueurs le découvrent
    e.vrille = { t: 0, s: Math.sign(m.th || d.d) || 1 }; e.joie = 2; P.pieces += 3; Son.jouer('sauve', { v: .5 }); [0, 4, 7, 12].forEach((n, i) => Son.jouer('point', { v: .8, r: 2 ** (n / 12), min: 0, delai: i * .07 })); Son.vibrer(2);
    for (const i of ids.slice(1, 7)) scene.etatDe(i).joie = 1.4;
  }
  if (d.glisse) { Son.jouer('pose4', { v: .5, r: 1.3 }); Son.jouer('ouh', { v: .4, r: 1.1, delai: .06 }); Son.vibrer(2); scene.secousse = Math.max(scene.secousse, .16); for (let i = 0; i < 6; i++) scene.part({ k: 'duvet', x: s.x - Math.sign(d.glisse) * alea(.6, 1.6), y: pied + alea(0, 1.4), vx: -Math.sign(d.glisse) * alea(1, 4), vy: alea(-.2, 1.2), r: alea(.12, .26), vie: alea(.4, .8), coul: '#fff', f: .94 }); }      // le gros qui arrive en glissade : toute la tour encaisse, et part avec lui
  if (d.repare) { const f = scene.etatDe(d.repare); f.joie = 1.6; f.ola = 1.2; f.retard.push({ t: .10, f: 7 }); f.saut = .001; Son.jouer('pose1', { v: .5, r: 1.35, delai: .16, min: 0 }); }      // une série propre remet en place le plus mal assis, d'un petit saut
  if (!d.parfait) { for (const c of [-1, 1]) scene.flocons(d.x + c * ANIMAUX[d.rang].largeur * .42, pied, 2, .5); if (d.bord) { if (vif()) { e.peur = SENS.justesse; e.retard.push({ t: SENS.justesse, f: 3, joie: .5 }); } else e.peur = .7; } if (q.mou > .16 && !d.pluie) { e.chancelle = .001; const b = m.L.at(-2); if (b && m.L.length - 2 >= m.ancre) scene.etatDe(b.id).gene = .7; } if (!vif()) Son.jouer('ola1', { v: .30, r: 1, pan: pan(d.x) }); else if (!d.bord) e.joie = Math.max(e.joie, SENS.sourire); }
  if (vif()) chanter(d);
  if (d.genre === 'rare') {
    const neuf = ranger(d.vid), w = vedette(d.vid); P.prises.push({ id: d.vid, neuf }); P.pieces += [10, 25, 40, 100][neuf]; e.joie = 3; Son.jouer('rarePris', { v: neuf ? 1 : .7 }); Son.vibrer(2); Son.voix(d.rang, { v: .5, delai: .22 }); if (neuf) for (const i of ids) scene.etatDe(i).joie = 1.6; if (neuf === 3) [0, 4, 7, 12, 16].forEach((n, i) => Son.jouer('point', { v: .8, r: 2 ** (n / 12), min: 0, delai: .1 + i * .08 }));
    if (!d.averse) { P.seul = .9; scene.part({ k: 'onde', x: s.x, y: s.y - F.hauteur * .5, r: .8, r2: 4.8, vie: .6, coul: '#ffd84a' }); } if (neuf) O.vignette(w, neuf);      // l'album ne se montre que pour un nouveau
  } else if (d.genre) { Son.jouer('defi', { v: .45, delai: .1 }); P.pieces += 1; if (d.genre === 'ombrelle') P.libres.push({ x: d.x, y: d.y + F.hauteur * .75, t: 0 }); }
  const pr = presRecord(m); if (pr) { Son.jouer('accord', { v: .3 + pr * .4, r: 2 ** ([0, 4, 7, 12][pr * 4 - 1] / 12), min: 0, delai: .05 }); for (const i of ids.slice(1, 1 + pr * 8)) scene.etatDe(i).joie = Math.max(scene.etatDe(i).joie, .5); }      // une marche de plus vers le record : quatre notes qui montent
  if (d.geant || d.genre || Math.random() < .38) Son.voix(d.rang, { v: d.geant ? .6 : .36, delai: .08 });
  if (d.averse) { if (!d.etoiles && d.parfait && !d.rejoint && !d.pluie) while (P.astres.length < d.prix) P.astres.push({ t: 1 }); eclater(s, d.averse, d.etoiles); while (P.astres.length < d.etoiles) P.astres.push({ t: 1 }); }
  else if (!d.pluie) { if (!P.face && d.etoiles >= d.prix - 2 && P.astres.length < d.etoiles) { const k = Math.max(0, d.etoiles - d.prix + 2); [0, 4, 7].forEach((n, i) => Son.jouer('point', { v: .5 + k * .06, r: 2 ** ((n + k * 2) / 12), min: 0, delai: .05 + i * .06 })); Son.vibrer(1); e.joie = 1.2; if (k > 0) for (const i of ids.slice(1, 2 + k)) scene.etatDe(i).joie = 1; } while (P.astres.length < d.etoiles) P.astres.push({ t: 0 }); }
  if (d.saut) { P.calin = Math.max(P.calin, 1 - P.calin); Son.jouer('sauve', { v: .7, delai: .05 }); Son.vibrer(2); for (const i of ids) scene.etatDe(i).joie = 1.8; }      // le copain retrouvé est sur la tour : tout le monde se serre
  if (d.rejoint && m.perches) { P.pieces += BOUCLE.copains.pieces; Son.jouer('libre', { v: .8 }); Son.voix(d.rang, { v: .7, r: 1.15 }); Son.vibrer(3); for (const i of ids) scene.etatDe(i).joie = 2; } else if (d.rejoint && P.perche) { P.perche.etat = 'saute'; P.perche.t = 0; P.pieces += 15; Son.jouer('libre', { v: .8 }); Son.voix(P.perche.rang, { v: .7, r: 1.15 }); Son.vibrer(3); for (const i of ids) scene.etatDe(i).joie = 2; }      // « te voilà ! »
  if (d.boule) O.boule(s); if (!d.pluie && !d.etoiles) P.astres = [];
  O.score(m.score);
  if (P.bloc?.etat === 'attend' && m.score >= P.bloc.n) liberer();
  if (d.fil && !d.pluie) { Son.jouer('point', { v: .8, r: 2 ** ([0, 4, 7, 12, 16][Math.min(4, d.fil.pris - 1)] / 12), min: 0, pan: pan(d.x) }); if (d.boucle) { Son.jouer('sauve', { v: .7, delai: .06 }); Son.vibrer(2); P.pieces += 5; P.calin = Math.max(P.calin, 1 - P.calin); if (!d.averse) { P.seul = 1; scene.pluie(18, s.x, s.y + 2); } for (const i of ids) scene.etatDe(i).joie = 1.6; } }
  if (d.geant) { for (const r of P.poses || []) { const q = m.L[r.i]; if (q && q.id !== d.id) scene.etatDe(q.id).recale = { x: r.x, y: r.y, a: r.a }; } }
  else { const R = new Map(m.placer(Math.max(0, m.ancre)).map((r) => [r.i, r])); for (const a of d.avant) { const r = R.get(a.i), e = scene.etatDe(m.L[a.i].id); if (r && !e.recale) { e.ox = (e.ox || 0) + a.x - r.x; e.oy = (e.oy || 0) + a.y - r.y; e.oa = (e.oa || 0) + a.a - r.a; } } }      // la tour se redresse en douceur, jamais d'une image à l'autre
  if (d.geant) { if (!P.face) { O.garder(P); delivrer(); fond.retenir(scene.l); } fete(feteDe(m), .08); for (const i of ids) scene.etatDe(i).joie = 1.6; P.pieces += 2; O.palier(); }
  if (!P.face && !P.arc && m.score >= ARC) {      // l'arc-en-ciel se colorie, une note par couleur
    P.arc = true; fond.eveilArc = 0; P.pieces += 25; scene.confettis(); Son.jouer('libre', { v: .9 }); for (let i = 0; i < 6; i++) Son.jouer('point', { v: .5, r: [1, 1.125, 1.25, 1.5, 1.667, 2][i], min: 0, delai: .1 + i * .17 }); [2, 1, 0].forEach((k, i) => Son.voix(k, { v: .4, delai: .5 + i * .15 })); Son.vibrer(3); for (const q of m.L) scene.etatDe(q.id).joie = 2.6;
  }
  if (!P.face && !P.lune && m.score >= LUNE) {      // la lune ouvre les yeux
    P.lune = true; fond.eveil = 0; scene.confettis(); Son.jouer('record'); Son.jouer('libre', { v: .9, delai: .2 }); [3, 2, 1, 0].forEach((k, i) => Son.voix(k, { v: .45, delai: .35 + i * .13 })); Son.vibrer(3); scene.secousse = .2; for (const q of m.L) scene.etatDe(q.id).joie = 3;
  }
  franchir(m.score, s);
}

function franchir(n, s) {
  const f = P.ruban; if (f && !f.passe && n > f.n) {
    f.passe = true; f.x = s.x; f.k = 1; Son.vibrer(2); if (P.cible) Son.jouer('defi', { v: .8, delai: .12 });
  }
  if (n > P.record && !P.dejaRecord) { P.dejaRecord = true; scene.confettis(); Son.jouer('record'); O.record(); }
}
function eclater(s, n, garde = 0) {      // `garde` : averse offerte, la réserve reste en place, ce sont des papiers qui volent
  const k = (n - 6) / 20; Son.fete(1.1, .05); if (!garde) P.astres.forEach((_, i) => { const a = i * 2.4; scene.part({ k: 'etoile', x: s.x + Math.cos(a) * .6, y: s.y + .4, vx: Math.cos(a) * (3 + k * 5), vy: Math.sin(a) * (3 + k * 5) + 2, g: 6, r: .22 + k * .10, vie: 1.1, va: alea(-6, 6), coul: '#ffd84a', f: .98 }); }); if (!garde) P.astres = []; else scene.pluie(16, s.x, s.y + 2); Son.jouer('defi', { v: .8 }); Son.voix(0, { v: .4, delai: .2 });
  if (k > .4) { Son.jouer('libre', { v: .5 + k * .4 }); scene.secousse = Math.max(scene.secousse, .10 + k * .10); }
}
function accrocher(m) {
  if (m.perches) return accrocherDeux(m);
  const q = [...m.L].reverse().find((a) => a.rang !== GEANT), c = q && m.corps.find((a) => a.id === q.id); if (!c || !m.score) return; m.corps.splice(m.corps.indexOf(c), 1); const e = scene.etatDe(q.id), v = e.vu && scene.t - e.vu.t < .2 ? e.vu : c;
  P.reste = { n: Math.max(PERCHE.min, m.score - PERCHE.sous), rang: q.rang, tenue: tenueDe(q), id: q.id, x: v.x, y: v.y, a: v.a, t: 0 }; Son.voix(q.rang, { v: .6, r: 1.3, delai: .1 }); Son.jouer('pose1', { v: .5, r: 1.45, delai: .2, min: 0 });
}
function accrocherDeux(m) {
  const M = marches(m.score), debout = m.L.filter((a) => a.rang !== GEANT); if (!m.score || !debout.length) return; const prendre = (q, n) => { const c = q && m.corps.find((a) => a.id === q.id); if (!c) return null; m.corps.splice(m.corps.indexOf(c), 1); const e = scene.etatDe(q.id), v = e.vu && scene.t - e.vu.t < .2 ? e.vu : c; return { n, rang: q.rang, tenue: tenueDe(q), id: q.id, x: v.x, y: v.y, a: v.a, t: 0 }; };
  P.reste = prendre(debout.at(-1), M[0]); if (!P.reste) return; const B = P.perche; if (B?.etat === 'attend' && Math.abs(B.n - M[0]) <= BOUCLE.copains.pres) P.reste.chez = B;
  if (M[1]) { P.mousse = prendre(debout[Math.min(debout.length - 5, Math.round(debout.length * BOUCLE.copains.mi))], M[1]); if (P.mousse) P.mousse.mi = true; }
  Son.voix(P.reste.rang, { v: .6, r: 1.3, delai: .1 }); Son.jouer('pose1', { v: .5, r: 1.45, delai: .2, min: 0 }); if (P.mousse) { Son.voix(P.mousse.rang, { v: .5, r: 1.2, delai: .24 }); Son.jouer('pose1', { v: .4, r: 1.3, delai: .34, min: 0 }); }
}
const ETAGE_NUAGE = ANIMAUX[0].hauteur * POSE.tasse;
function habiter(c, y) { const B = P.bloc; P.perche = { ...c, L: [...c.L], rang: c.L[0].rang, tenue: c.L[0].tenue, y, cote: B?.etat === 'attend' && Math.abs(B.n - c.n) < 5 ? -B.cote : -1, t: 0, etat: 'attend' }; }
function dessinerCopains(dt, som) {
  const sc = scene, m = P.tour; let B = P.perche; if ((!B || B.etat === 'parti') && som && m.perche) habiter(m.perche, yDe(m.perche.n) + .1); B = P.perche; if (!B || B.etat === 'parti') return; const F = ANIMAUX[B.rang], attend = B.etat === 'attend'; B.t = B.L.length ? 0 : B.t + dt;
  if (attend && som) B.y = vers(B.y, yDe(B.n) + .1, dt, 2.5); const demi = sc.l / 2 / sc.s / sc.cam.z, fl = Math.sin(sc.t * 1.2) * .10; let x = B.x = sc.cam.x + B.cote * (demi - 1.55), haut = B.y;
  const r = P.reste; if (!som && r?.but) { const p = sc.recul(sc.cam.x, B.y), R = sc.recul(r.but.x, r.but.y), u = borne(r.t / .32, 0, 1), v = u * u * (3 - 2 * u), cx = r.chez ? R.x + Math.sign(sc.cam.x - R.x) * 2.7 : borne(p.x, sc.cam.x - demi * .55, sc.cam.x + demi * .55); x = sc.cam.x + lerp(B.x - sc.cam.x, (cx - p.x) / p.k, v); if (r.chez) haut += lerp(0, (R.y - p.y) / p.k, v); }
  const part = borne(1 - (B.t - .15) * 2.2, 0, 1); if (part <= 0) { B.etat = 'parti'; return; } if (!sc.visible(haut, 4)) return;
  const kb = B.vu = attend && som ? vers(B.vu ?? 0, sc.sousMenu(B.y, .9 * sc.s), dt, 12) : 1; if (kb < .02) return; sc.g.save(); sc.g.globalAlpha = kb * part; nuage(x, haut + fl - F.hauteur * .42, B.L.length > 1 ? 4 : 3.6);
  const pres = attend ? borne(1 - (B.n - m.score - 1) / 7, 0, 1) : 1, saut = Math.abs(Math.sin(sc.t * (5 + pres * 4))) * .32 * pres; let y = haut + fl + saut; for (let i = B.L.length - 1, k = 0; i >= 0; i--, k++) { const q = B.L[i], e = sc.etatDe('perche' + k); sc.vivre(e, { x, y, a: 0 }, dt, { cible: som || { x, y: y - 6 }, danger: 0 }); if (pres > 0) { e.joie = .3; e.bras = .9 + Math.sin(sc.t * (9 + pres * 9) + k) * .4; } else e.bras = Math.max(e.bras, Math.sin(sc.t * 1.3 + k) > .2 ? .95 + Math.sin(sc.t * 12 + k) * .35 : 0); sc.animal({ rang: q.rang, tenue: q.tenue, x: x + Math.sin(sc.t * 2.1 + k) * .04, y, a: Math.sin(sc.t * 2.1 + k * .6) * .05, libre: true }, e); y += ETAGE_NUAGE; }
  sc.g.restore();
}
const nuageDe = () => fond.brut.nuage2 || fond.im.nuage1;      // blanc : on le reconnaît parmi les nuages teintés du décor, ici, là-haut et sur l'écran de fin
function nuage(x, y, large, k = 1) { const n = nuageDe(), sc = scene; if (!n || k <= 0) return; const w = large * sc.s * k, h = w * n.height / n.width; sc.g.drawImage(n, sc.X(x) - w / 2, sc.Y(y) - h * .35, w, h); }
function dessinerReste(dt, r = P.reste) {
  const sc = scene; if (!r) return; r.t += dt; const e = sc.etatDe(r.id), F = ANIMAUX[r.rang], demi = sc.l / 2 / sc.s / sc.cam.z, haut = sc.milieu + sc.h / 2 / sc.s / sc.cam.z - 2.6;
  if (!r.but && r.mi) { const c = -Math.sign(P.tour.sensFin || r.x - sc.cam.x) || 1; r.but = { x0: r.x, y0: r.y, a0: r.a, x: r.x + c * 3.6, y: r.y + .5 }; }      // à mi-tour, du côté que la tour quitte
  if (!r.but) { const c = Math.sign(r.x - sc.cam.x) || 1, tour = new Set(P.tour.L.map((q) => q.id)), cime = Math.max(r.y - 1, ...P.tour.corps.filter((q) => tour.has(q.id)).map((q) => q.y + ANIMAUX[q.rang].hauteur * .5)); r.but = { x0: r.x, y0: r.y, a0: r.a, x: sc.cam.x + c * Math.min(Math.abs(r.x - sc.cam.x), demi * .42), y: Math.max(r.y + .6, Math.min(Math.max(r.y + 1.2, cime + 1.35), haut)) }; }      // juste au-dessus de la tour : la photo montre les deux, lui sur son nuage et tous les autres qui basculent
  const B = r.but, u = borne(r.t / .24, 0, 1), k = 1 - (1 - u) ** 3, pose = borne((r.t - .13) / .22, 0, 1), rebond = r.t > .24 ? Math.sin((r.t - .24) * 15) * Math.exp(-(r.t - .24) * 7) * .22 : 0; r.x = lerp(B.x0, B.x, k); r.y = lerp(B.y0, B.y, k) + Math.sin(u * Math.PI) * .7 - rebond; r.a = B.a0 * (1 - k);
  if (!P.tour.perches && P.perche?.etat === 'attend') { P.perche.etat = 'saute'; P.perche.t = .3; P.perche.x0 = sc.cam.x; }      // l'ancien s'efface doucement, il n'attendait que toi
  if (!sc.visible(r.y, 4)) return; if (pose > 0 && !r.souffle) { r.souffle = true; const y = B.y - F.hauteur * .42; sc.part({ k: 'anneau', x: B.x, y, r: .9, r2: 3, vie: .4, coul: '#fff' }); for (let i = 0; i < 6; i++) { const c = i % 2 ? 1 : -1; sc.part({ k: 'duvet', x: B.x + c * alea(.6, 1.7), y: y + alea(-.3, .2), vx: c * alea(1, 3.6), vy: alea(-.4, 1.4), g: 1.5, r: alea(.12, .28), vie: alea(.4, .8), coul: '#fff', f: .94 }); } }
  sc.vivre(e, r, dt, { cible: { x: r.x * .6, y: r.y - 9 }, danger: 1 }); e.bras = 1 + Math.sin(sc.t * 24) * .3; e.humeur = 'peur'; e.sy *= 1 - rebond * .5;
  sc.auLoin(r.x, r.y, () => { nuage(B.x, B.y - F.hauteur * .42 - rebond * .6, r.mi ? 3.6 : 4.1, pose * (1 + Math.sin(pose * Math.PI) * .22)); sc.animal({ rang: r.rang, tenue: r.tenue, x: r.x, y: r.y + .1, a: r.a, libre: true }, e); });
}
function dessinerPerche(dt, som) {
  if (P.tour.perches) return dessinerCopains(dt, som);
  const sc = scene, r = P.reste;
  const B = P.perche; if (!B || B.etat === 'parti' || (!som && !r)) return; const m = P.tour, F = ANIMAUX[B.rang], attend = B.etat === 'attend', bientot = B.etat === 'saute' && !r && m.etat !== 'perdu' && (m.sauteur || m.reserve?.saut) && !m.chutes.some((c) => c.saut); B.t = bientot ? 0 : B.t + dt;      // un géant arrive d'abord ? Il patiente sur son nuage
  if (attend) B.y = vers(B.y, yDe(B.n) + .1, dt, 2.5);
  const x = B.x = (attend ? sc.cam.x : B.x0 ?? (B.x0 = sc.cam.x)) + B.cote * (sc.l / 2 / sc.s / sc.cam.z - 1.55), fl = Math.sin(sc.t * 1.2) * .10, part = (attend ? 1 : borne(1 - (B.t - .5) * 1.6, 0, 1)); if (part <= 0) { B.etat = 'parti'; return; } if (!sc.visible(B.y, 4)) return;
  const kb = B.vu = attend ? vers(B.vu ?? 0, sc.sousMenu(B.y, .9 * sc.s), dt, 12) : 1; if (kb < .02) return; sc.g.save(); sc.g.globalAlpha = kb * part; nuage(x, B.y + fl - F.hauteur * .42, 3.6); sc.g.restore(); if (!attend && (B.pris || m.chutes.some((c) => c.saut))) { B.pris = true; return; }
  const e = sc.etatDe('perche'), pres = borne(1 - (B.n - m.score - 1) / 7, 0, 1), saut = Math.abs(Math.sin(sc.t * (5 + pres * 4))) * .32 * pres; sc.vivre(e, { x, y: B.y, a: 0 }, dt, { cible: som || { x, y: B.y - 6 }, danger: 0 }); if (pres > 0) { e.joie = .3; e.bras = .9 + Math.sin(sc.t * (9 + pres * 9)) * .4; } else e.bras = Math.max(e.bras, Math.sin(sc.t * 1.3) > .2 ? .95 + Math.sin(sc.t * 12) * .35 : 0);
  sc.g.save(); sc.g.globalAlpha = kb * part; sc.animal({ rang: B.rang, tenue: B.tenue, x, y: B.y + fl + saut, a: Math.sin(sc.t * 2.1) * .05, libre: true }, e); sc.g.restore();
}

function liberer() {
  const B = P.bloc, x = scene.cam.x + B.cote * 2.6 / scene.cam.z; B.etat = 'libre'; B.t = 0; B.x = x; if (P.mode === 'solo' || P.mode === 'potes') P.tour.silence = P.tour.temps + 4; P.pieces += 60; scene.secousse = .20; Son.jouer('eclat', { v: B.libre ? 0 : 1 }); Son.jouer('libre', { v: 1, delai: .18 }); Son.vibrer(2);
  if (!B.libre) for (let i = 0; i < 24; i++) { const a = Math.random() * 6.28, v = 2 + Math.random() * 6; scene.part({ k: 'papier', x: x + Math.cos(a) * .5, y: B.y + Math.sin(a) * .5, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 2, g: 9, r: alea(.08, .22), vie: alea(.9, 1.7), va: alea(-5, 5), a, coul: ['#e9f8ff', '#bfe6fa', '#8fcdf0', '#ffffff'][i % 4], f: .97 }); }
  P.tour.L.slice(-10).forEach((q) => { scene.etatDe(q.id).joie = 2.2; }); O.libre();
}
function dessinerBloc(dt) {
  if (P.bloc?.etat === 'fini') blocSuivant(); const B = P.bloc, sc = scene, g = sc.g, s = sc.s; if (!B) return; B.t += dt; if (B.etat === 'attend') { B.y = vers(B.y, yDe(B.n) - .4, dt, 2); if (!sc.visible(B.y, 4)) return; }
  const n = fond.im.nuage2 || fond.im.nuage1, x = B.etat === 'attend' ? sc.cam.x + B.cote * 2.6 / sc.cam.z : B.x, fl = Math.sin(sc.t * 1.1) * .12;
  const kb = B.etat === 'attend' ? sc.sousMenu(B.y, .9 * s) : 1; if (kb <= 0) return; g.save(); g.globalAlpha = kb;
  if (n) { const w = 3.7 * s, h = w * n.height / n.width; g.drawImage(n, sc.X(x) - w / 2, sc.Y(B.y + fl - .85) - h * .35, w, h); }
  if (B.etat === 'attend') { g.save(); g.translate(sc.X(x), sc.Y(B.y + fl + .15)); if (B.libre) dessinerLibre(g, B.nom, 1.9 * s, sc.amb, sc.t); else B.image.dessiner(g, 2.5 * s, sc.t, borne(P.tour.score / B.n, 0, .92)); g.restore(); g.restore(); return; } g.restore();
  const u = B.t, y = B.y + .3 + (u < .5 ? Math.sin(u * 6.28) * .8 : Math.max(0, u - .5) ** 1.7 * 1.5), bx = x + Math.sin(u * 1.5) * .35, k = Math.min(1, u * 2.4); ballon(bx + (B.nom === 'bonhomme' ? .22 : 0), y + (HAUTS[B.nom] || 1.1), 2.5 * borne((u - .25) * 2.6, 0, 1));
  g.save(); g.translate(sc.X(bx), sc.Y(y)); g.scale(.4 + .6 * k, .4 + .6 * k); dessinerLibre(g, B.nom, 2.1 * s, sc.amb, sc.t, { humeur: 'joie', bouche: .9 }); g.restore(); if (Math.random() < dt * 5) sc.part({ k: 'etoile', x: bx + alea(-.8, .8), y: y - .5, vx: 0, vy: -1, g: 1, r: .12, vie: .7, va: 3, coul: '#ffe27a', f: 1 }); if (u > 4.5) B.etat = 'fini';
}
function blocSuivant() { const B = P.bloc, n = !P.suite && LEGENDES[P.carte][1].find((v) => v > B.n && v > P.tour.score); P.bloc = n ? { n, nom: B.nom, libre: true, y: yDe(n), cote: -B.cote, image: B.image, t: 0, etat: 'attend' } : null; }
const HAUTS = { nounours: 1.4, bonhomme: 1.8, poney: 1.7, kitsune: 1.7, diplo: 1.3, dragonnet: 1.55, guimauve: 1.52, phenix: 1.4, empereur: 1.35 };      // chapeau, queues, crème : le ballon s'accroche plus haut
function ballon(x, y, large) {
  if (fond.monde?.emporte) return void (large > 0 && fond.monde.emporte(fond, scene.g, scene.X(x), scene.Y(y + large * .30), large * 1.35 * scene.s, scene.t));
  const b = fond.im.montgolfiere || fond.im.lanterne || fond.im.colisnoel, sc = scene; if (!b || large <= 0) return; const voile = b === fond.im.colisnoel, c = voile ? .71 : 1, w = large * sc.s * (voile ? 1.2 : 1), h = w * c * b.height / b.width, X = sc.X(x) - w / 2, Y = sc.Y(y) - h * .86;
  if (voile) sc.g.drawImage(b, 0, 0, b.width, b.height * c, X, Y, w, h); else sc.g.drawImage(b, X, Y, w, h);
}
const yDe = (n) => { const m = P.tour; return m.yAncre + (m.M || m.mesurer()).H + (n >= m.score ? monteeDe(n - m.score, m.dessus, m.stats.geants) : (n - m.score) * 1.62); };

function jetDeau(m, dt) {
  if (P.souffle > 0 && m.ancre >= 0) { P.souffle -= dt; const f = borne(P.souffle * 2, .3, 1); if (zen(m.L[m.ancre])) { if (Math.random() < dt * 34) { const c = [-.85, -.1, .6][Math.floor(Math.random() * 3)]; scene.part({ k: 'duvet', x: m.X + c + alea(-.14, .14), y: m.yAncre + alea(1.35, 1.6), vx: Math.sin(scene.t * 6 + c * 3) * .5, vy: alea(1.9, 2.9) * f, g: .3, r: alea(.13, .27), t: .75, vie: alea(1.45, 1.9), coul: '#fff', f: .99 }); } } else for (const c of [-1, 1]) if (Math.random() < dt * 45) scene.part({ k: 'goutte', x: m.X + c * alea(1.35, 1.6), y: m.yAncre + .9, vx: c * alea(.4, 2.4) * f, vy: alea(6, 11) * f, g: 15, r: alea(.07, .17), vie: alea(.7, 1.1), coul: scene.amb.lave ? '#ffd9a0' : '#eafcff', f: .99 }); }
}
const zen = (q) => nomPerso(q.rang, tenueDe(q)).startsWith('capybara');
function delivrer() {
  P.souffle = .7; scene.secousse = .36; Son.jouer('plouf', { v: .85, r: .62, min: 0 }); Son.vibrer(3);
}
function ciel(som) {
  const sc = scene; if (!(P.rouge >= .02)) return; sc.ecran((g) => { const y = som ? borne(sc.ecranY(som.y), 0, sc.h) : sc.h / 2, d = g.createRadialGradient(sc.l / 2, y, 0, sc.l / 2, y, sc.h * .85); d.addColorStop(0, 'rgba(10,12,52,.10)'); d.addColorStop(.28, 'rgba(10,12,52,.42)'); d.addColorStop(1, 'rgba(8,9,44,.92)'); g.globalAlpha = P.rouge; g.fillStyle = d; g.fillRect(0, 0, sc.l, sc.h); });
}

export function jeu(dt) {
  const m = P.tour, sc = scene, rire = m.doux && !P.face, crit = m.etat === 'critique' && !rire;
  if (P.gel > 0) { P.gel -= dt; P.vitesse = P.phase === 'jeu' ? 0 : .02; } else P.vitesse = Math.min(1, P.vitesse + dt * 5); if (P.attend) P.vitesse = 0;
  const w = P.sifflet; if (w) {      // elle siffle en tombant, et le sifflet finit pile sur le choc ; une pause le coupe, la reprise le relance là où il en était
    const t = (w.d.tA - m.tm) / m.vite, dure = 1 / w.k; if (t <= .05 || P.phase !== 'jeu') { if (P.phase !== 'jeu') Son.couper(w.s); P.sifflet = null; } else if (!w.s && P.vitesse > .5 && t <= dure) w.s = Son.jouer('siffle', { v: .55, r: w.k, debut: Math.max(0, dure - t) * w.k }) || true;
  }
  if (P.phase === 'jeu') {
    if (P.souris != null) m.bouger(borne(P.souris - m.cible, -16 * dt, 16 * dt)); if (P.touche) m.bouger(P.touche * 6.5 * dt);
    if (!P.attend && !P.calme) P.duree += dt; const b = Son.mesure(); if (b !== null && !crit && P.vitesse > .95) { let u = (b * 4 - m.tm / TEMPS) % 1; if (u > .5) u--; if (u < -.5) u++; const e = u * TEMPS; if (Math.abs(e) < .012 || m.score) { if (!P.cale) P.ecart = e; P.cale = true; } if (P.cale) { let d = e - P.ecart; if (d > TEMPS / 2) d -= TEMPS; if (d < -TEMPS / 2) d += TEMPS; P.ecart += d * Math.min(1, dt * 2); m.tm += dt * borne(P.ecart * 1.2, -.06, .06); } else m.tm += borne(e * .3, -dt * .25, dt * .25); }     // les chutes arrivent pile sur la musique, dès la première ; l'horloge du son avance par à-coups, on suit donc sa moyenne
  }
  if (P.attend && !P.face) attendreGeste(m, dt); else if (P.hote && P.appris != null && P.phase === 'jeu') { if (P.appel) P.appel.t += dt; P.montre = vers(P.montre ?? 1, P.doigt || (P.appel && P.appel.t < 2.2) ? 0 : 1, dt, 9); O.guider(null, P.montre); }      // il joue en tapotant : la main ne revient lui montrer le glissé que s'il s'arrête
  const du = dt * P.vitesse, n = Math.ceil(du / PAS - .02); for (let i = 0; i < n; i++) m.pas(du / n);      // toute la durée de l'image est jouée, en pas égaux : aucun reste, donc aucune image en avance ou en retard
  coller(m, dt); const vivant = m.etat !== 'perdu', som = vivant ? m.sommet() : null, la = vivant && !rire ? Math.min(1.2, Math.abs(m.th) / TOUR.chute * 1.15) : 0;
  sc.efface = false; camera(m, som, dt, crit); if (!P.face) jetDeau(m, dt * P.vitesse); sc.maj(dt); fond.agite *= Math.exp(-dt * 1.4); sc.effacer(); sc.dessinerFond(0); if (!P.face) ciel(som); sc.debut();
  if ((P.pouls -= dt) <= 0) { P.pouls = .4; intensite(P.phase === 'jeu' ? .12 + Math.min(.55, m.score / (P.face ? 24 : 55)) + la * .45 + presRecord(m) * .5 : 0); fete(feteDe(m, la)); }
  if (crit) { const u = Son.mesure(), n = u === null ? -1 : Math.floor(u * 4); P.coeur -= dt; const bat = n >= 0 && n !== P.battement && P.coeur < TEMPS * 1.2; P.battement = n; if (P.coeur <= 0 || bat) { P.coeur = TEMPS * (n < 0 ? 1 : 1.65); Son.jouer('coeur', { v: 1 }); Son.vibrer(1); } } else if (vivant && la > .42) { P.alerte = (P.alerte || 0) - dt; if (P.alerte <= 0) { P.alerte = .9; Son.jouer('craque', { v: .2 + la * .4, r: alea(.9, 1.15) }); } }
  if (som && scene.arc && m.score < ARC) scene.arc = vers(scene.arc, yDe(ARC) + SOUS_ARC, dt, 1.2);
  if (som && !P.face && m.bonus) { if (m.score < LUNE) scene.but = vers(scene.but, yDe(LUNE), dt, 1.2); for (const B of [P.bloc, P.perche]) if (B?.etat === 'attend' && m.score < B.n) B.y = vers(B.y, yDe(B.n), dt, 1.2); }      // un choix osé retarde la baleine : le ciel se remet à la bonne hauteur sans qu'on le voie
  const f = P.ruban; if (f && som) { if (f.passe) f.k = Math.max(0, f.k - dt * 1.1); else { f.y = vers(f.y, yDe(f.n), dt, 2.5); f.k = Math.min(1, f.k + dt * 3); } }
  if (f?.k > 0 && (som || !f.passe)) sc.ruban(f.y, f.passe ? 1 : f.k, som ? presRecord(m) : 0, f.passe ? 1 - f.k : 0, f.x);      // il reste tendu quand tout tombe : on voit, et la photo montre, de combien on l'a raté
  if (P.phase !== 'fini') { sc.auLoin(sc.cam.x, P.bloc?.y || 0, () => dessinerBloc(dt)); sc.auLoin(sc.cam.x, P.perche?.y || 0, () => dessinerPerche(dt, som)); }
  sc.glace(borne(-m.V * .012, -.12, .12) + (vivant && m.ancre < 0 ? m.th * .10 : 0), Math.sin(sc.t * 1.6) * .035, m.surGlace || !vivant ? m.X + P.colle : P.xGlace || 0); if (m.surGlace) P.xGlace = m.X + P.colle;
  if (som) { dessinerTour(m, dt, la, som, crit); couver(m, dt); dessinerChutes(m, dt, som); guirlandes(m); } else { for (const c of m.chutes) filer(c, null); dessinerPlongeon(m.corps, dt); couver(m, dt); suivreCoupable(dt); if (P.phase !== 'fini') { dessinerReste(dt); dessinerReste(dt, P.mousse); } } if (P.restes.length) finirPlongeon(dt);
  sc.dessinerNageurs(dt); sc.eau(); sc.particules(); if (som) danger(m, crit, dt); else P.rouge = vers(P.rouge || 0, 0, dt, 14);
  if (P.phase === 'chute' && P.arrive && (P.face || P.pluie)) { P.phase = 'fini'; O.finir(P); }
}
function coller(m, dt) { const jeu = P.phase === 'jeu' && !(P.gel > 0), u = scene.s * scene.cam.z, veut = jeu && !P.attend ? borne(borne(m.cible + (O.ecart?.() || 0) / u * 1.15, -TOUR.bord, TOUR.bord) - m.X, -.9, .9) : 0; P.colle = vers(P.colle || 0, veut, dt, jeu ? (O.ecart ? 150 : 60) : 12); }
function camera(m, som, dt, crit) {
  const c = scene.cam, sc = scene;
  if (som) {
    const vue = sc.h / sc.s, pied = m.surGlace ? GLACE.surface - 1.7 : m.yAncre - 1.9, etage = P.face ? 0 : (m.haut - ETAGE) / 6, air = vue * .63, droite = m.yAncre + m.M.H - pied, z = P.face ? borne(vue * .60 / (som.y - pied + 1.2), .60, 1.02) : borne(vue * .60 / (droite + 1.2), .60 - etage * .15, 1.02 - Math.min(1, m.stats.geants / 4) * .32); if (!crit) P.z = vers(P.z, z, dt, 2.2); c.z = vers(c.z, P.z, dt, 4);
    const demi = vue / 2 / c.z, bas = pied - (P.face ? .12 : .12 + Math.min(1, m.stats.geants / 2) * .14) * vue / c.z, haut = som.y - (P.face ? demi * .22 : demi - air), milieu = Math.max(bas + demi, P.face ? haut : Math.min(haut, m.yAncre + demi * .82)), y0 = Math.max(0, milieu - (sc.yEau - sc.h / 2) / sc.s), y = P.vise = vers(P.vise ?? (P.calme ? (c.y = Math.max(0, y0 - 9), y0) : y0), y0, dt, 11); P.vy = (P.vy || 0) + ((y - c.y) * 46 - (P.vy || 0) * 13.6) * dt; c.y += P.vy * dt; const dl = sc.l / 2 / sc.s / c.z - 1.25; const xv = m.X + P.colle; if (P.socle !== m.ancre) { if (P.socle !== undefined) P.pan = (P.pan || 0) + (P.xv - xv) * .10; P.socle = m.ancre; } P.xv = xv; P.pan = vers(P.pan || 0, Math.sign(som.x) * Math.max(0, Math.abs(som.x + Math.sin(m.th) * 1.2 - xv * .10) - dl), dt, 5); P.vx = (P.vx || 0) - (P.dx * 46 + (P.vx || 0) * 13.6) * dt; P.dx += P.vx * dt; c.x = xv * .10 + P.pan + P.dx;      // la part qui suit la glace est rigide : elle ne glisse pas sous le doigt
  } else if (P.grande) return;      // la photo : la vue est déjà posée
  else if (m.net && !P.face) {      // la vue ne recule jamais : elle regarde la tour s'abattre, puis plonge avec elle
    const T = Math.sqrt(2 * m.hFin / m.gFin), bas = -(sc.yEau - sc.h * .575) / sc.s, k = m.tFin / T / .7, G = P.recul, va = Math.min(1, m.tFin * 2.5); c.loin = 0; G.t += dt; if (G.t > .20 && !G.pris) { G.pris = true; O.photo(); } if (k >= 1 && !P.arrive) P.arrive = m.tFin; const u = P.arrive ? m.tFin - P.arrive : 0; P.pluie = m.tFin > T;
    c.z = vers(c.z, 1, dt, 3.2 * va); c.y = P.arrive ? bas - Math.sin(u * 9) * .55 * Math.exp(-u * 4.2) : P.camY0 + (bas - P.camY0) * 1.212 * (k < .35 ? k * k / .7 : k - .175); c.x = m.verse ? vers(c.x, (P.camX0 ??= c.x) + m.sensFin * 1.1, dt, 5 * P.vitesse) : vers(c.x, 0, dt, 5 * va);
  } else if (!P.face) {
    const T = Math.sqrt(2 * m.hFin / m.gFin), bas = -(sc.yEau - sc.h * .575) / sc.s, k = m.tFin / T / .7, G = P.recul, r = calme.matches ? 1 : borne(G.t / RECUL.monte, 0, 1), w = borne(m.tFin / T * 4, 0, 1), e = c.loin = (1 - (1 - r) ** 3) * (1 - w * w * (3 - 2 * w)); G.t += dt; if (G.t > RECUL.photo && !G.pris) { G.pris = true; O.photo(); } if (k >= 1 && !P.arrive) P.arrive = m.tFin; const u = P.arrive ? m.tFin - P.arrive : 0; P.pluie = m.tFin > T;
    G.z0 = vers(G.z0, 1, dt, 5 * Math.min(1, m.tFin * 2.5)); c.z = G.z0 ** (1 - e) * G.z ** e; c.courbe = G.courbe * (.7 + .3 * Math.min(1, G.t / RECUL.tient));
    c.y = lerp(P.arrive ? bas - Math.sin(u * 9) * .55 * Math.exp(-u * 4.2) : P.camY0 + (bas - P.camY0) * 1.212 * (k < .35 ? k * k / .7 : k - .175), c.cime - (sc.yEau - sc.h * (.5 + (G.haut - .5) / c.z)) / sc.s, e); c.x = vers(c.x, 0, dt, 5 * Math.min(1, m.tFin * 2.5));
  } else {   // en duel, elle plonge avec tout le monde et s'arrête un peu sous la mer, pour les regarder remonter
    const S = P.suivis = P.suivis || m.corps.filter((q) => q.y > 0).slice(-8).map((q) => ({ q, y0: q.y })), bas = -(sc.yEau - sc.h * .575) / sc.s, y = P.camY0 + Math.min(0, S.reduce((n, k) => n + k.q.y - k.y0, 0) / Math.max(1, S.length)) - Math.max(0, m.tFin - .9) ** 2 * 6; if (y <= bas && !P.arrive) P.arrive = m.tFin; const u = P.arrive ? m.tFin - P.arrive : 0; c.y = P.arrive ? bas - Math.sin(u * 9) * .55 * Math.exp(-u * 4.2) : y; const mx = S.reduce((n, k) => n + k.q.x, 0) / Math.max(1, S.length); c.x = vers(c.x, P.arrive ? 0 : mx * .8, dt, P.arrive ? 5 : 9); c.z = vers(c.z, 1, dt, 5 * Math.min(1, m.tFin * 2.5));
  }
}
function temoin(m, la, dt, crit) {
  const va = m.th + m.om * .4, k0 = Math.abs(va) / m.seuil, w = P.temoin, s = Math.sign(va) || 1; if (w) { w.t += dt; if (k0 > .5) w.calme = 0; else w.calme += dt; if (w.id !== null && !m.L.some((q) => q.id === w.id)) { P.temoin = null; return null; } if (k0 > .8) w.s = s; if (w.calme > .2 && !w.ouf) { w.ouf = .001; const e = scene.etatDe(w.id); if (w.pic > 1.35) { e.joie = 0; Son.voix(w.rang, { v: .34, r: .72 }); } else w.ouf = 9; } if (w.ouf) { w.ouf += dt; if (w.ouf > .9) P.temoin = null; } w.pic = Math.max(w.pic, k0); return P.temoin; }
  if (k0 < 1 || m.averse > 0 || m.solide > 0 || m.M.n < 3) return null; let k = m.L.length - 1, max = .02, x = 0; for (let i = Math.max(1, m.ancre + 2); i < m.L.length; i++) { x = m.L[i].dx * s; if (x > max) { max = x; k = i; } } const q = m.L[k]; P.temoin = { id: q.id, rang: q.rang, s, t: 0, calme: 0, ouf: 0, pic: k0 }; scene.etatDe(q.id).sv += 4; Son.voix(q.rang, { v: .30, r: 1.32 }); return P.temoin;
}
function dessinerTour(m, dt, la, som, crit) {
  const sc = scene, bas = sc.milieu - sc.h / 2 / sc.s / sc.cam.z - 3; let i0 = Math.max(0, m.ancre - 26); const R = m.placer(i0); for (const r of R) r.x += P.colle * (r.i <= m.ancre ? 1 : (1 - (r.i - m.ancre) / (m.L.length - 1 - m.ancre)) ** 1.5); const c = m.chutes.find((q) => q.etat === 'vole'), cible = c ? { x: c.x, y: c.y } : { x: som.x, y: som.y + 6 }, pente = borne(m.th / TOUR.chute, -1, 1), k = Math.exp(-dt * 16), n = m.L.length; P.calin = Math.max(0, P.calin - dt * 1.5); P.poses = R;
  const w = temoin(m, la, dt * P.vitesse, crit); let tasse = 0; const serre = P.calin > 0 ? Math.sin(P.calin * Math.PI) * .10 : 0, agrippe = borne((la - .45) * 1.8, 0, 1);
  R.forEach((r) => {
    const q = m.L[r.i], e = sc.etatDe(q.id), F = ANIMAUX[q.rang], haut = n - 1 - r.i, porte = r.i > m.ancre;
    if (e.recale) { e.ox = e.recale.x - r.x; e.oy = e.recale.y - r.y - tasse; e.oa = Math.atan2(Math.sin(e.recale.a - r.a), Math.cos(e.recale.a - r.a)); if (Math.abs(e.oa) > 1.7) e.oa = 0; e.recale = null; } if (e.ox || e.oy || e.oa) { const f = k ** (1 / (1 + .35 * Math.hypot(e.ox, e.oy))); e.ox *= f; e.oy *= f; e.oa *= f; if (Math.abs(e.ox) + Math.abs(e.oy) + Math.abs(e.oa) < .0005) e.ox = e.oy = e.oa = 0; } else e.ox = e.oy = e.oa = 0; r.x += e.ox; r.y += e.oy + tasse; r.a += e.oa;
    sc.vivre(e, r, dt, { cible, danger: !porte ? la * .4 : crit || la > .80 ? 1 : w?.id === q.id && !w.ouf ? .9 : Math.max(!P.face && q.mou > .16 ? .44 + q.mou * .25 : 0, Math.min(.41, la * .55 + m.rates * .09)), pente: porte ? pente : 0 });
    if (porte && !P.face) { if (q.mou) { r.a += Math.sin(sc.t * 8 + r.i) * q.mou * .05; if (e.chancelle) { const u = (e.chancelle += dt * P.vitesse) / .8; r.a -= Math.sign(q.dx) * Math.sin(u * 13) * (1 - u) ** 2 * q.mou * .42; e.bras = Math.max(e.bras, (1 - u) * 1.2 + Math.sin(sc.t * 30) * .2); if (u >= 1) e.chancelle = 0; } } else if (e.gene > 0) { e.gene -= dt; e.humeur = 'inquiet'; } else if (e.humeur === 'calme' && haut) e.humeur = 'content'; }      // bien posé, il est aux anges ; de travers, il se dandine et n'est pas fier
    e.clos = borne((e.clos || 0) + (e.humeur === 'joie' ? dt : -dt * .4), 0, 1.6); if (e.clos > .8 && e.humeur === 'joie') e.humeur = 'content';      // les yeux ne restent plissés de bonheur qu'un instant : on veut voir leurs grands yeux
    if (porte && m.doux && !P.face && Math.abs(m.th) > m.seuil * .6) { e.bras = 1.1 + Math.sin(sc.t * 24 + r.i) * .16; if (la < .6) { e.humeur = 'joie'; e.bouche = .8; } }
    if (porte && agrippe > 0) { e.bras = lerp(e.bras, .85 + Math.sin(sc.t * 26 + r.i) * .16, agrippe); const v = agrippe * (e.tete || 0); r.a += Math.sign(m.th) * v * .42; r.y += v * .22; r.x += Math.sign(m.th) * v * .18; } e.tete = vers(e.tete ?? (haut === 0 ? 1 : 0), haut === 0 ? 1 : 0, dt, 12);
    if (w?.id === q.id && !crit) {
      if (!w.ouf) { const a = Math.min(1, w.t * 6); e.rx = lerp(e.rx, w.s, a); e.ry = lerp(e.ry, -.1, a); e.cligne = 0; e.bouche = .75; r.x += Math.sin(sc.t * 46) * .035 * a; e.bras = 1 + Math.sin(sc.t * 24) * .22; if (Math.random() < dt * 9) sc.part({ k: 'goutte', x: r.x + w.s * F.largeur * .42, y: r.y + F.hauteur * .34, vx: w.s * alea(1, 2.2), vy: alea(1.2, 2.4), g: 9, r: alea(.06, .10), vie: .55, coul: '#d9f4ff', f: .99 }); }
      else if (w.ouf < .9) { e.humeur = 'calme'; e.cligne = 1; e.bouche = .5; e.sy *= 1 - Math.sin(w.ouf / .9 * Math.PI) * .10; if (!w.nuage) { w.nuage = true; for (let i = 0; i < 4; i++) sc.part({ k: 'duvet', x: r.x + w.s * F.largeur * (.42 + i * .06), y: r.y + F.hauteur * .02, vx: w.s * alea(.8, 1.7), vy: alea(.2, .7), r: alea(.12, .24), vie: alea(.5, .9), coul: '#fff', f: .95 }); } }
    }
    if (e.tend) { const t = e.tend; t.t += dt; const u = t.t / .55; if (u >= 1) e.tend = null; else if (u > 0) { const w = Math.sin(u * Math.PI); r.x += t.s * w * .22; r.a += t.s * w * .20; e.bras = Math.max(e.bras, w * 1.2); } }
    if (e.saut) { const u = (e.saut += dt * P.vitesse) / .26; if (u >= 1) e.saut = 0; else r.y += Math.sin(u * Math.PI) * .30; }
    if (e.vrille) { const u = Math.min(1, (e.vrille.t += dt * P.vitesse) / .46); r.y += Math.sin(u * Math.PI) * 1.05; r.a -= e.vrille.s * Math.PI * 2 * (u < 1 ? u * u * (3 - 2 * u) : 0); if (u >= 1) { e.vrille = null; e.sv = -3; } }
    if (serre && porte) { e.sy *= 1 - serre; e.sx *= 1 + serre * .8; tasse -= serre * F.hauteur * .7; } tasse -= porte ? e.s * F.hauteur * .5 : 0;
    if (r.y < bas) return; if (r.i === m.ancre) { e.bras = .5 + Math.sin(sc.t * 5) * .45; e.rx = borne(m.V * .12, -1, 1); if (P.souffle > 0 && e.humeur !== 'peur' && zen(q)) { e.humeur = 'joie'; e.bouche = 0; } }
    e.vu = { x: r.x, y: r.y, a: r.a, t: sc.t }; sc.animal({ rang: q.rang, tenue: tenueDe(q), x: r.x, y: r.y, a: r.a, ampleur: q.ampleur }, e);
  });
  if (m.surGlace && Math.abs(m.V) > 2.5 && Math.random() < dt * 18) sc.part({ k: 'goutte', x: m.X - Math.sign(m.V) * 2.6 + alea(-.4, .4), y: .1, vx: -m.V * .25 + alea(-.6, .6), vy: alea(1, 3.4), g: 12, r: alea(.05, .11), vie: .7, coul: sc.amb.lave ? '#ffb347' : '#eafcff', f: .99 });
  etoilesEnRond(m, R.at(-1), dt);
}
const FANIONS = ['#ff6f61', '#ffd35c', '#4fc3c7', '#fff6e6', '#ff9ec0', '#7f8cf0'];
function feston(x1, y1, cx, cy, x2, y2, n, k0) {      // une corde en papier et ses fanions, en pixels
  const sc = scene, g = sc.g, u = sc.s; g.lineCap = 'round'; for (const [c, l, d] of [['rgba(20,34,70,.28)', .075, .05], ['#fff6e6', .055, 0]]) { g.strokeStyle = c; g.lineWidth = u * l; g.beginPath(); g.moveTo(x1, y1 + u * d); g.quadraticCurveTo(cx, cy + u * d, x2, y2 + u * d); g.stroke(); }
  for (let k = 0; k < n; k++) { const v = (k + .5) / n, w = 1 - v, x = w * w * x1 + 2 * w * v * cx + v * v * x2, y = w * w * y1 + 2 * w * v * cy + v * v * y2, t = u * .16; g.save(); g.translate(x, y); g.rotate(Math.sin(sc.t * 5 + k + k0) * .16); for (const [c, d] of [['rgba(20,34,70,.25)', u * .045], [FANIONS[(k + k0) % FANIONS.length], 0]]) { g.fillStyle = c; g.beginPath(); g.moveTo(-t, d); g.lineTo(t, d); g.lineTo(0, t * 1.9 + d); g.fill(); } g.restore(); }
}
function guirlandes(m) {
  const sc = scene, u = sc.s; for (const f of m.fils) {
    let bas = null; f.membres.forEach((id, i) => {
      const c = m.chutes.find((q) => q.id === id), r = c ? null : P.poses.find((q) => m.L[q.i].id === id), q = c || r; if (!q || q.y === undefined || c?.etat === 'rate') return; const F = ANIMAUX[c ? c.rang : m.L[r.i].rang];
      if (r && sc.visible(r.y, 2)) { const l = F.largeur * .44, dx = Math.cos(r.a) * l, dy = Math.sin(r.a) * l, y = r.y - F.hauteur * .10; feston(sc.X(r.x - dx), sc.Y(y + dy), sc.X(r.x), sc.Y(y - F.hauteur * .52), sc.X(r.x + dx), sc.Y(y - dy), 5, i); }      // sur la tour : un feston sous le menton
      if (bas && c) { const x1 = sc.X(bas.x), y1 = sc.Y(bas.y), x2 = sc.X(c.x), y2 = sc.Y(c.y - F.hauteur * .42), s = i % 2 ? 1 : -1; feston(x1, y1, (x1 + x2) / 2 + s * u * .5, (y1 + y2) / 2 + Math.sin(sc.t * 3 + i) * u * .08, x2, y2, borne(Math.round(Math.hypot(x2 - x1, y2 - y1) / u / .42), 1, 7), i * 2); }
      bas = { x: q.x, y: q.y + F.hauteur * .40 };
    });
  }
}
function etoilesEnRond(m, top, dt) {
  if (!top || (!P.astres.length && m.averse > 0)) { P.anneau = null; return; } const la = Math.abs(m.th) / TOUR.chute * 1.15; P.seul = Math.max(0, (P.seul || 0) - dt); P.voile = vers(P.voile ?? 1, la > .42 || P.seul > 0 || m.chutes.some((c) => c.genre === 'rare' && c.etat === 'vole' && c.r < 1.2) ? 0 : 1, dt, 9); if (P.voile < .03) { P.anneau = null; return; } const F = ANIMAUX[m.L.at(-1).rang], R = F.largeur * .62, y0 = top.y + F.hauteur * .52, A = P.anneau || (P.anneau = { i: top.i, dx: 0, dy: 0, x: top.x, y: y0 }); if (A.i !== top.i) { A.i = top.i; A.dx = A.x - top.x; A.dy = A.y - y0; } const doux = Math.exp(-dt * 18); A.dx *= doux; A.dy *= doux; const x = A.x = top.x + A.dx, y = A.y = y0 + A.dy, N = m.prix, gros = Math.max(.82, Math.min(1, (6 / N) ** .5)) / Math.min(1, scene.cam.z) ** .7, tour = R * (N > 10 ? 1.14 : 1);      // plus l'averse coûte, plus la couronne est fournie ; de loin aussi, chaque étoile se compte
  P.astres.slice(0, N).forEach((q, i) => { q.t += dt; const a = scene.t * 2.4 + i * Math.PI * 2 / N, k = Math.min(1, q.t * 4), z = Math.sin(a); scene.astre(x + Math.cos(a) * tour, y + z * -.16 + .1, (.19 + z * .04) * gros * (k < 1 ? 1.8 - .8 * k : 1), '#ffd84a', Math.sin(scene.t * 3 + i) * .3, k * P.voile); });
}
const ETAGE_BANDE = ANIMAUX[0].hauteur * POSE.tasse, etatVol = (id) => { let e = P.etats.get(id); if (!e) P.etats.set(id, e = { ...etatNeutre(), id: 'c' + id, p: Math.random() * 9 }); return e; };
function empiler(c, x, y, a, som) {
  const sc = scene; for (const q of c.pile || []) { const e = etatVol(q.id); a += Math.sin(sc.t * 4 + c.id) * .035; x -= Math.sin(a) * ETAGE_BANDE; y += Math.cos(a) * ETAGE_BANDE; e.x = x; e.y = y; e.a = a; e.humeur = 'joie'; e.bouche = .6; e.bras = .85 + Math.sin(sc.t * 9 + e.p) * .3; e.rx = borne(((som || c).x - x) * .6, -1, 1); e.ry = -.85; sc.animal({ rang: q.rang, tenue: tenueDe(q), x, y, a, libre: true }, e); } return [x - Math.sin(a) * .5, y + Math.cos(a) * ANIMAUX[c.pile ? 0 : c.rang].hauteur * .62, a];
}
function filer(c, som) {
  const sc = scene, e = etatVol(c.id), u = c.t, o = Math.min(1, u / .16), x = c.x - c.cote * (u * .8 + u * u * 3), y = c.y - Math.sin(Math.min(1, u / .3) * Math.PI) * .25 + u * .8 + u * u * 7, a = Math.sin(u * 7) * .08; if (!sc.visible(y, 8)) return; e.humeur = 'joie'; e.bouche = .7; e.bras = .7; e.coucou = .5 + Math.sin(sc.t * 18) * .4; e.sx = e.sy = 1; sc.animal({ rang: c.rang, tenue: tenueDe(c), x, y, a, libre: true }, e); const [X, Y, A] = empiler(c, x, y, a, som); sc.ombrelle(X, Y, ANIMAUX[c.rang].largeur * (c.pile ? .85 : .6) * o * (1 + .3 * Math.sin(o * Math.PI)), A);
}
function attendre(c, m, dt) {
  const h = P.poses.at(-1), e = etatVol(c.id), j = m.chutes.filter((q) => q.etat === 'pile').indexOf(c), l = (ANIMAUX[m.L.at(-1).rang].hauteur * .5 * POSE.tasse) + ETAGE_BANDE * (j + .5), k = 1 - Math.exp(-dt * 26), X = h.x - Math.sin(h.a) * l, Y = h.y + Math.cos(h.a) * l; e.x = lerp(e.x ?? X, X, k); e.y = lerp(e.y ?? Y, Y, k); e.a = lerp(e.a ?? h.a, h.a, k); c.a = e.a; e.humeur = 'joie'; e.bouche = .9; e.bras = 1.1; scene.animal({ rang: c.rang, tenue: tenueDe(c), x: e.x, y: e.y, a: e.a, libre: true }, e);
}
function dessinerChutes(m, dt, som) {
  const sc = scene;
  if (!P.face) { let v = false, w = false; const h = sc.h * .18; for (const c of m.chutes) { if (c.etat !== 'vole' || c.y === undefined) continue; const F = ANIMAUX[c.rang], y = sc.ecranY(P.etats.get(c.id)?.yv ?? c.y), r = F.diametre * .5 * sc.s * sc.cam.z, X = sc.l / 2 + (c.x - sc.cam.x) * sc.s * sc.cam.z; if (y + r < 0 || y - r * (c.pile ? 1 + c.pile.length * 1.7 : 1) > h) continue; if (X - r < 96) v = true; if (X + r > sc.l - 62) w = true; } if (v !== P.sousVignette || w !== P.sousPause) O.laisserVoir(P.sousVignette = v, P.sousPause = w); }
  for (const f of P.libres) { f.t += dt; sc.ombrelle(f.x + Math.sin(f.t * 3) * .4 + f.t, f.y + f.t * 3 + f.t * f.t * 3, 1.15, Math.sin(f.t * 5) * .4, borne(2.2 - f.t * 1.3, 0, 1)); } P.libres = P.libres.filter((f) => f.t < 1.8);
  for (const c of m.chutes) {
    if (c.etat === 'part') { filer(c, som); continue; } if (c.etat === 'pile') { attendre(c, m, dt); continue; }
    let e = P.etats.get(c.id); if (!e) P.etats.set(c.id, e = { ...etatNeutre(), id: 'c' + c.id, p: Math.random() * 9 }); const F = ANIMAUX[c.rang], r = c.r ?? 1, vole = c.etat === 'vole', monte = c.etat === 'monte'; if (monte) { const h = P.poses.find((q) => q.i === c.k); if (!h) continue; const H = ANIMAUX[m.L[c.k].rang], X = h.x + c.cote * (H.largeur * .42 + F.largeur * .34), k = 1 - Math.exp(-dt * 26); e.x ??= c.x; e.x += borne((X - e.x) * k, -15 * dt, 15 * dt); e.y ??= c.y; e.y += borne((h.y + H.hauteur * .12 - e.y) * k, -30 * dt, 30 * dt); c.x = e.x; c.y = e.y; c.a += borne((-c.cote * .22 - c.a) * (1 - Math.exp(-dt * 13)), -15 * dt, 15 * dt); } if (c.y === undefined) continue;
    if (e.sus === undefined) { e.sus = vole ? Math.max(0, sc.milieu + sc.h / 2 / sc.s / sc.cam.z + F.hauteur * .75 - c.y) : 0; e.ne = 0; e.te = borne(r * .55, .2, .55); if (c === P.hote) { e.sus = -borne(c.y - sc.milieu - sc.h / 2 / sc.s / sc.cam.z + 3.7, 1.5, .47 * c.v * r); e.te = -2 * e.sus / c.v; } } else e.ne += dt * P.vitesse; let y = c.y + (vole ? e.sus * Math.max(0, 1 - e.ne / e.te) ** 2 : 0); if (c === P.hote && vole) { P.hoteT += dt; y += Math.sin(sc.t * 2.1) * .14 * Math.exp(-e.ne * 6) + 6 * Math.max(0, 1 - P.hoteT / .9) ** 2; } e.yv = y;      // il entre toujours par le haut de l'écran, même appelé au dernier moment
    if (!(c.saut && vole) && !sc.visible(y, 4)) continue; costumer(c);
    if (vole) { c.a = c.genre === 'danseur' ? Math.cos(Math.min(2.2, Math.max(0, r)) * 3.4) * .5 : c.genre === 'ombrelle' ? -c.cote * -.20 * Math.min(1, r * 2) + Math.sin(sc.t * 3 + e.p) * .06 : c.genre === 'rare' ? Math.sin(sc.t * 3 + e.p) * .12 : c.glisse ? Math.sign(c.glisse) * .34 * Math.min(1, r * 3) : Math.sin(sc.t * 5 + e.p) * .10 * Math.min(1, r * 2); }
    let x = c.x;
    if (c.saut && vole && c.dou) { if (e.r0 === undefined) { e.r0 = Math.max(.2, r); e.sus = 0; } const u = borne(1 - r / e.r0, 0, 1), v = u * u * (3 - 2 * u); x = lerp(c.dou.x ?? c.x, c.x, v); e.yv = lerp(c.dou.y, c.y, v) + Math.sin(u * Math.PI) * 1.9; c.a = c.dou.cote * -Math.PI * 2 * v; e.joie = 1; } else if (c.saut && vole && P.perche) { if (e.r0 === undefined) { e.r0 = Math.max(.2, r); e.sus = 0; } const u = borne(1 - r / e.r0, 0, 1), v = u * u * (3 - 2 * u); x = lerp(P.perche.x ?? c.x, c.x, v); e.yv = lerp(P.perche.y, c.y, v) + Math.sin(u * Math.PI) * 1.9; c.a = P.perche.cote * -Math.PI * 2 * v; e.joie = 1; }      // il saute de son nuage et retombe sur la tour, en salto
    if (c.genre === 'rare') sc.halo(x, y, F.diametre, c.rare);
    if (P.attend && c === P.hote) { c.a = Math.sin(sc.t * 1.7) * .07; sc.ombrelle(x + Math.sin(c.a) * F.hauteur * .7, y + F.hauteur * .62, 1.15, c.a); }
    if (c.genre === 'ombrelle' && vole) sc.ombrelle(x + Math.sin(c.a) * F.hauteur * .7, y + F.hauteur * .62, 1.15, c.a);
    if (c.genre === 'presse' && vole) for (let i = 3; i > 0; i--) { sc.g.globalAlpha = .26 - i * .06; sc.animal({ rang: c.rang, tenue: c.tenue, x, y: y + i * .55, a: c.a, libre: true }, e); } sc.g.globalAlpha = 1;
    const proche = borne(1 - r * 1.3, 0, 1); e.humeur = monte ? 'joie' : !vole ? 'peur' : c.genre === 'rare' || proche > .3 ? 'joie' : 'calme'; e.bouche = monte ? .8 : !vole ? .9 : .35 + proche * .5; e.bras = monte ? 1.1 + Math.sin(sc.t * 20) * .2 : !vole ? .7 + Math.sin(sc.t * 30) * .5 : .75 + Math.sin(sc.t * (9 + proche * 12) + e.p) * .30; e.vent = Math.sin(sc.t * 9 + e.p) * .16; e.rx = lerp(e.rx, borne((som.x - x) * .6, -1, 1), .2); e.ry = -.85; e.cligne = 0; e.sy = vole ? 1.05 : 1; e.sx = vole ? .97 : 1; if (vole && vif() && !calme.matches) { const u = borne(1 - r / .13, 0, 1); e.sy += SENS.etire * u; e.sx -= SENS.etire * .6 * u; } if (c === P.hote) { e.coucou = P.attend && !P.appel ? .55 + Math.sin(sc.t * 11) * .4 : vers(e.coucou || 0, 0, dt, 9); if (P.lache) { e.humeur = 'joie'; e.bouche = .8; } }      // il nous attend : coucou !
    sc.animal({ rang: c.rang, tenue: tenueDe(c), x, y: c.saut && vole ? e.yv : y, a: c.a, ampleur: c.ampleur, libre: true }, e); if (c.pile) empiler(c, x, y, c.a, som);
  }
  if (P.etats.size > 24) for (const id of P.etats.keys()) if (!m.chutes.some((c) => c.id === id || c.pile?.some((q) => q.id === id))) P.etats.delete(id);
}
export function coupable(m) {
  const V = m.verse, q = m.score >= COUPABLE.des && V?.id && m.L.find((k) => k.id === V.id), c = q && m.corps.find((k) => k.id === q.id); return c ? { c, vid: q.vid, rang: c.rang, sens: V.s, t: 0, x: 0, y: 0, r: 0 } : null;
}
function suivreCoupable(dt) {
  const K = P.coupable, c = K?.c, sc = scene; if (!c || c.mouille) return; const p = sc.recul(c.x + (c.lache?.x || 0), c.y + (c.lache?.y || 0)), z = sc.cam.z, h = sc.h / 2; K.x = (sc.l / 2 + (p.x - sc.cam.x) * sc.s * z) / sc.l; K.y = (h + (sc.yEau - (p.y - sc.cam.y) * sc.s - h) * z) / sc.h; K.r = ANIMAUX[c.rang].diametre * .62 * (c.ampleur || 1) * p.k * sc.s * z / sc.l; entourer(K.x, K.y, K.r);
  if (P.grande) return; K.t += dt; const u = borne(K.t / .16, 0, 1), k = borne((COUPABLE.montre - K.t) * 5, 0, 1); if (k > 0) sc.ecran((g) => cercle(g, K.x * sc.l, K.y * sc.h, K.r * sc.l * (calme.matches ? 1.12 : lerp(1.9, 1.12, u * (2 - u))), k * u));      // sous nos yeux aussi, dès que ça casse : on voit qui, sans un mot
}
function dessinerPlongeon(corps, dt) {
  const sc = scene, n = sc.cam.loin > .3 ? corps.length - 14 : 0; for (let i = n; i-- > 0;) { const c = corps[i]; if (c.mouille || !sc.visible(c.y, 3)) continue; const p = sc.recul(c.x, c.y); sc.petit(c.rang, tenueDe(c), p.x, p.y, c.a + p.a, p.k, c.ampleur); }      // la grande vue : deux cents doudous d'un coup, tous ceux du bas en une image chacun, du haut vers le bas pour qu'on voie toutes les têtes
  for (const c of n > 0 ? corps.slice(n) : corps) { if (c.mouille || !sc.visible(c.y, 3)) continue; const e = sc.etatDe(c.id); e.peur = c.tard > 0 ? 0 : 9; if (!c.lache) { const v = e.vu; c.lache = v && sc.t - v.t < .2 ? { x: v.x - c.x, y: v.y - c.y, a: Math.atan2(Math.sin(v.a - c.a), Math.cos(v.a - c.a)) } : { x: 0, y: 0, a: 0 }; } const d = c.lache, k = Math.exp(-dt * 9); d.x *= k; d.y *= k; d.a *= k; if (c.tard > 0) { sc.vivre(e, c, dt, { cible: { x: c.x, y: c.y - 9 }, danger: .5 }); e.bras = .3; } else { sc.vivre(e, c, dt, { danger: 1 }); e.bras = Math.sin(sc.t * 34 + (+c.id || 0)) * .7 + .5; } const p = sc.recul(c.x + d.x, c.y + d.y); sc.animal({ rang: c.rang, tenue: tenueDe(c), x: p.x, y: p.y, a: c.a + d.a + p.a, e: p.k, ampleur: c.ampleur, libre: true, vite: true }, e); }
}
function finirPlongeon(dt) {
  for (const c of P.restes) { c.vy -= c.g * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.a += c.va * dt; if (c.y < -.2) { c.mouille = true; scene.plouf(c.x, .7 + c.rang * .3); } } dessinerPlongeon(P.restes, dt); P.restes = P.restes.filter((c) => !c.mouille);
}
export function repeter(i) {
  const sc = scene, x = sc.cam.x, y = sc.milieu, avant = sc.parts; sc.debut();
  if (i === 0) for (const k of [1, 2, 3]) sc.halo(x, y + k, ANIMAUX[1].diametre, k);
  if (i === 1) { sc.ombrelle(x, y, 1.15, .2, 1); sc.ombrelle(x, y, 1.15, .2, .5); sc.astre(x, y, .2, '#ffd84a', .2, 1); sc.ruban(y - 3, 1, .5); sc.ruban(y - 1, 1, 1, .4, x); nuage(x, y, 4, 1); sc.g.globalAlpha = .5; nuage(x, y, 3.6, 1); sc.g.globalAlpha = 1; feston(40, 40, 90, 120, 160, 60, 5, 0); ballon(x, y, 2.5); }
  if (i === 2) { sc.parts = ['duvet', 'goutte', 'bulle', 'anneau', 'onde', 'rond', 'papier', 'coeur', 'etoile'].map((k, j) => ({ k, x: x + j * .3 - 1.5, y, vx: 1, vy: 1, g: 0, r: .3, r2: 2, vie: 1, t: .3, a: .4, va: 0, f: 1, coul: '#ffd84a' })); sc.particules(); sc.parts = avant; }
  if (i === 3) { const P0 = P; P = { rouge: .9 }; ciel(null); danger({ th: 1, seuil: .2 }, true, .016); P = P0; sc.eau(); }
  if (i === 0) { const e = { ...etatNeutre(), p: 0 }, r = 0, tenue = tenuePingouin(); for (const [k, a] of [[1, 0], [.3, 0], [.3, .2], [1, .2]]) { sc.g.globalAlpha = k; sc.animal({ rang: r, tenue, x, y, a, libre: true }, e); } sc.g.globalAlpha = 1; }
  if (i === 4) { for (const [a, n] of [[1, 7], [.45, 5], [.2, 2]]) feston(20, 90, 20 + 330 * a, 90 + 120 * a, 20 + 300 * a, 90 + 420 * a, n, n); for (let k = 0; k < 9; k++) { const r = (k - 4) * .06, l = 60 + k * 3, X = sc.X(x), Y = sc.Y(y) + k * 40 - 160, dx = Math.cos(r) * l, dy = Math.sin(r) * l; feston(X - dx, Y + dy, X, Y + l * .8, X + dx, Y - dy, 5, k); feston(X, Y, X + (k % 2 ? 20 : -20), Y - 20, X + 10, Y - 50, 1 + k % 3, k); } sc.astre(x + 1, y, .27, '#ffd84a', .2, .6); }
  if (i === 5) { const R = .8 * sc.s, X = sc.l * .5, Y = sc.h * .5; for (const ratee of [false, true]) sc.bouleDeNeige(X, Y, R, { t: 1, trace: Array.from({ length: 12 }, (_, j) => [X + j, Y - j * 9, 1]), vise: .4, ratee }); sc.g.save(); sc.g.translate(X, Y); sc.bonnet(0, R * .6, 2); sc.g.restore(); }
  if (i === 7) { const B = new Bloc(S.carte), g = sc.g; for (const part of [0, .6, .9]) { B.vu = -1; B.dessiner(g, 2.5 * sc.s, 1, part, .5); } for (const [k, r] of [[1, 0], [.4, 0], [.4, .1], [1, .1]]) for (const t of [1, 5]) { g.save(); g.globalAlpha = k; g.translate(sc.l / 2, sc.h / 2); g.rotate(r); dessinerLibre(g, B.nom, 2 * sc.s, sc.amb, t); g.restore(); } }      // en transparence aussi : chaque façon de dessiner demande sa préparation
  if (i === 6) { const im = fond.im.pleinelune; if (im && fond.g) for (const v of [-1, .5, 2]) arche({ arcs: { arcenciel: im, arcencielveil: im }, eveilArc: v }, fond.g, 0, sc.l, sc.h, sc.s, 0, .01); }
}
export const REPETITIONS = 8;
let brouillon = null;
export function repeterMonde() {
  if (!scene) return; if (scene.g.gl) return void plusTard(() => repeter(7)); if (!brouillon) { brouillon = document.createElement('canvas'); brouillon.width = 480; brouillon.height = 900; }
  plusTard((g) => { const vrai = scene.g; scene.g = brouillon.getContext('2d'); try { repeter(7); } finally { scene.g.setTransform(1, 0, 0, 1, 0, 0); scene.g = vrai; } g.drawImage(brouillon, 0, 0); });
}
const VRAI = [.36, .48];
function danger(m, crit, dt) {
  const sc = scene; P.rouge = lerp(P.rouge || 0, crit ? borne(P.face ? (Math.abs(m.th) - VRAI[0]) / (VRAI[1] - VRAI[0]) : (Math.abs(m.th) / m.seuil - 1.5) / .6, 0, 1) : 0, 1 - Math.exp(-dt * 14)); if (P.rouge < .02) return;
  sc.ecran((g) => { const v = g.createRadialGradient(sc.l / 2, sc.h / 2, sc.h * .30, sc.l / 2, sc.h / 2, sc.h * .68); v.addColorStop(0, 'rgba(255,50,60,0)'); v.addColorStop(1, 'rgba(255,40,60,.45)'); g.globalAlpha = P.rouge * (.78 + .22 * Math.sin(sc.t * 10)); g.fillStyle = v; g.fillRect(0, 0, sc.l, sc.h); });
}
