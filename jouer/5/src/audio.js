import { S } from './donnees.js';
const MARGE = 0.5; let reveil = -1e9;
let ctx, busM, busE, filtre, tampons = {}, enCours = null, voulue = null, demande = 0;
const base = new URL('../assets/sons/', import.meta.url).href;
const EFFETS = ['pop', 'toc', 'photo', 'voix0', 'voix0b', 'voix1', 'voix2', 'voix3', 'voix4', 'peur0', 'peur1', 'peur2', 'peur3', 'peur4', 'pose0', 'pose1', 'pose2', 'pose3', 'pose4', 'ola', 'ola0', 'ola1', 'ola2', 'ola3', 'parfait', 'accord', 'sauve', 'coeur', 'rate', 'chute', 'point', 'touche', 'craque', 'plouf', 'piece', 'achat', 'record', 'fin', 'defi', 'danger', 'refus', 'zip', 'eclat', 'libre', 'rare', 'rarePris', 'siffle', 'neige', 'ouh'];
const CHANTE = /^(ola\d|parfait|accord|sauve|point|defi|record|fin$|piece|achat|libre)/;
let infos = null, accord = 1, force = .55, etage = 0, joie = 0, calme = false, dernierMonde = null;
const maintenant = () => ctx.currentTime - (ctx.outputLatency || ctx.baseLatency || 0);
async function lire(nom) {
  const r = await fetch(base + nom + '.m4a'); const b = await r.arrayBuffer();
  return new Promise((ok, ko) => ctx.decodeAudioData(b, ok, ko));
}
let ailleurs = false; const autreMusique = () => { try { return !!(window.IcebergBords?.musique ? window.IcebergBords.musique() : window.__autreMusique); } catch { return false; } };
export const rendreMusique = () => { ailleurs = false; };
export function reveiller() {
  if (!ctx) {
    ailleurs = autreMusique();
    try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch {}      // iPhone : bouton silencieux respecté, la musique ou le podcast du joueur continue
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    try { ctx = new C({ latencyHint: 'interactive' }); } catch { return; }      // son refusé par le téléphone : on joue sans
    const comp = ctx.createDynamicsCompressor(), fin = ctx.createGain(); comp.threshold.value = -9; comp.knee.value = 6; comp.ratio.value = 14; comp.attack.value = 0.002; comp.release.value = 0.14; fin.gain.value = .86; comp.connect(fin); fin.connect(ctx.destination);
    busM = ctx.createGain(); filtre = ctx.createBiquadFilter(); filtre.type = 'lowpass'; filtre.frequency.value = calme ? 18000 * (1 - SOURDINE) ** 3 + 420 : 18000; busM.connect(filtre).connect(comp);
    busE = ctx.createGain(); busE.connect(comp); volumes();
    (async () => { for (let i = 0; i < EFFETS.length; i += 6) await Promise.all(EFFETS.slice(i, i + 6).map(async (n) => { try { tampons[n] = await lire(n); } catch {} })); })();
    if (voulue) musique(voulue);
    ctx.onstatechange = () => { if (ctx.state !== 'running' && !document.hidden && !tu) setTimeout(() => { if (ctx.state !== 'running' && !document.hidden && !tu) ctx.resume?.()?.catch?.(() => {}); }, 500); };
  }
  if (ctx.state !== 'running' && !tu) { reveil = performance.now(); ctx.resume?.()?.catch?.(() => {}); }
}
export let muet = false; export const taire = (oui) => { muet = oui; volumes(); };      // le bouton « muet » d'un site de jeux
export function volumes() { if (!ctx) return; busM.gain.setTargetAtTime(ailleurs || muet ? 0 : S.reglages.musique ** 1.6 * 1.45, ctx.currentTime, 0.05); busE.gain.setTargetAtTime(muet ? 0 : S.reglages.effets ** 1.6 * .50, ctx.currentTime, 0.02); }
const DEPARTS = [0, 24, 8]; let tour = 0; const refrainSuivant = () => DEPARTS[tour++ % 3] * 240 / 108;
function lireMonde(nom) {
  if (dernierMonde?.nom === nom) return dernierMonde.p;
  const p = (async () => { infos = infos || await fetch(base + 'musiques.json').then((r) => r.json()); return Promise.all([lire('m_' + nom), lire('p_' + nom), lire('f_' + nom).catch(() => null)]); })();
  const moi = dernierMonde = { nom, p }; p.catch(() => { if (dernierMonde === moi) dernierMonde = null; }); return p;
}
const SOURDINE = .20, PAS_FEUTRES = .30;
export function menu(nom) { calme = true; force = PAS_FEUTRES; etouffer(SOURDINE); fete(0, .4); if (enCours) enCours.gp.gain.setTargetAtTime(force, ctx.currentTime, .5); relancer(nom); }
const reveilRythme = () => { if (!calme) return; calme = false; force = .55; if (ctx) etouffer(0); };
export async function musique(nom, refrain) {
  voulue = nom; if (refrain) reveilRythme(); if (!ctx) return; const n = ++demande; if (enCours?.nom === nom) return enCours.bande === undefined && !refrain ? undefined : relancer(nom, refrain);     // une demande plus ancienne, encore en route, ne compte plus ; une bande arrêtée repart
  let t, p, f;
  try { [t, p, f] = await lireMonde(nom); } catch { return; }
  if (n !== demande) return;
  brancher(nom, t, p, f, calme ? 0 : refrainSuivant(), !calme);     // en partie, on entre directement sur le chant ; à l'accueil, l'air s'installe en douceur
}
function brancher(nom, t, p, f, debut, net) {      // `net` : le premier temps frappe d'un coup, l'ancienne musique s'efface aussitôt ; sinon les deux se fondent
  const vieux = enCours, now = ctx.currentTime + .05; if (vieux) { vieux.g.gain.cancelScheduledValues(now); vieux.g.gain.setTargetAtTime(0, now, net ? .035 : .30); for (const s of vieux.S) s.stop(now + (net ? .4 : 1.8)); }
  const g = ctx.createGain(), gp = ctx.createGain(), gf = ctx.createGain(), taux = 2 ** (etage / 12); g.gain.value = 0; g.gain.setTargetAtTime(1, now, net ? .004 : .12); g.connect(busM); gp.gain.value = force; gp.connect(g); gf.gain.value = joie * FETE; gf.connect(g);
  const S_ = [[t, g], [p, gp], [f, gf]].filter(([b]) => b).map(([b, sortie]) => { const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = MARGE * .5; s.loopEnd = s.loopStart + infos[nom].duree; s.playbackRate.value = taux; s.connect(sortie); s.start(now, MARGE + debut); return s; });
  accord = 2 ** ((infos[nom].ton + etage) / 12); enCours = { nom, t, p, f, S: S_, g, gp, gf, t0: now, pos: debut, taux };
}
const position = (t) => enCours.pos + (t - enCours.t0) * enCours.taux;     // secondes de musique écoulées
export function cran(n) {
  if (n === etage && enCours) return; etage = n; if (!ctx || !enCours) return; const t = ctx.currentTime, p = position(t), taux = 2 ** (n / 12); if (t < enCours.t0) { enCours.S.forEach((s) => { s.playbackRate.value = taux; }); enCours.taux = taux; }
  else { enCours.S.forEach((s) => s.playbackRate.setValueAtTime(taux, t)); Object.assign(enCours, { t0: t, pos: p, taux }); } accord = 2 ** ((infos[enCours.nom].ton + n) / 12);
}
export function mesure() { if (!enCours || ctx.state !== 'running' || infos[enCours.nom].bpm !== 108) return null; const t = maintenant(); return t < enCours.t0 ? null : (position(t) * 108 / 240) % 1; }
export function arreterBande() { if (!enCours) return; const t = ctx.currentTime; for (const s of enCours.S) { s.playbackRate.cancelScheduledValues(t); s.playbackRate.setValueAtTime(enCours.taux, t); s.playbackRate.linearRampToValueAtTime(.32, t + .85); } enCours.g.gain.cancelScheduledValues(t); enCours.g.gain.setTargetAtTime(0, t + .25, .22); enCours.bande = Math.max(0, position(t)); }      // tombé dans les 50 ms qui précèdent la première note : la position est encore négative
export function relancer(nom, refrain) { voulue = nom; if (refrain) reveilRythme(); if (!ctx) return; if (enCours?.nom !== nom) return void musique(nom, refrain); demande++; if (refrain && infos[nom].bpm === 108) return brancher(nom, enCours.t, enCours.p, enCours.f, refrainSuivant(), true); if (enCours.bande === undefined) return; const m = 240 / 108, d = infos[nom].duree; brancher(nom, enCours.t, enCours.p, enCours.f, (Math.floor(enCours.bande / m) * m) % d || .0001); }
export function intensite(k) { reveilRythme(); force = .55 + .45 * Math.max(0, Math.min(1, k)); if (enCours) enCours.gp.gain.setTargetAtTime(force, ctx.currentTime, .9); }
const FETE = 1.35;
export function fete(k, douceur = .35) { if (k === joie) return; joie = k; if (enCours) enCours.gf.gain.setTargetAtTime(k * FETE, ctx.currentTime, douceur); }
export function etouffer(k) { if (ctx) filtre.frequency.setTargetAtTime(18000 * (1 - k) ** 3 + 420, ctx.currentTime, 0.12); }
const dernier = {};
export function jouer(nom, { v = 1, r = 1, pan = 0, delai = 0, min = 0.03, debut = 0 } = {}) {
  if (!ctx || !tampons[nom] || S.reglages.effets <= 0) return; if (ctx.state !== 'running' && performance.now() - reveil > 400) return;      // son coupé par un appel : rien ne s'empile pour après
  const t = ctx.currentTime + delai; if (t - (dernier[nom] ?? -9) < min) return; dernier[nom] = t;
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = tampons[nom]; s.playbackRate.value = r * (CHANTE.test(nom) ? accord : 1); g.gain.value = v;
  let f = g; if (ctx.createStereoPanner && pan) { f = ctx.createStereoPanner(); f.pan.value = Math.max(-0.8, Math.min(0.8, pan)); g.connect(f); }
  s.connect(g); f.connect(busE); s.start(t, debut); return s;
}
export const couper = (s) => { try { s?.stop?.(); } catch {} };
const GAMME = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
export function note(serie, o = {}) { const k = Math.min(GAMME.length - 1, serie - 1); jouer('parfait', { v: .85, r: 2 ** (GAMME[k] / 12), min: 0, ...o }); if (serie >= 4) jouer('accord', { v: Math.min(.7, .22 + serie * .05), r: 2 ** (GAMME[k % 5] / 12), min: 0, delai: .05 }); }
const PENTA = [0, 2, 4, 7, 9];
export function noteOla(j) { let d = 15 - j, v = .20 + .38 * Math.max(0, 1 - j / 12); if (d < 0) { d = ((d % 10) + 10) % 10; v = .10; } const o = Math.min(3, d / 5 | 0); jouer('ola' + o, { v, r: 2 ** (PENTA[d - o * 5] / 12), min: .016, pan: (j % 2 ? .25 : -.25) }); }
export function monter(k, { pile = 0, serie = 0, pan = 0 } = {}) { k = Math.max(0, Math.floor(k) || 0); const d = k < 6 ? 5 + k : 8 + (k - 6) % 3, r = 2 ** ((PENTA[d % 5] + 12 * (d / 5 | 0) - 12) / 12); if (!pile) return void jouer('ola2', { v: .36 - Math.min(9, k) * .012, r, min: 0, pan }); jouer('parfait', { v: .85, r, min: 0, pan }); if (serie >= 4) jouer('accord', { v: Math.min(.7, .22 + serie * .05), r: 2 ** (PENTA[d % 5] / 12), min: 0, delai: .05 }); }
const alea = (a, b) => a + Math.random() * (b - a);
export const voix = (rang, o = {}) => jouer(rang === 0 && Math.random() < 0.4 ? 'voix0b' : 'voix' + rang, { v: 0.6, r: alea(0.93, 1.1), min: 0.12, ...o });
let tu = false;      // coupé exprès (vidéo, app en arrière-plan) : ce n'est pas un appel, on ne rend pas le son tout seul
export function suspendre(oui) { tu = oui; if (!oui && ailleurs) setTimeout(() => { if (ailleurs && !autreMusique()) { ailleurs = false; volumes(); } }, 300); if (ctx) (oui ? ctx.suspend() : ctx.resume())?.catch?.(() => {}); }
export const etat = () => ({ ctx: ctx?.state, musique: enCours?.nom, effets: Object.keys(tampons).length });
let vib = { t: -99, f: 0 };      // deux secousses au même instant n'en font qu'une, la plus forte
export function vibrer(force = 1) {
  const t = performance.now(), f = Math.min(2, force); if (!S.reglages.vibrations || (t - vib.t < 40 && f <= vib.f)) return; vib = { t, f };
  const H = window.Capacitor?.isNativePlatform?.() && window.Capacitor.Plugins.Haptics;
  try { if (H) H.impact({ style: ['LIGHT', 'MEDIUM', 'HEAVY'][Math.min(2, force)] }); else if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.([8, 18, 40][Math.min(2, force)]); } catch {}
}
export function pile() {
  const t = performance.now(); if (!S.reglages.vibrations || (t - vib.t < 40 && vib.f > 1)) return; vib = { t: t + 100, f: 1 };
  const H = window.Capacitor?.isNativePlatform?.() && window.Capacitor.Plugins.Haptics;
  try { if (H && window.Capacitor.getPlatform?.() === 'android') { H.impact({ style: 'LIGHT' }); setTimeout(() => H.impact({ style: 'LIGHT' }), 95); } else if (H) H.notification({ type: 'SUCCESS' }); else if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.([12, 50, 24]); } catch {}
}
export function ecouter() { if (!ctx?.createMediaStreamDestination || ctx.state !== 'running') return null; const d = ctx.createMediaStreamDestination(), c = ctx.createDynamicsCompressor(), g = ctx.createGain(); c.threshold.value = -9; c.knee.value = 6; c.ratio.value = 14; c.attack.value = .002; c.release.value = .14; g.gain.value = .86; filtre.connect(c); busE.connect(c); c.connect(g).connect(d); return { flux: d.stream, fin: () => { filtre.disconnect(c); busE.disconnect(c); g.disconnect(); } }; }
