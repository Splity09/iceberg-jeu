export const RANGS = [0, 1, 2, 3, 4];   // une place par taille ; la famille choisie décide du doudou

export const CARTES = [
  { id: 'couchant', gratuit: true },
  { id: 'noel', gratuit: true },
  { id: 'aurore', pieces: 400 },
  { id: 'bleu', pieces: 1200 },
  { id: 'automne', pieces: 6000 },
  { id: 'lagon', produit: 'carte_lagon', prix: '1,99 €', pieces: 9000 },
  { id: 'sakura', produit: 'carte_sakura', prix: '2,99 €', pieces: 13000 },
  { id: 'bonbons', produit: 'carte_bonbons', prix: '2,99 €', pieces: 13000 },
  { id: 'ville', pieces: 13000 },
  { id: 'desert', pieces: 13000 },
  { id: 'volcan', produit: 'carte_volcan', prix: '2,99 €', pieces: 13000 },
  { id: 'lune', produit: 'carte_lune', prix: '2,99 €', pieces: 13000 },
];
export const TENUES = [
  { id: 'copains', gratuit: true },
  { id: 'banquise', gratuit: true },
  { id: 'ferme', pieces: 500 },
  { id: 'foret', pieces: 3000 },
  { id: 'stars', produit: 'famille_stars', prix: '2,99 €', pieces: 13000 },
  { id: 'jungle', produit: 'famille_jungle', prix: '1,99 €', pieces: 9000 },
  { id: 'dinos', produit: 'famille_dinos', prix: '2,99 €', pieces: 13000 },
  { id: 'savane', pieces: 13000 },
  { id: 'gourmands', pieces: 17500 },
  { id: 'magie', produit: 'famille_magie', prix: '3,99 €', pieces: 17500 },
];
export const SKINS = [
  { id: 'nature', gratuit: true },
  { id: 'bonbon', pieces: 1500 },
  { id: 'arcenciel', produit: 'laine_arcenciel', prix: '1,99 €', pieces: 9000 },
  { id: 'nuit', produit: 'laine_nuit', prix: '1,99 €', pieces: 9000 },
  { id: 'or', produit: 'laine_or', prix: '2,99 €', pieces: 13000 },
];
export const KITS = [
  { id: 'hiver', pieces: 250, t: 'bonnet', y: 'ski', c: 'echarpe_laine' },
  { id: 'noelkit', pieces: 300, t: 'bonnetnoel', y: 'sapins', c: 'grelot' },
  { id: 'fete', pieces: 800, t: 'cotillon', y: 'etoiles', c: 'papillon' },
  { id: 'pirate', pieces: 2000, t: 'tricorne', y: 'cachoeil', c: 'foulard' },
  { id: 'cowboy', pieces: 1200, t: 'stetson', y: 'moustache', c: 'bandana' },
  { id: 'detective', pieces: 2800, t: 'limier', y: 'loupe', c: 'tartan' },
  { id: 'gourmand', pieces: 3500, t: 'toque', y: 'donuts', c: 'serviette' },
  { id: 'musique', produit: 'kit_musique', prix: '0,99 €', pieces: 5000, t: 'casque', y: 'solaires', c: 'micro' },
  { id: 'fleurs', produit: 'kit_fleurs', prix: '0,99 €', pieces: 5000, t: 'fleurs', y: 'coeurs', c: 'collier' },
  { id: 'plage', pieces: 5000, t: 'paille', y: 'flamants', c: 'bouee' },
  { id: 'magicien', pieces: 9000, t: 'hautdeforme', y: 'lorgnon', c: 'noeud' },
  { id: 'espace', produit: 'kit_espace', prix: '1,99 €', pieces: 9000, t: 'antennes', y: 'visiere', c: 'comete' },
  { id: 'royal', produit: 'kit_royal', prix: '1,99 €', pieces: 9000, t: 'couronne', y: 'monocle', c: 'medaille' },
];
export const COFFRE = { id: 'tout', produit: 'coffre_complet', prix: '12,99 €' };
export const BOURSES = [
  { id: 'p1', produit: 'pieces_5000', n: 5000, prix: '0,99 €' },
  { id: 'p2', produit: 'pieces_17500', n: 17500, prix: '2,99 €' },
  { id: 'p3', produit: 'pieces_32000', n: 32000, prix: '4,99 €' },
  { id: 'p4', produit: 'pieces_75000', n: 75000, prix: '9,99 €' },
];
export const PRODUITS = [...CARTES, ...TENUES, ...SKINS, ...KITS, COFFRE].filter((x) => x.produit).map((x) => x.produit);

import { LEGENDES } from './legendes.js';
import { VEDETTES, enOr, enTour, ranger } from './vedettes.js';
const CLE = 'iceberg.v4', BAREME = 3, EQUILIBRE = 5;      // à augmenter quand la difficulté change vraiment : les records d'avant ne se compareraient plus
const vide = () => ({ best: 0, forme: 0, parties: 0, avant: 0, temps: 0, longue: 0, total: 0, geants: 0, parfaits: 0, serie: 0, sauves: 0, rates: 0, penche: 0, unpoint: 0 });
export const GESTES = ['glisse', 'pichenette'];
const neuf = () => ({
  v: 4, rev: 0, equilibre: EQUILIBRE, pieces: 0, livrees: [], reprises: [], achats: [], rendus: [], debloques: [], payes: [], carte: 'couchant', familles: ['copains', 'banquise'], invites: [], look: {},
  geste: 'glisse', moi: vide(), moiP: vide(), profils: [], prochainProfil: 1, succes: [], palier: 0, bareme: BAREME, dus: [], missions: [], missionN: 0, finesse: 0, parfaitVu: 0, reste: null, restes: 0,
  defi: { jour: '', best: 0, serie: 0, dernier: '' }, envie: '', tuto: 0, tutoP: 0, habitue: 0, vusInvites: [], legendes: {}, album: {}, albumNeuf: [], jour: null, top: { jour: '', k: 0, kP: 0, glisse: 0, pichenette: 0 }, albumPrix: 0, videos: { jour: '', pret: 0, double: 0, paquet: 0, vues: {} }, pret: null, essais: { jour: '', faits: [] },
  reglages: { musique: 0.7, effets: 0.9, vibrations: true, langue: '' },
});
export let S = neuf();
const sain = (d, v) => { if (d === null) return v ?? null; if (Array.isArray(d)) return Array.isArray(v) ? v : d; if (typeof d === 'object') { if (!v || typeof v !== 'object' || Array.isArray(v)) return d; const o = { ...v }; for (const k in d) o[k] = sain(d[k], v[k]); return o; } if (typeof d === 'number') return Number.isFinite(v) ? v : d; return typeof v === typeof d ? v : d; };
let prefs = null;
export async function charger() {
  prefs = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins.Preferences : null;
  await lirePhoto();
  const copies = []; try { if (prefs) copies.push((await prefs.get({ key: CLE })).value); } catch {} try { copies.push(localStorage.getItem(CLE)); } catch {}
  const lues = copies.map((t) => { try { const o = JSON.parse(t); return o && typeof o === 'object' && !Array.isArray(o) ? o : null; } catch { return null; } }).filter(Boolean).sort((a, b) => (b.rev || 0) - (a.rev || 0));
  if (lues[0]) { S = sain(neuf(), lues[0]); for (const x of lues.slice(1)) if (Array.isArray(x.achats)) for (const a of x.achats) if (typeof a === 'string' && !S.achats.includes(a) && !S.rendus.includes(a)) S.achats.push(a); }
  if (lues[0] && !(lues[0].equilibre >= EQUILIBRE)) nouvelleEre();
  if (lues[0] && lues[0].habitue === undefined) S.habitue = 1;      // il jouait déjà avant que l'accueil ne s'ouvre petit à petit : rien ne disparaît
  S.achats = S.achats.filter((x) => typeof x === 'string'); S.essais.faits = S.essais.faits.filter((x) => typeof x === 'string'); for (const k of ['livrees', 'reprises']) S[k] = S[k].filter((x) => typeof x === 'string'); S.profils = S.profils.filter((p) => p && p.id && typeof p.nom === 'string'); for (const p of S.profils) { p.stats = sain(vide(), p.stats); p.statsP = sain(vide(), p.statsP); } if (!GESTES.includes(S.geste)) S.geste = 'glisse'; S.missions = S.missions.filter((m) => m && GABARITS.some((g) => g.t === m.t) && m.n > 0);
  const ent = (v, max = 1e9, min = 0) => Math.max(min, Math.min(max, Math.floor(v) || 0)), droit = (o) => { for (const k in o) if (typeof o[k] === 'number') o[k] = Math.max(0, o[k]); return o; };
  S.pieces = ent(S.pieces); S.finesse = ent(S.finesse, 4); for (const k of ['musique', 'effets']) S.reglages[k] = Math.max(0, Math.min(1, S.reglages[k])); S.palier = ent(S.palier, PALIERS.length); if (lues[0] && !(lues[0].bareme >= BAREME)) { S.payes = ['cowboy', 'detective'].filter((i) => S.debloques.includes(i)); const L = PALIERS.filter((p) => p.a <= cumul('total')); S.palier = L.length; S.dus = L.filter((p) => p.don && !possede(objet(p.don))).map((p) => p.don); S.bareme = BAREME; } S.dus = S.dus.filter((d) => objet(d).id);      // la liste des cadeaux a changé : ceux que ce joueur aurait déjà eus arrivent à la fin de sa prochaine partie, aucune pièce n'est payée deux fois
  S.albumPrix = ent(S.albumPrix, PRIX_ALBUM.length); S.missionN = ent(S.missionN); S.tuto = ent(S.tuto); S.tutoP = ent(S.tutoP); S.prochainProfil = ent(S.prochainProfil, 1e9, 1 + Math.max(0, ...S.profils.map((p) => +String(p.id).slice(1) || 0))); droit(S.moi); droit(S.moiP); for (const x of [S.moi, S.moiP, ...S.profils.flatMap((p) => [p.stats, p.statsP]), S.defi]) x.best = ent(x.best, 9999); for (const m of S.missions) { m.fait = Math.max(0, +m.fait || 0); m.p = ent(m.p, 500); }
  for (const x of [S, ...S.profils]) { const r = x.reste; if (r && !(r.n >= 10 && [0, 1, 2, 3].includes(r.rang) && (typeof r.tenue === 'object' ? r.tenue : TENUES.some((t) => t.id === r.tenue)))) x.reste = null; else if (r) r.n = Math.min(9999, ent(r.n)); }
  for (const p of S.profils) { droit(p.stats); droit(p.statsP); if (!/^[0-4]/.test(p.avatar) || !TENUES.some((t) => t.id === String(p.avatar).slice(1))) p.avatar = '0copains'; }
  for (const k in S.album) if (!(S.album[k] = ent(S.album[k]))) delete S.album[k]; for (const k in S.legendes) { const l = S.legendes[k]; if (!l || typeof l !== 'object') delete S.legendes[k]; else { l.etoiles = ent(l.etoiles, 3); l.best = ent(l.best); l.bestP = ent(l.bestP); } }
  S.enCours = S.enCours && typeof S.enCours === 'object' ? droit(sain({ geste: 'glisse', mode: 'solo', joueur: null, score: 0, duree: 0, geants: 0, parfaits: 0, serie: 0, sauves: 0, rates: 0, penche: 0, carte: 'couchant', jour: jourISO(), rares: 0, pieces: 0 }, S.enCours)) : null;
  for (const k in S.videos.vues) { const x = article(k), n = ent(S.videos.vues[k]); if (!x || !n || possede(x)) delete S.videos.vues[k]; else S.videos.vues[k] = Math.min(n, videosPour(x) - 1); } for (const q in VIDEOS_JOUR) S.videos[q] = ent(S.videos[q], VIDEOS_JOUR[q]);
  if (S.pret) { const p = S.pret; if (typeof p !== 'object' || !p.avant?.look || !Array.isArray(p.avant.familles)) S.pret = null; else if (!((p.reste = ent(p.reste, PRET)) > 0)) rendre(); }      // l'app fermée sur l'écran de fin : le prêt se termine ici
  const l = S.look; if (l.s && !porte(SKINS.find((x) => x.id === l.s) || {})) delete l.s; for (const q of ['t', 'y', 'c']) if (l[q] && !porte(KITS.find((x) => x[q] === l[q]) || {})) delete l[q];
  S.familles = S.familles.filter((f) => porte(TENUES.find((x) => x.id === f) || {})); if (!S.familles.length) S.familles = ['copains']; S.invites = S.invites.filter(legendeLibre);
  while (S.missions.length < 3) S.missions.push(nouvelleMission());
  if (!porte(CARTES.find((c) => c.id === S.carte) || {})) S.carte = 'couchant';
}
function nouvelleEre() {
  const v24 = S.equilibre === 3, v27 = S.equilibre === 4, P = (Array.isArray(S.profils) ? S.profils : []).filter((p) => p && typeof p === 'object'), zero = (x) => { x.best = x.forme = x.unpoint = 0; if (v24) x.serie = 0; if (!v27) x.avant = x.parties | 0; };
  for (const p of P) { p.reste = null; p.stats = sain(vide(), p.stats); if (v24) p.statsP = part24(p.stats); zero(p.stats); } if (v24) S.moiP = part24(S.moi); zero(S.moi);
  if (S.enCours && v24 && ['solo', 'potes'].includes(S.enCours.mode)) S.enCours.geste = 'pichenette'; else if (!(v27 && S.enCours?.geste === 'pichenette')) { S.pieces += Math.max(0, S.enCours?.pieces | 0); S.enCours = null; }
  if (!v27) { S.tutoP = v24 ? S.tuto : 0; S.tuto = 0; } S.defi.best = 0; S.top.glisse = 0; S.reste = null; if (S.amis) S.amis.coups = S.amis.gardes = null; for (const l of Object.values(S.legendes)) if (l && typeof l === 'object') { l.bestP = v24 ? l.best : v27 ? l.bestP : 0; l.best = 0; }
  if (v24) for (const m of S.missions) { const g = GABARITS.find((q) => q.t === m?.t), n = g?.n[g.p.indexOf(m.p)]; if (n && n !== m.n && MESURE[m.t]) { m.fait = Math.min(n, (+m.fait || 0) * n / m.n); m.n = n; } } S.equilibre = EQUILIBRE;
}
function part24(x) {
  const n = Math.max(0, x.parties - x.avant), p = vide(), k = n / Math.max(1, x.parties); if (!n) return p; for (const c of ['best', 'forme', 'unpoint', 'serie', 'longue', 'penche']) p[c] = x[c]; p.parties = n; x.parties -= n; if (!x.parties) x.longue = x.penche = 0;
  for (const c of ['total', 'temps', 'geants', 'parfaits', 'sauves', 'rates']) { p[c] = k === 1 ? x[c] : Math.min(x[c], Math.max(c === 'total' ? p.best : 0, Math.round(x[c] * k))); x[c] -= p[c]; } return p;
}
let ecrit = null, aEcrire = null, revEcrite = 0;      // le dernier numéro de sauvegarde vraiment écrit
export function sauver() {
  S.rev = (S.rev || 0) + 1; const t = JSON.stringify(S), rev = S.rev; try { localStorage.setItem(CLE, t); if (!prefs) revEcrite = rev; } catch {}
  if (!prefs) return; aEcrire = [t, rev]; if (ecrit) return;
  ecrit = (async () => { while (aEcrire) { const [x, r] = aEcrire; aEcrire = null; try { await prefs.set({ key: CLE, value: x }); revEcrite = r; } catch {} } ecrit = null; })();
}
export const ecriture = async () => { if (revEcrite < S.rev && !ecrit) sauver(); const r = S.rev; while (ecrit) await ecrit; return revEcrite >= r; };
export function livrer(x, transaction) { const t = String(transaction || ''); if (!t || S.livrees.includes(t)) return false; S.livrees = [...S.livrees, t].slice(-400); S.pieces += x.n; sauver(); return true; }
export function reprendre(x, transaction) { const t = String(transaction || ''); if (!t || !S.livrees.includes(t) || S.reprises.includes(t)) return; S.reprises = [...S.reprises, t].slice(-400); S.pieces = Math.max(0, S.pieces - x.n); sauver(); }
export function doublon(produit) { const x = [...CARTES, ...TENUES, ...SKINS, ...KITS].find((q) => q.produit === produit); if (!x || !S.debloques.includes(x.id)) return 0; S.debloques = S.debloques.filter((i) => i !== x.id); S.pieces += x.pieces; return x.pieces; }
const PHOTO = 'iceberg.photo'; let maPhoto = null;
export const photoRecord = () => (maPhoto && maPhoto.n === S.moi.best ? maPhoto : null);
export function garderPhoto(n, c) { try { maPhoto = { n, im: c.toDataURL('image/jpeg', .8) }; } catch { return; } const t = JSON.stringify(maPhoto); try { localStorage.setItem(PHOTO, t); } catch {} prefs?.set({ key: PHOTO, value: t }).catch(() => {}); }
const RIVAL = 'iceberg.rival'; let photoRival = null;
export function champion() { const p = [...S.profils].sort((a, b) => b.stats.best - a.stats.best)[0], q = photoRival; return p && p.stats.best > S.moi.best ? { nom: p.nom, avatar: p.avatar, n: p.stats.best, ...(q?.id === p.id && q.n === p.stats.best ? { im: q.im, graine: q.graine } : {}) } : null; }
export function garderRival(p, n, c, graine) { if (!c || n < p.stats.best || S.profils.some((q) => q.stats.best > n)) return; try { photoRival = { id: p.id, n, graine, im: c.toDataURL('image/jpeg', .8) }; } catch { return; } const t = JSON.stringify(photoRival); try { localStorage.setItem(RIVAL, t); } catch {} prefs?.set({ key: RIVAL, value: t }).catch(() => {}); }
async function lirePhoto() { try { const o = JSON.parse(localStorage.getItem(RIVAL) || (await prefs?.get({ key: RIVAL }))?.value); if (o && o.id && o.n > 0 && o.graine >= 0 && /^data:image\/jpeg;base64,[\w+/=]+$/.test(o.im)) photoRival = o; } catch {} let t = null; try { t = localStorage.getItem(PHOTO) || (await prefs?.get({ key: PHOTO }))?.value; const o = JSON.parse(t); if (o && o.n > 0 && /^data:image\/jpeg;base64,[\w+/=]+$/.test(o.im)) maPhoto = o; } catch {} }
export const possede = (x) => !!x.id && (!!x.gratuit || S.achats.includes(COFFRE.produit) || S.debloques.includes(x.id) || (!!x.produit && S.achats.includes(x.produit)));

export const VIDEOS_JOUR = { pret: 3, double: 4, paquet: 3 }, PRET = 2, DOUBLE_MIN = 100;
const article = (id) => [...CARTES, ...TENUES, ...SKINS, ...KITS].find((x) => x.id === id);
export const videosPour = (x) => (!x.produit || !x.pieces ? 0 : x.pieces <= 5000 ? 3 : x.pieces <= 9000 ? 5 : x.pieces <= 13000 ? 7 : 9);
export const videosVues = (x) => S.videos.vues[x.id] || 0;
export const videosRestantes = (q) => (cumul('parties') < 3 || S.achats.includes(COFFRE.produit) ? 0 : S.videos.jour === jourISO() ? Math.max(0, VIDEOS_JOUR[q] - S.videos[q]) : VIDEOS_JOUR[q]);
export const videoUtile = () => videosRestantes('double') + videosRestantes('paquet') > 0 || (videosRestantes('pret') > 0 && aPreter().length > 0);      // sinon, inutile d'en charger une
const compter = (q) => { const v = S.videos, j = jourISO(); if (v.jour !== j) { v.jour = j; for (const k in VIDEOS_JOUR) v[k] = 0; } v[q]++; };
export const porte = (x) => possede(x) || (!!x.id && S.pret?.id === x.id);      // à soi, ou prêté
const aPreter = () => [...CARTES, ...TENUES, ...SKINS, ...KITS].filter((x) => videosPour(x) && !possede(x));
export function videoVue(x) { compter('pret'); return rapprocher(x); }
function rapprocher(x) {      // vrai : l'article est gagné. Faux : il est prêté, et déjà porté.
  const v = S.videos; v.vues[x.id] = (v.vues[x.id] || 0) + 1;
  if (v.vues[x.id] >= videosPour(x)) { delete v.vues[x.id]; S.debloques.push(x.id); if (S.pret?.id === x.id) S.pret = null; sauver(); return true; }
  preter(x); return false;
}
function preter(x) {
  rendre(); const avant = { carte: S.carte, familles: [...S.familles], look: { ...S.look } };
  if (CARTES.includes(x)) S.carte = x.id; else if (TENUES.includes(x)) S.familles = [x.id, ...S.familles.filter((f) => f !== x.id)]; else if (SKINS.includes(x)) S.look.s = x.id; else for (const q of ['t', 'y', 'c']) S.look[q] = x[q];
  S.pret = { id: x.id, reste: PRET, avant }; sauver();
}
export const essaiOffert = (x) => !!x.pieces && !possede(x) && !S.pret && cumul('parties') > 0 && S.essais.jour !== jourISO() && !S.essais.faits.includes(x.id);
export function essayer(x) { S.essais = { jour: jourISO(), faits: [...S.essais.faits, x.id] }; preter(x); }
export const doublable = (n) => n >= DOUBLE_MIN && cumul('parties') > 3 && videosRestantes('double') > 0;
export function doubler(n) { compter('double'); S.pieces += n; sauver(); }
const PAQUET = [{ q: 'pieces', n: 200, p: 40 }, { q: 'pieces', n: 300, p: 26 }, { q: 'pieces', n: 500, p: 12 }, { q: 'doudou', p: 14 }, { q: 'pret', p: 8 }];
const rares = () => { const N = VEDETTES.filter((x) => !S.album[x.id] && x.id !== S.jour?.id), P = N.filter((x) => x.rare < 3); return P.length ? P : N; };      // toujours une nouvelle tête ; jamais celle qui attend sur l'accueil ; les légendaires en dernier
export function lots() {
  const L = PAQUET.map((l) => ({ ...l })), sans = (q) => { const l = L.find((x) => x.q === q); L[1].p += l.p; l.p = 0; }; if (!rares().length) sans('doudou'); if (S.pret || !aPreter().length) sans('pret'); return L.filter((l) => l.p);
}
const auHasard = (L) => L[Math.floor(Math.random() * L.length)];
export function ouvrirPaquet() {      // tiré, crédité et enregistré d'un coup : l'app peut se fermer pendant l'ouverture, le lot est déjà à lui
  const L = lots(); let r = Math.random() * 100, l = L[0]; for (const x of L) { if (r < x.p) { l = x; break; } r -= x.p; } compter('paquet');
  if (l.q === 'pieces') { S.pieces += l.n; sauver(); return l; } if (l.q === 'doudou') { const v = auHasard(rares()); ranger(v.id); return { q: 'doudou', v }; }
  const A = aPreter(), x = A.find((a) => a.id === S.envie) || A.sort((a, b) => videosVues(b) / videosPour(b) - videosVues(a) / videosPour(a)).find(videosVues) || auHasard(A); return { q: 'pret', x, gagne: rapprocher(x) };      // celui qu'il a montré du doigt, sinon celui qu'il a déjà commencé à gagner
}
export function rendre() {
  const p = S.pret, x = p && article(p.id); S.pret = null; if (!x || possede(x)) return ''; const l = S.look, a = p.avant, libre = (L, f) => possede(L.find(f) || {}); let quoi = '';
  if (CARTES.includes(x)) { if (S.carte === x.id) { S.carte = libre(CARTES, (c) => c.id === a.carte) ? a.carte : 'couchant'; quoi = 'carte'; } }
  else if (TENUES.includes(x)) { if (S.familles.includes(x.id)) { S.familles = S.familles.filter((f) => f !== x.id); if (!S.familles.length) S.familles = ['copains']; quoi = 'troupe'; } }
  else if (SKINS.includes(x)) { if (l.s === x.id) { if (a.look.s && libre(SKINS, (k) => k.id === a.look.s)) l.s = a.look.s; else delete l.s; quoi = 'troupe'; } }
  else for (const q of ['t', 'y', 'c']) if (l[q] === x[q]) { if (a.look[q] && libre(KITS, (k) => k[q] === a.look[q])) l[q] = a.look[q]; else delete l[q]; quoi = 'troupe'; }
  sauver(); return quoi;
}

const melange = (L) => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
export const tirerTroupe = () => RANGS.map((r) => [...(r === 3 ? melange(S.invites).slice(0, 2) : []), ...melange(S.familles).sort((a, b) => (b === S.pret?.id) - (a === S.pret?.id))].slice(0, 3).map((f) => ({ f, ...S.look })).concat(enTour(r)));
export const tenueDe = () => ({ f: S.familles[0], ...S.look });

export const legendeDe = (carte, geste = 'glisse') => { const l = { etoiles: 0, best: 0, bestP: 0, ...S.legendes[carte] }; return geste === 'pichenette' ? { ...l, best: l.bestP } : l; };      // les étoiles sont communes ; `best`, la meilleure hauteur de ce gameplay dans ce monde
export const legendeLibre = (nom) => Object.keys(LEGENDES).some((c) => LEGENDES[c][0] === nom && legendeDe(c).etoiles > 0);
export function gagnerEtoile(carte) { const l = legendeDe(carte); S.legendes[carte] = { ...l, etoiles: Math.min(3, l.etoiles + 1) }; if (l.etoiles === 0 && !S.invites.includes(LEGENDES[carte][0])) S.invites.push(LEGENDES[carte][0]); sauver(); return S.legendes[carte].etoiles; }
export const toutesEtoiles = () => Object.keys(LEGENDES).reduce((n, c) => n + legendeDe(c).etoiles, 0);

export const profil = (id) => (id ? S.profils.find((p) => p.id === id) : null);
export const statsDe = (id, geste = 'glisse') => { const p = profil(id); return geste === 'pichenette' ? p?.statsP || S.moiP : p?.stats || S.moi; };
export const cumul = (k) => S.moi[k] + S.moiP[k];
export const pas = () => (S.habitue ? 3 : Math.min(3, cumul('parties')));
const ensemble = () => Object.fromEntries(Object.keys(S.moi).map((k) => [k, k === 'best' ? Math.max(S.moi.best, S.moiP.best) : cumul(k)]));
export function ajouterProfil(nom, avatar) {
  const p = { id: 'p' + S.prochainProfil++, nom: nom.trim().slice(0, 12), avatar, stats: vide(), statsP: vide() };
  S.profils.push(p); sauver(); return p;
}
export function supprimerProfil(id) { S.profils = S.profils.filter((p) => p.id !== id); sauver(); }

export const MESURE = { pieces: 1.5, parfaits: [30, 90, 200, 400], serie: [6, 8, 12, 20], suites: [6, 10, 15, 30] };
const SUITES = [3, 5, 10, 20], suite = (i) => S.moi.serie >= SUITES[i] || S.moiP.serie >= MESURE.suites[i];
export const gainDe = (n, primes, geste) => Math.round((Math.ceil(n / 3) + primes) * (geste === 'pichenette' ? MESURE.pieces : 1));
export const butMission = (m, geste) => (geste === 'pichenette' && MESURE[m.t]?.[GABARITS.find((g) => g.t === m.t).n.indexOf(m.n)]) || m.n;
const GABARITS = [
  { t: 'poses', n: [60, 150, 300, 600], p: [20, 35, 60, 90] }, { t: 'score', n: [15, 30, 45, 65], p: [20, 40, 70, 110], max: true },
  { t: 'parfaits', n: [15, 45, 100, 200], p: [20, 35, 60, 90] }, { t: 'serie', n: [4, 6, 8, 11], p: [20, 35, 60, 100], max: true },
  { t: 'geants', n: [2, 6, 12, 20], p: [20, 35, 60, 90] }, { t: 'sauvetages', n: [1, 3, 6, 10], p: [20, 40, 65, 90] },
  { t: 'parties', n: [3, 5, 8, 12], p: [20, 30, 45, 60] }, { t: 'rares', n: [2, 4, 7, 12], p: [25, 45, 75, 120] }, { t: 'defi', n: [1, 1, 1, 1], p: [40, 40, 40, 40] },
];
export function nouvelleMission(sauf = '') {
  const niv = Math.min(3, Math.floor(S.missionN / 8)), pris = S.missions.map((m) => m.t);
  const dispo = GABARITS.filter((g) => !pris.includes(g.t) && g.t !== sauf && !(S.missionN < 3 && ['defi', 'sauvetages'].includes(g.t)));
  const g = dispo[Math.floor(Math.random() * dispo.length)];
  S.missionN++;
  return { t: g.t, n: g.n[niv], p: g.p[niv], max: !!g.max, fait: 0 };
}
const enAlbum = () => Object.keys(S.album).length;
export const PRIX_ALBUM = [{ a: 5, pieces: 100 }, { a: 10, don: 'pirate' }, { a: 15, pieces: 300 }, { a: 20, don: 'bonbon' }, { a: 24, pieces: 1000 }, { a: 30, pieces: 2000 }];
const SUCCES = {
  s10: (m) => m.best >= 10, s25: (m) => m.best >= 25, s50: (m) => m.best >= 50, s75: (m) => m.best >= 75, s100: (m) => m.best >= 100, s200: (m) => m.best >= 125,
  p3: () => suite(0), p5: () => suite(1), p10: () => suite(2), p20: () => suite(3), r1: (m) => m.sauves >= 1, r25: (m) => m.sauves >= 25, r100: (m) => m.sauves >= 100,
  b10: (m) => m.geants >= 10, b100: (m) => m.geants >= 100, t1000: (m) => m.total >= 1000, g25: (m) => m.parties >= 25, g100: (m) => m.parties >= 100, d3: () => S.defi.serie >= 3, d7: () => S.defi.serie >= 7, e1: () => toutesEtoiles() >= 1, e6: () => toutesEtoiles() >= 6, e18: () => toutesEtoiles() >= 3 * Object.keys(LEGENDES).length, v1: () => enAlbum() >= 1, v12: () => enAlbum() >= 12, v24: () => enAlbum() >= 30, o1: () => enOr() >= 1, o24: () => enOr() >= 24,
};
export const LISTE_SUCCES = Object.keys(SUCCES);
export const PRIME_SUCCES = 25;

export const PALIERS = [
  { a: 25, pieces: 40 }, { a: 70, don: 'hiver' }, { a: 150, don: 'ferme' }, { a: 240, don: 'aurore' }, { a: 450, don: 'fete' }, { a: 850, don: 'cowboy' }, { a: 1250, don: 'detective' }, { a: 2000, pieces: 150 },
  { a: 3000, don: 'bleu' }, { a: 4200, pieces: 200 }, { a: 6000, pieces: 200 }, { a: 8500, pieces: 300 }, { a: 12000, pieces: 1000 },
];

const offert = (id) => [...PALIERS, ...PRIX_ALBUM].some((p) => p.don === id);
export function porter(id) {      // rend ce qu'il faut recharger : 'troupe', 'carte' ou rien
  const k = KITS.find((x) => x.id === id), l = S.look, libre = (q) => !l[q] || KITS.some((x) => x[q] === l[q] && offert(x.id) && !S.payes.includes(x.id)); let quoi = '';
  if (k && ['t', 'y', 'c'].every(libre)) { delete l.y; l.t = k.t; l.c = k.c; quoi = 'troupe'; }      // sans les lunettes : elles cachent les yeux
  else if (TENUES.some((x) => x.id === id) && !S.familles.includes(id)) { S.familles.push(id); quoi = 'troupe'; }
  else if (SKINS.some((x) => x.id === id) && !l.s) { l.s = id; quoi = 'troupe'; }
  else if (CARTES.some((x) => x.id === id) && (S.carte === 'couchant' || offert(S.carte))) { S.carte = id; quoi = 'carte'; }
  if (quoi) sauver(); return quoi;
}
export const jourISO = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const graineDuJour = (j = jourISO()) => { let h = 2166136261; for (const c of 'iceberg' + j) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 2; };
export function defiDuJour(j = jourISO()) { if (S.defi.jour !== j) { S.defi.jour = j; S.defi.best = 0; } return S.defi; }

export const cadeauDe = (p) => { const x = p.don && objet(p.don); return x && possede(x) ? { a: p.a, pieces: S.achats.includes(COFFRE.produit) ? 100 : x.pieces } : p; };
const OFFERTS = ['hiver', 'aurore', 'ferme', 'fete', 'cowboy', 'detective', 'pirate', 'bonbon'], objet = (id) => [...CARTES, ...TENUES, ...SKINS, ...KITS].find((x) => x.id === id) || {};
export function envie(fini) {
  const p = !fini && PALIERS.slice(S.palier).find((q) => q.don && !possede(objet(q.don))); if (p && (p.a <= 450 || p.a - cumul('total') <= 250)) return { id: p.don, a: p.a, n: cumul('total') };
  const L = [...CARTES, ...KITS, ...TENUES, ...SKINS].filter((x) => x.pieces && !possede(x) && (x.id === S.envie || !OFFERTS.includes(x.id))).sort((a, b) => a.pieces - b.pieces), x = L.find((q) => q.id === S.envie) || L.find((q) => q.id === 'bleu') || L[0];
  return x ? { id: x.id, a: x.pieces, n: S.pieces, bourse: true, pret: S.pieces >= x.pieces } : null;
}
export function ouvrirEnvie(e = envie()) {      // `e` : ce que l'écran montre, pour acheter exactement cela
  const x = e?.pret ? objet(e.id) : null, l = S.look; if (!x || !acheterPieces(x)) return ''; S.envie = ''; const monde = CARTES.includes(x);
  if (monde) S.carte = x.id; else if (TENUES.includes(x)) S.familles = [x.id, ...S.familles.filter((f) => f !== x.id)]; else if (SKINS.includes(x)) l.s = x.id; else { delete l.y; l.t = x.t; l.c = x.c; } sauver(); return monde ? 'carte' : 'troupe';
}
export function finDePartie(r, offrir = true) {      // `offrir` : un cadeau attend toujours un écran de fin, le seul endroit où on le montre et où on le porte
  const g = r.geste, s = statsDe(r.joueur, g), moi = statsDe(null, g), avant = s.best, bilan = { avant, record: r.score > avant, missions: [], succes: [], paliers: [], dons: [], pieces: r.pieces, posesAvant: cumul('total') };
  const noter = (x) => {
    x.parties++; x.temps += r.duree; x.longue = Math.max(x.longue, r.duree); x.total += r.score; x.geants += r.geants; x.parfaits += r.parfaits; x.serie = Math.max(x.serie, r.serie); x.sauves += r.sauves; x.rates += r.rates; x.penche = Math.max(x.penche, r.penche);
    if (x.best > 0 && r.score === x.best) x.unpoint++;
    x.forme = x.forme ? x.forme * .7 + r.score * .3 : r.score;      // sa moyenne récente : elle seule décide du départ de la partie suivante
    x.best = Math.max(x.best, r.score);
  };
  const lg = legendeDe(r.carte), b = g === 'pichenette' ? 'bestP' : 'best'; bilan.legAvant = lg[b]; S.legendes[r.carte] = { ...lg, [b]: Math.max(lg[b], r.score) };
  if (r.mode === 'solo' && !r.joueur && (!r.jour || r.jour === jourISO())) { const j = jourISO(), q = g === 'pichenette' ? 'kP' : 'k'; if (S.top.jour !== j) S.top = { jour: j, k: 0, kP: 0, glisse: 0, pichenette: 0 }; bilan.jour = { n: S.top[g] || 0, k: S.top[q] || 0 }; S.top[q] = (S.top[q] || 0) + 1; S.top[g] = Math.max(S.top[g] || 0, r.score); }      // sa meilleure tour d'aujourd'hui à ce jeu-là, avant celle-ci ; une partie d'hier reprise ce matin ne compte pas
  if (r.mode !== 'duel') noter(s); if (s !== moi || r.mode === 'duel') { const { best, forme } = moi; noter(moi); Object.assign(moi, { best, forme }); }   // un pote ne bat pas ton record solo
  if (r.mode === 'defi') {
    const passe = r.jour < S.defi.jour, d = passe ? S.defi : defiDuJour(r.jour); if (!passe) d.best = Math.max(d.best, r.score);      // le défi commencé avant minuit compte pour la veille, sans toucher au record du jour
    const loin = new Date(); loin.setDate(loin.getDate() + 1); if (d.dernier > jourISO(loin)) d.dernier = '';      // un défi joué avec une date en avance ne bloque pas la série
    if (r.jour > d.dernier) { const h = new Date(r.jour + 'T12:00'); h.setDate(h.getDate() - 1); d.serie = d.dernier === jourISO(h) ? d.serie + 1 : 1; d.dernier = r.jour; const p = Math.min(70, 10 * d.serie); bilan.pieces += p; bilan.serie = { n: d.serie, p }; }
  }
  const apports = { poses: r.score, score: r.score, parfaits: r.parfaits, serie: r.serie, geants: r.geants, sauvetages: r.sauves, rares: r.rares || 0, parties: 1, defi: r.mode === 'defi' ? 1 : 0 };
  let sauf = ''; S.missions.forEach((m, i) => {
    const a = apports[m.t] * m.n / butMission(m, g); m.fait = Math.min(m.n, m.max ? Math.max(m.fait, a) : m.fait + a);
    if (m.fait >= m.n) { bilan.missions.push({ ...m }); bilan.pieces += m.p; S.missions[i] = null; }
    else if (m.t === 'defi' && (m.vu = (m.vu | 0) + 1) >= 15) { S.missions[i] = null; sauf = 'defi'; }      // le défi du jour ne l'intéresse pas : la place va à une autre
  });
  S.missions = S.missions.filter(Boolean); while (S.missions.length < 3) S.missions.push(nouvelleMission(sauf));
  for (const k of LISTE_SUCCES) if (bilan.succes.length < 2 && !S.succes.includes(k) && SUCCES[k](ensemble())) { S.succes.push(k); bilan.succes.push(k); bilan.pieces += PRIME_SUCCES; }      // deux au plus : les autres attendent la partie suivante
  if (offrir) for (const don of S.dus.splice(0)) { const p = cadeauDe({ don }); if (p.don) { S.debloques.push(don); bilan.dons.push(don); } else bilan.pieces += p.pieces || 100; bilan.paliers.push(p); }
  while (offrir && S.palier < PALIERS.length && cumul('total') >= PALIERS[S.palier].a) {
    const p = cadeauDe(PALIERS[S.palier++]);
    if (p.don && !S.debloques.includes(p.don)) { S.debloques.push(p.don); bilan.dons.push(p.don); } else bilan.pieces += p.pieces || 100;
    bilan.paliers.push(p);
  }
  while (offrir && S.albumPrix < PRIX_ALBUM.length && enAlbum() >= PRIX_ALBUM[S.albumPrix].a) { const p = cadeauDe(PRIX_ALBUM[S.albumPrix++]); if (p.don && !S.debloques.includes(p.don)) { S.debloques.push(p.don); bilan.dons.push(p.don); } else bilan.pieces += p.pieces || 100; bilan.paliers.push(p); }
  S.pieces += bilan.pieces || 0; if (S.pret && r.score > 4) S.pret.reste--;
  sauver();
  return bilan;
}
export function acheterPieces(x) { if (S.pieces < x.pieces || possede(x)) return false; S.pieces -= x.pieces; S.debloques.push(x.id); S.payes.push(x.id); sauver(); return true; }
