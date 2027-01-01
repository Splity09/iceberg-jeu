import { S, sauver, jourISO, defiDuJour, possede, CARTES, TENUES, SKINS, KITS } from './donnees.js';
import { entrer as centre, monde } from './classement.js';
import { nouvelleGraine } from './code.js';
import { X } from './amistextes.js';

const dansApp = !!window.Capacitor?.isNativePlatform?.(), essai = !dansApp && ['localhost', '127.0.0.1'].includes(location.hostname) ? new URLSearchParams(location.search).get('amis') || '' : '';
const G = () => (essai ? FAUX : dansApp && window.Capacitor.getPlatform?.() === 'ios' && window.Capacitor.isPluginAvailable?.('IcebergAmis') !== false ? window.Capacitor.Plugins.IcebergAmis : null);
export const disponible = () => !!G();
export const connecte = () => (essai ? FAUX.pret : monde.pret) && !E.sorti;

export const DOUDOUS = ['0copains', '1copains', '2copains', '3copains', '0jungle', '3jungle', '1magie', '2magie', '0stars', '3stars', '4stars', '2banquise', '0dinos', '3dinos', '1ferme', '0foret', '2foret', '1savane', '0gourmands', '4gourmands'];
export const HUMEURS = [{ humeur: 'joie' }, { humeur: 'joie', y: 'coeurs' }, { humeur: 'joie', t: 'cotillon' }, { humeur: 'peur' }, { humeur: 'inquiet', larme: 1 }, { humeur: 'calme', y: 'solaires' }, { humeur: 'joie', t: 'couronne' }, { humeur: 'calme', dort: 1 }];
export const EMOJIS = ['😂', '❤️', '🔥', '👏', '😱', '😭', '😎', '🥳', '😜', '🤔', '👀', '😴', '👍', '👋', '🙏', '💪', '🏆', '🎉', '🎁', '🍀', '🌈', '🐳', '🐧', '🥶',
  '😍', '🥰', '😘', '🤩', '😇', '🙃', '😅', '🤣', '😬', '🙄', '😤', '🤯', '🤗', '🤭', '🥺', '😡', '🤪', '💔', '💙', '💛', '✨', '⭐', '🌙', '☀️', '❄️', '🌊', '⚡', '💤', '👑', '🎯', '🎮', '🚀', '🍕', '🍪', '🐻', '🦊', '🐰', '🦄', '🐙', '🎄', '🎂', '✌️', '👊', '🤝', '🤞'];
export const LONG = 8, MOT = 1000, PHRASES = 50, DONS = [50, 100, 250, 500, 1000];
const JOUR_DON = 1000, JOUR_RECU = 3000, COLIS = [20, 60], TAILLE = 8000, ECHANGE = 1000, DELAI = 8000, VIEUX = 14 * 864e5, DONNES = 20, COLIS_MAX = 3, MOTS = 40, SOUVENIR = 60;
const objet = (id) => [...CARTES, ...TENUES, ...SKINS, ...KITS].find((x) => x.id === id && x.pieces);
export const catalogue = () => [...KITS, ...TENUES, ...SKINS, ...CARTES].filter((x) => x.pieces && (x.produit || x.pubs)).sort((a, b) => a.pieces - b.pieces);

const neuf = () => ({ tag: '~' + hasard(), moi: '', avatar: '0copains', encaisses: {}, recu: { jour: '', n: 0 }, colisRecus: {}, offert: { jour: '', par: {} }, colis: {}, envois: [], echos: [], coups: {}, gardes: {}, lus: {}, vus: {}, alias: {}, retires: [], fetes: [], histo: {}, faits: {}, heures: {} });
const hasard = () => Math.random().toString(36).slice(2, 9), obj = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {}), liste = (L, n) => (Array.isArray(L) ? L.slice(-n) : []);
const mot = (v, max = 120) => typeof v === 'string' && v.length > 0 && v.length <= max, ent = (v, a, b) => (Number.isFinite(v) && v >= a && v <= b ? Math.floor(v) : null), rond = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, date = (t) => Math.max(0, Math.min(Date.now(), +t || 0));
export const avatarOk = (a) => typeof a === 'string' && /^[0-4]/.test(a) && TENUES.some((t) => t.id === a.slice(1));
const M = () => S.amis;
function soigner() {      // une sauvegarde abîmée se répare champ par champ
  const d = neuf(), m = obj(S.amis); for (const k in d) if (typeof m[k] !== typeof d[k] || Array.isArray(m[k]) !== Array.isArray(d[k]) || !m[k]) m[k] = d[k]; if (!avatarOk(m.avatar)) m.avatar = d.avatar;
  m.recu.n = ent(m.recu.n, 0, 1e6) || 0; m.offert.par = obj(m.offert.par); for (const k of ['encaisses', 'lus']) for (const id in m[k]) m[k][id] = liste(m[k][id], 200).filter((i) => mot(i));
  m.envois = m.envois.filter((e) => mot(e?.id) && article(e.q, false)); m.echos = m.echos.filter((e) => mot(e?.id) && article(e.q, false)); for (const e of [...m.envois, ...m.echos]) { e.paye = ent(e.paye, 0, 1e6) || 0; e.essai = date(e.essai); e.q.t = date(e.q.t); } m.retires = m.retires.filter((x) => mot(x)); m.fetes = liste(m.fetes, 60).filter((f) => f && mot(f.nom, 60));
  const bon = (c) => !!c && ent(c.g, 0, 2 ** 32 - 1) !== null && ent(c.s, 0, 9999) !== null; for (const id in m.coups) { const c = m.coups[id]; if (!c || !(c.r || c.d) || (c.r && !c.r.s) || (c.d && !bon(c.d))) delete m.coups[id]; } for (const id in m.gardes) if (!bon(m.gardes[id])) delete m.gardes[id];
  for (const id in m.histo) { m.histo[id] = liste(m.histo[id], SOUVENIR).filter((q) => article(q) && estMot(q)).map(({ i, k, x, t, lui }) => ({ i, k, x, t: date(t), lui: !!lui })); if (!m.histo[id].length) delete m.histo[id]; } for (const id in m.faits) m.faits[id] = liste(m.faits[id], 12).filter((g) => ent(g, 0, 2 ** 32 - 1) !== null); for (const id in m.heures) m.heures[id] = Object.fromEntries(Object.entries(obj(m.heures[id])).slice(-60).map(([i, t]) => [i, date(t)])); S.amis = m;
}

const rien = () => ({ n: 0, autre: '', j: { moi: { a: '', b: 0, g: 0, w: 0 }, lui: { a: '', b: 0, g: 0, w: 0 } }, d: null, r: null, m: [], k: [], e: [] });
const estJour = (j) => { const loin = /^\d{4}-\d\d-\d\d$/.test(j) ? Date.parse(j) - Date.now() : NaN; return loin < 864e5 && loin > -VIEUX * 2; };      // demain au plus (l'ami vit peut-être à l'autre bout du monde) : avancer son horloge ne donne rien
const article = (q, strict = true) => !!q && mot(q.i, 160) && (q.k === 'a' ? rond(q.x, 0, 999) && !!DOUDOUS[q.x >> 3] && !!HUMEURS[q.x & 7] : q.k === 'p' ? rond(q.x, 0, PHRASES - 1) : q.k === 'e' ? rond(q.x, 0, EMOJIS.length - 1) : q.k === 'm' ? Array.isArray(q.x) && q.x.length > 0 && q.x.length <= LONG && q.x.every((n) => rond(n, 0, EMOJIS.length - 1) || rond(n, MOT, MOT + PHRASES - 1)) : q.k === 'colis' ? rond(q.x, ...COLIS) && (!strict || (q.i[0] === 'c' && estJour(q.i.slice(1, 11)) && q.i.slice(11) === q.p)) : q.k === 'pieces' ? rond(q.x, DONS[0], DONS.at(-1)) : q.k === 'objet' && mot(q.x, 30));
const etrange = (q) => mot(q.i, 160) && typeof q.k === 'string' && /^[a-z]{1,8}$/.test(q.k) && !article(q) && !['colis', 'pieces', 'objet'].includes(q.k) && (JSON.stringify(q.x) ?? '').length < 160;
const estMot = (q) => ['a', 'p', 'e', 'm'].includes(q.k), estDon = (q) => !estMot(q), inconnu = (q) => q.k === 'objet' && !objet(q.x);      // `inconnu` : l'ami a une version plus récente du jeu ; son cadeau reste dans la partie jusqu'à ma mise à jour
const parId = (L) => { const vus = new Map(); for (const q of L) vus.set(q.i, vus.get(q.i)?.e ? { ...q, e: 1 } : q); return [...vus.values()]; };
const aLui = (p) => p !== M().moi && p !== M().tag;
const VERSION = 4;      // à augmenter avec EQUILIBRE (donnees.js) : une tour ou un record d'une autre version du jeu ne se compare pas ; messages, cadeaux et victoires passent
function lire(brut) {
  let o = brut; if (typeof brut === 'string') try { o = brut.length < 3 * TAILLE ? JSON.parse(brut) : null; } catch { o = null; } o = obj(o); const D = rien(); if (o.v > VERSION) return { ...D, futur: true };
  D.n = ent(o.n, 0, 1e9) || 0; for (const [p, q] of Object.entries(obj(o.j)).slice(0, 8)) { const f = D.j[aLui(p) ? 'lui' : 'moi']; if (aLui(p) && mot(p)) D.autre = p; f.a = avatarOk(q?.a) ? q.a : f.a; for (const [k, max] of [['b', 9999], ['g', 99999], ['w', 1e15]]) f[k] = Math.max(f[k], ent(q?.[k], 0, max) || 0); if (o.v !== VERSION) f.b = 0; }
  const tour = (d) => d && ent(d.g, 0, 2 ** 32 - 1) !== null && { g: Math.floor(d.g), c: CARTES.some((c) => c.id === d.c) ? d.c : 'couchant', t: date(d.t) };
  const defis = o.v === VERSION, d = defis && tour(o.d), s = d && ent(o.d.s, 0, 9999); if (d && s !== null && mot(o.d.p)) D.d = { ...d, s, p: o.d.p, lui: aLui(o.d.p) };
  const r = defis && tour(o.r); if (r) { const s = {}; for (const [p, n] of Object.entries(obj(o.r.s)).slice(0, 4)) if (ent(n, 0, 9999) !== null) s[aLui(p) ? 'lui' : 'moi'] = Math.floor(n); if ('moi' in s && 'lui' in s) D.r = { ...r, s, x: gagnant(s) }; }      // le gagnant se recalcule, il ne se croit pas sur parole
  const lot = (L, n, bon) => parId(liste(L, n).filter((q) => q && mot(q.p) && bon(q)).map(({ i, p, k, x, t, e }) => ({ i, p, k, x, t: date(t), lui: aLui(p), ...(e ? { e: 1 } : {}) }))); D.m = lot(o.m, MOTS, (q) => (article(q) ? estMot(q) : etrange(q))); D.k = lot(o.k, DONNES, (q) => article(q) && estDon(q)); D.e = liste(o.e, DONNES).filter((i) => mot(i, 160)); D.autre = [D.d, ...D.k, ...D.m].find((q) => q?.lui)?.p || D.autre; return D;
}
const gagnant = (s) => (s.moi > s.lui ? 'moi' : s.moi < s.lui ? 'lui' : '');
const moi = () => M().moi || M().tag;
const tenir = (L) => { let trop = L.length - DONNES; return L.filter((q) => !(q.e && trop-- > 0)).slice(-DONNES); };
function ecrire(D, ami) {
  const autre = D.autre || ami, p = (q) => (q.lui ? q.p || autre : moi()), lot = (L) => L.map((q) => ({ i: q.i, p: p(q), k: q.k, x: q.x, t: q.t, ...(q.e ? { e: 1 } : {}) }));
  const o = { v: VERSION, n: D.n, j: { [moi()]: D.j.moi, ...(autre ? { [autre]: D.j.lui } : {}) }, d: D.d && { g: D.d.g, c: D.d.c, s: D.d.s, p: p(D.d), t: D.d.t }, r: D.r && autre ? { g: D.r.g, c: D.r.c, s: { [moi()]: D.r.s.moi, [autre]: D.r.s.lui }, x: D.r.x === 'lui' ? autre : D.r.x ? moi() : '', t: D.r.t } : null, m: lot(D.m.slice(-MOTS)), k: lot(tenir(D.k)) };
  let t = JSON.stringify(o); while (t.length > TAILLE && o.m.length) { o.m.shift(); t = JSON.stringify(o); } return t;
}

const E = { lus: '', charge: false, lu: false, panne: false, sorti: false, restreint: false, muet: false, manque: false, amis: [], parties: [], fils: [] }, ecoutes = [];
export const etat = E;
export const quand = (f) => { ecoutes.push(f); }; const dire = () => { for (const f of ecoutes) try { f(); } catch (e) { console.error(e); } };
export function net(nom) { const t = String(nom ?? '').replace(/[\p{Cc}\u200e\u200f\u202a-\u202e\u2066-\u2069]/gu, ' ').replace(/\s+/g, ' ').trim(), L = globalThis.Intl?.Segmenter ? [...new Intl.Segmenter().segment(t)].map((s) => s.segment.slice(0, 16)) : [...t]; return L.length > 24 ? L.slice(0, 23).join('') + '…' : t || '?'; }
const parDefaut = (id) => DOUDOUS[1 + [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 7) % (DOUDOUS.length - 1)];      // un ami qui n'a rien choisi garde toujours le même doudou
const propres = (r) => { const qui = (p) => { if (p.ami?.id) return p.ami.id; const a = lire(p.donnees).autre; return M().alias[a] || a; }, lues = liste(r?.parties, 200).filter((p) => p && mot(p.id, 200) && mot(qui(p)) && qui(p)[0] !== '@' && ['invite', 'encours', 'finie'].includes(p.etat) && (p.donnees || p.etat !== 'encours')); return lues.map((p) => ({ id: p.id, ami: { id: qui(p), nom: net(p.ami?.nom || E.amis.find((a) => a.id === qui(p))?.nom) }, aMoi: !!p.aMoi, etat: p.etat, donnees: p.donnees, date: +new Date(p.date) || 0, echanges: liste(p.echanges, 40).filter((e) => e && mot(e.id, 200)).map((e) => ({ id: e.id, de: e.de, pret: !!e.pret, donnees: e.donnees })) })); };
const fini = (p) => p.etat === 'finie';
export const direMessage = (q) => (q.k === 'p' ? X().phrases[q.x] : q.k === 'e' ? EMOJIS[q.x] : q.k === 'm' ? q.x.reduce((t, n, i) => t + (i && (n >= MOT || q.x[i - 1] >= MOT) ? ' ' : '') + (n >= MOT ? X().phrases[n - MOT] : EMOJIS[n]), '') : '');
const mieux = (a, b) => (fini(a.p) !== fini(b.p) ? fini(b.p) : fini(a.p) ? a.p.date > b.p.date : a.d.n !== b.d.n ? a.d.n > b.d.n : a.p.id < b.p.id);
function relire() {
  const m = M(), avant = JSON.stringify(m), par = new Map(), noms = new Map(E.amis.map((a) => [a.id, a]));
  for (const p of E.parties) { if (!par.has(p.ami.id)) par.set(p.ami.id, []); par.get(p.ami.id).push({ p, d: lire(p.donnees), X: p.echanges.map((e) => lire(e.donnees)) }); if (!noms.has(p.ami.id)) noms.set(p.ami.id, { ...p.ami, n: 0 }); }
  E.fils = [...noms.values()].map((a) => {
    const retire = m.retires.includes(a.id), L = (par.get(a.id) || []).sort((x, y) => (mieux(x, y) ? -1 : 1)), partie = L[0]?.p || null, ouverte = !!partie && !fini(partie), dons = ({ d, X }) => [d, ...X].flatMap((x) => x.k), D = L[0] ? { ...L[0].d } : null;
    for (const { d } of L) if (d.autre && d.autre !== a.id && d.autre[0] !== '@') m.alias[d.autre] = a.id;
    const passe = m.histo[a.id] || [], su = new Map([...[...m.echos, ...m.envois].filter((e) => e.id === a.id).map((e) => [e.q.i, e.q.t]), ...Object.entries(m.heures[a.id] || {}), ...passe.map((q) => [q.i, q.t])]), dernier = Math.max(0, ...passe.map((q) => q.t)), dater = (q) => ({ ...q, t: su.get(q.i) ?? (q.lui ? Math.max(q.t, dernier) : q.t) });
    const dits = new Set(L.flatMap(({ X }) => X.flatMap((x) => x.e))), dit = (q) => (!q.lui && dits.has(q.i) ? { ...q, e: 1 } : q), vus = parId(L.flatMap(({ d, X }) => [d, ...X].flatMap((x) => [...x.m, ...x.k])).filter((q) => article(q))).map(dit).map(dater);      // `dits` : mes cadeaux que l'ami dit avoir encaissés
    const recus = L[0] ? partie.echanges.filter((e, i) => e.de !== m.moi || e.pret || [...L[0].X[i].m, ...L[0].X[i].k].some((x) => ![...D.m, ...D.k].some((y) => y.i === x.i))).map((e) => e.id) : [];      // mes propres envois : à recopier une fois, pas plus. `pret` : Apple l'a clos (l'ami a répondu, ou n'a rien fait pendant quatorze jours) ; tant qu'il n'est pas rangé, plus rien ne passe
    if (D) {      // les échanges rejoignent la partie ; d'une partie remplacée, on garde les victoires et mes cadeaux jamais encaissés
      D.m = parId([...D.m, ...L[0].X.flatMap((x) => x.m)]); D.k = parId([...dons(L[0]), ...L.slice(1).flatMap(dons).filter((q) => !q.lui && !q.e)]).map(dit); const plus = (q) => ({ ...D.j[q], g: Math.max(...L.map(({ d }) => d.j[q].g)) }); D.j = { moi: plus('moi'), lui: plus('lui') };
      if (!D.d && ouverte && (partie.aMoi || partie.etat === 'invite')) D.d = L[0].X.map((x) => x.d).filter((x) => x?.lui && x.g !== D.r?.g && !(m.faits[a.id] || []).includes(x.g)).at(-1) || null;      // un défi lancé pendant que j'ai la main arrive par un échange
    }
    if (!retire || partie?.etat !== 'invite') encaisser(a, vus.filter((q) => q.lui && estDon(q)), retire); const deja = m.encaisses[a.id] || [];
    const la = new Set(vus.filter((q) => !q.lui).map((q) => q.i)), encore = (e) => e.id !== a.id || !la.has(e.q.i);      // ce qu'on retrouve chez Apple est bien parti
    m.envois = m.envois.filter(encore); m.echos = m.echos.filter((e) => encore(e) && Date.now() - e.q.t < VIEUX);
    const tour = ouverte && (partie.aMoi || partie.etat === 'invite'), d = tour && D.d?.lui ? D.d : null; let c = m.coups[a.id];
    if (c?.r && (D?.r?.g === c.r.g || (d && d.g !== c.r.g))) delete c.r;      // ma réponse est écrite dans la partie, ou ne vaut plus
    if (c?.d && [D?.d?.g, D?.r?.g].includes(c.d.g)) delete c.d; else if (c?.d && d && d.g !== c.r?.g) { m.gardes[a.id] = { g: c.d.g, c: c.d.c, s: c.d.s, t: c.d.t }; delete c.d; }      // mon défi est arrivé ; ou les nôtres se sont croisés : je réponds d'abord, le mien suivra
    if (c && !c.r && !c.d) { delete m.coups[a.id]; c = null; }
    const action = D?.futur ? 'majour' : c?.d ? 'attente' : c?.r && (tour || !ouverte) ? 'revanche' : d ? 'jouer' : ouverte && D.d ? 'attente' : ouverte && (D.r || c?.r) ? 'revanche' : 'defier';      // on peut défier même quand l'ami a la main : le défi part par un échange
    const attente = (L, attend) => L.filter((e) => e.id === a.id).map((e) => ({ ...e.q, lui: false, attend })), pasLa = [...attente(m.echos, false), ...attente(m.envois, true)], voir = (q) => !inconnu(q) && !(E.muet && q.lui && estMot(q)), j = D?.j || rien().j, lus = m.lus[a.id] || [], r = c?.r || D?.r || null;
    const vieux = vus.filter(estDon).map((q) => [q.i, q.t]); if (!retire && vieux.length) m.heures[a.id] = Object.fromEntries(vieux); else delete m.heures[a.id];
    const parle = parId([...passe, ...vus.filter(estMot)]).sort((x, y) => x.t - y.t).slice(-SOUVENIR).map(({ i, k, x, t, lui }) => ({ i, k, x, t, lui })); if (!retire && parle.length) m.histo[a.id] = parle;
    const fil = parId([...parle, ...vus, ...pasLa]).filter(voir).map((q) => (q.lui && estDon(q) && !q.e && !deja.includes(q.i) ? { ...q, demain: true } : q)).sort((x, y) => x.t - y.t);      // `demain` : trop de cadeaux pour aujourd'hui, celui-ci attend
    return { id: a.id, nom: a.nom, avatar: j.lui.a || parDefaut(a.id), record: Math.max(a.n, j.lui.b), gains: { moi: j.moi.g + (c?.r?.x === 'moi' ? 1 : 0), lui: j.lui.g + (c?.r?.x === 'lui' ? 1 : 0) }, action, etat: partie ? partie.etat : 'rien', d: action === 'jouer' ? d : null, mien: c?.d?.s ?? (D?.d && !D.d.lui ? D.d.s : null), r, fil, nouveau: action === 'jouer' || (!!r && m.vus[a.id] !== r.g) || fil.some((q) => q.lui && !lus.includes(q.i)), partie, D, recus, n: D?.n || 0, cache: vus.some((q) => q.lui && !q.e && inconnu(q)),
      ouvert: ouverte && j.lui.w > 0,      // l'ami a déjà écrit dans cette partie : il y est vraiment
      dehors: [...vus.filter((q) => !q.lui && !q.e), ...pasLa].filter(estDon),      // mes cadeaux qu'il n'a pas dit avoir encaissés
      aDire: ouverte ? D.k.filter((q) => q.lui && !q.e && deja.includes(q.i)).map((q) => q.i) : [],      // les siens que j'ai encaissés sans l'avoir encore dit
      lance: !!c?.d && !!L[0]?.X.some((x) => x.d && !x.d.lui && x.d.g === c.d.g),      // mon défi est déjà en route, par un échange
      autres: ouverte ? L.slice(1).filter((x) => dons(x).every((q) => q.e || (q.lui && deja.includes(q.i)) || dons(L[0]).some((y) => y.i === q.i))) : [] };      // parties à quitter : plus aucun cadeau n'y attend
  }).filter((f) => !m.retires.includes(f.id));
  const rang = (f) => (f.action === 'jouer' ? 0 : f.nouveau ? 1 : f.action === 'revanche' ? 2 : f.etat === 'encours' ? 3 : 4); E.fils.sort((a, b) => rang(a) - rang(b) || (b.fil.at(-1)?.t || 0) - (a.fil.at(-1)?.t || 0) || b.gains.moi + b.gains.lui - a.gains.moi - a.gains.lui || a.nom.localeCompare(b.nom)); if (JSON.stringify(m) !== avant) sauver();
}
export const fil = (id) => E.fils.find((f) => f.id === id) || null;
export const nouveautes = () => E.fils.filter((f) => f.nouveau).length + (M()?.fetes.length ? 1 : 0);
export const avatar = () => M().avatar;
export function choisirAvatar(a) { if (avatarOk(a)) { M().avatar = a; sauver(); dire(); } }      // l'ami le verra au prochain tour
export function lu(id) { const f = fil(id), L = f?.fil.filter((q) => q.lui).map((q) => q.i); if (!f?.nouveau || L.every((i) => M().lus[id]?.includes(i))) return; M().lus[id] = L; sauver(); relire(); dire(); }

const accepte = new Set();
export function accueillir(id) { const p = fil(id)?.partie; if (p?.etat !== 'invite' || accepte.has(p.id)) return; accepte.add(p.id); vite(G().accepter({ id: p.id })).then(rafraichir).catch(() => accepte.delete(p.id)); }

function encaisser(a, K, discret) {
  const m = M(), deja = m.encaisses[a.id] || [], neufs = K.filter((q) => !q.e && !inconnu(q) && !deja.includes(q.i)); if (!neufs.length) return; const jour = jourISO(), pris = []; if (m.recu.jour !== jour) m.recu = { jour, n: 0 };
  if (m.colisRecus[a.id] > jour) m.colisRecus[a.id] = jour; const der = Date.parse(m.colisRecus[a.id]); let colis = der ? Math.min(COLIS_MAX, Math.round((Date.parse(jour) - der) / 864e5)) : COLIS_MAX;
  for (const q of neufs) {
    const jourDe = (i) => i.slice(0, 11); if (q.k === 'colis' && [...deja, ...pris].some((i) => jourDe(i) === jourDe(q.i))) { pris.push(q.i); continue; }      // un colis par date, même si le numéro de l'expéditeur a changé
    const o = q.k === 'objet' && objet(q.x), x = o ? o.pieces : q.x, gagne = o && !possede(o);
    if (gagne) S.debloques.push(o.id);
    else { if (o ? m.recu.n >= JOUR_RECU : m.recu.n + x > JOUR_RECU || (q.k === 'colis' && colis <= 0)) continue; m.recu.n += x; S.pieces += x; if (q.k === 'colis') { colis--; m.colisRecus[a.id] = jour; } }      // un objet déjà possédé vaut son prix, et compte aussi dans la journée
    pris.push(q.i); if (!discret) m.fetes.push({ id: a.id, nom: a.nom, k: gagne ? 'objet' : 'pieces', x: gagne ? o.id : x });
  }
  if (!pris.length) return; const la = new Set(K.map((q) => q.i)), L = [...deja, ...pris]; m.encaisses[a.id] = L.filter((i, n) => la.has(i) || n >= L.length - 60); m.fetes = m.fetes.slice(-60); sauver();      // on n'oublie jamais un numéro encore présent dans la partie
}
export function aFeter() { const L = M()?.fetes || []; if (L.length) { M().fetes = []; sauver(); } return L; }
export function resultatNeuf(id) { const r = fil(id)?.r; if (!r || M().vus[id] === r.g) return null; M().vus[id] = r.g; sauver(); relire(); dire(); return r; }
export const colisPret = (id) => M().colis[id] !== jourISO();
export const resteADonner = (id) => JOUR_DON - (M().offert.jour === jourISO() ? M().offert.par[id] || 0 : 0);
const numero = (k) => k[0] + Date.now().toString(36) + hasard(), rendus = new Set(), suivis = new Set();
function poster(id, k, x, paye = 0, i = numero(k)) { M().envois.push({ id, q: { i, k, x, t: Math.max(Date.now(), fil(id)?.fil.at(-1)?.t || 0) }, paye }); sauver(); relire(); dire(); return suivre(id, i); }
const suivre = (id, i) => { suivis.add(i); return rafraichir().then(() => { suivis.delete(i); return rendus.has(i) ? 'refus' : !M().envois.some((e) => e.q.i === i) ? 'parti' : E.panne || E.sorti ? 'attente' : fil(id)?.ouvert === false && fil(id).action !== 'majour' ? { encours: 'arrive', finie: 'duel' }[fil(id).etat] || 'attente' : 'attente'; }); };
export const encombre = (id) => M().envois.filter((e) => e.id === id).length >= 10;
export const bavard = (id) => { const L = fil(id)?.fil || []; return encombre(id) || L.length - 1 - L.findLastIndex((q) => q.lui) >= MOTS - 5; };      // au-delà de `MOTS` messages pas encore lus, les plus anciens seraient perdus : on freine avant
const plein = (f, k) => f.dehors.length >= DONNES / 2 || (k === 'colis' && f.dehors.filter((q) => q.k === k).length >= COLIS_MAX);
export async function envoyer(id, k, x) { if (k === 'm') x = [...(x || [])]; return !fil(id) || E.muet || !estMot({ k }) || !article({ i: 'x', k, x }) ? 'refus' : bavard(id) ? 'trop' : poster(id, k, x); }
export async function colis(id) { const f = fil(id); if (!f || !colisPret(id)) return 'refus'; if (plein(f, 'colis')) return f.ouvert ? 'plein' : 'avant'; const j = jourISO(); M().colis[id] = j; return poster(id, 'colis', COLIS[0] + Math.floor(Math.random() * (COLIS[1] - COLIS[0] + 1)), 0, 'c' + j + moi()); }
export async function offrir(id, k, x) {
  const f = fil(id), prix = k === 'pieces' ? x : objet(x)?.pieces, m = M(), jour = jourISO(); if (!f || !article({ i: 'x', k, x }) || k === 'colis' || !(prix > 0) || S.pieces < prix || (k === 'pieces' && prix > resteADonner(id))) return 'refus'; if (!f.ouvert) return 'avant'; if (plein(f, k)) return 'plein'; if (encombre(id)) return 'trop';
  if (k === 'pieces') { if (m.offert.jour !== jour) m.offert = { jour, par: {} }; m.offert.par[id] = (m.offert.par[id] || 0) + prix; } S.pieces -= prix; return poster(id, k, x, prix);
}
function rendre(L) { const m = M(); m.envois = m.envois.filter((e) => !L.includes(e)); for (const e of L) { rendus.add(e.q.i); S.pieces += e.paye; if (e.q.k === 'pieces' && m.offert.par[e.id]) m.offert.par[e.id] = Math.max(0, m.offert.par[e.id] - e.paye); if (e.q.k === 'colis') delete m.colis[e.id]; } sauver(); }
function rembourser(L) { if (!L.length) return; rendre(L); for (const e of L) if (e.paye && !suivis.has(e.q.i)) M().fetes.push({ id: e.id, nom: fil(e.id)?.nom || '?', k: 'retour', x: e.paye }); sauver(); relire(); dire(); }

export function aJouer(id) { const f = fil(id); return !f || !['jouer', 'revanche', 'defier'].includes(f.action) ? null : { g: f.d ? f.d.g : nouvelleGraine(), s: f.d ? f.d.s : 0, reponse: !!f.d }; }
export function jouee(id, g, n, c) {
  const f = fil(id), m = M(); if (!f) return null; n = Math.max(0, Math.min(9999, Math.floor(n) || 0)); const t = Date.now(), d = { g, c, s: n, t }, noter = () => { sauver(); relire(); dire(); return rafraichir(); };
  if (f.d?.g === g) { const s = { moi: n, lui: f.d.s }, r = { g, c, s, x: gagnant(s), t }, garde = m.gardes[id]; delete m.gardes[id]; m.coups[id] = { r, ...(garde ? { d: garde } : {}) }; m.vus[id] = g; m.faits[id] = [...(m.faits[id] || []), g].slice(-12); noter(); return { reponse: true, ...r, garde: garde?.s }; }
  if (f.d) { m.gardes[id] = d; sauver(); return { croise: true, n }; }
  if (!['revanche', 'defier'].includes(f.action)) return null; const r = m.coups[id]?.r; delete m.gardes[id]; m.coups[id] = { ...(r ? { r } : {}), d }; return { reponse: false, n, envoi: noter().then(() => { const c = m.coups[id]?.d; return rendus.has(g) ? 'refus' : c?.g === g && !c.parti ? (E.panne || E.sorti || fil(id)?.ouvert !== false ? 'attente' : 'arrive') : 'parti'; }) };
}

const vite = (p) => { let h; return Promise.race([p, new Promise((_, non) => { h = setTimeout(() => non(new Error('delai')), DELAI); })]).finally(() => clearTimeout(h)); };
let suite = Promise.resolve(false), prevu = null, essais = 0, lance = 0, rappel = 0, amisLus = 0;
export function rafraichir() { if (!prevu) { const p = suite.then(() => { prevu = null; return tourner(); }).catch((e) => { console.error(e); return false; }); prevu = suite = p; } return prevu; }
function plusTard() { clearTimeout(rappel); const m = M(); if (essais++ < 5 || m.envois.length || Object.values(m.coups).some((c) => c.d)) rappel = setTimeout(rafraichir, 5000 * 2 ** Math.min(essais, 6)); }
export function reprendre() { if (essais) { essais = 0; amisLus = 0; rafraichir(); } }
function compte(id) { const m = M(); if (m.moi && m.moi !== id) Object.assign(m, { histo: {}, heures: {}, lus: {}, vus: {}, faits: {}, coups: {}, gardes: {}, echos: [], envois: m.envois.filter((e) => e.paye) }); m.moi = id; }
async function tourner() {
  const g = G(); if (!g || !connecte()) { E.charge = true; dire(); return false; } lance = Date.now();
  try { const [a, p] = await Promise.all([Date.now() - amisLus < 6e4 ? null : vite(g.amis()).then((a) => { E.restreint = !!a.restreint; E.muet = !!a.muet; return a; }).catch((e) => { if (code(e) === 'interdit') E.restreint = true; return null; }), vite(g.parties())]), id = [p?.moi, a?.moi].find((x) => mot(x)); if (id) compte(id); if (a) { amisLus = Date.now(); E.restreint = !!a.restreint; E.muet = !!a.muet; } if (a) E.amis = liste(a.amis, 200).filter((x) => x && mot(x.id)).map((x) => ({ id: x.id, nom: net(x.nom), n: ent(x.n, 0, 9999) || 0 })), E.lus = !E.restreint && id ? id : ''; const lues = propres(p); E.manque = p?.manque > 0; E.parties = E.manque ? [...lues, ...E.parties.filter((q) => lues.every((x) => x.id !== q.id))] : lues; E.panne = false; E.lu = true; }      // `manque` : des parties qu'Apple n'a pas su lire ; on garde ce qu'on en savait
  catch (e) { E.sorti = code(e) === 'deconnecte'; if (code(e) === 'interdit') E.restreint = true; E.panne = !E.sorti; E.charge = true; dire(); if (E.panne) plusTard(); return false; }
  E.charge = true; relire(); dire(); let rate = false; const m = M();
  rembourser(m.envois.filter((e) => Date.now() - e.q.t > VIEUX * (E.manque ? 2 : 1)));      // quatorze jours sans pouvoir partir, même si l'ami a disparu de la liste d'Apple
  const reste = (id) => { const d = m.coups[id]?.d; return m.envois.some((e) => e.id === id) || (!!d && !d.parti); };
  for (const { id } of [...E.fils]) try { for (let n = 0; n < 10 && fil(id) && await pousser(g, fil(id)); n++) { relire(); dire(); if (!reste(id)) break; } } catch { rate = true; relire(); dire(); }      // un envoi tient dans 1 Ko : dix longs messages en demandent plusieurs
  if (!E.manque) rembourser(m.envois.filter((e) => m.retires.includes(e.id) && sur(e)));      // la partie vient d'être relue : ce qui n'y est pas n'est jamais parti
  menage(g); if (rate || m.envois.some((e) => e.essai)) { plusTard(); return false; }
  if (E.fils.some((f) => f.etat !== 'finie' && reste(f.id))) { plusTard(); return true; } essais = 0; clearTimeout(rappel); return true;      // l'ami n'a pas encore ouvert l'invitation : on revient voir
}
function menage(g) {
  const m = M(), L = E.parties.filter((p) => m.retires.includes(p.ami.id) && !m.envois.some((e) => e.id === p.ami.id));
  if (!E.manque) for (const f of E.fils) for (const { p, d: { d } } of f.autres) { L.push(p); if (f.d && d && !d.lui && !m.gardes[f.id]) m.gardes[f.id] = { g: d.g, c: d.c, s: d.s, t: d.t }; }
  for (const p of L) vite(g.quitter({ id: p.id })).then(() => { E.parties = E.parties.filter((q) => q !== p); }).catch(() => {});
}
const sur = (e) => !e.essai || Date.now() - e.essai > 6e4, NET = /^(pas-|mon-tour|finie|a-fondre|trop|introuvable|interdit|id$|donnees|deconnecte|deja)/;
async function partir(L, appel) { for (const e of L) e.essai = Date.now(); if (L.length) sauver(); try { return await vite(appel()); } catch (e) { if (NET.test(code(e))) for (const x of L) delete x.essai; throw e; } }
async function pousser(g, f) {
  const m = M(), a = f.id, p = f.partie, ouverte = !!p && !fini(p), main = ouverte && (p.aMoi || p.etat === 'invite'), { r, d } = m.coups[a] || {}, tous = m.envois.filter((e) => e.id === a); if (f.D?.futur) return false;
  const relance = !d && p?.etat === 'encours' && p.aMoi && f.D?.d && !f.D.d.lui ? f.D.d : null;      // la main m'est revenue avec mon propre défi : l'ami n'a pas joué en quatorze jours. On la lui rend, sinon plus personne ne peut jouer
  if (!ouverte && p && !E.manque) rembourser(tous.filter((e) => e.paye && sur(e)));      // l'ami est parti avant que ce soit chez Apple
  if (ouverte ? !tous.length && !d && !(main && r) && !(p.etat === 'encours' && p.aMoi && (f.recus.length || f.aDire.length || !f.D.j.moi.w || relance)) : !d && (p || !tous.some((e) => !e.paye))) return false;      // un message ou un colis suffit pour ouvrir la partie. Si l'ami l'a quittée, tout attend le prochain défi : on n'insiste pas
  const D = f.D || rien(), L = ouverte ? tous : tous.filter((e) => !e.paye), pris = m.encaisses[a] || [];
  const ranger = (defi) => {
    const N = { ...D, j: { moi: { ...D.j.moi, a: m.avatar, b: S.moi.best, w: Date.now() }, lui: { ...D.j.lui, w: ouverte ? D.j.lui.w : 0 } } }, neufs = L.map(({ q }) => ({ ...q, lui: false })); N.m = parId([...D.m, ...neufs.filter(estMot)]); N.k = parId([...D.k, ...neufs.filter(estDon)]).map((q) => (q.lui && pris.includes(q.i) ? { ...q, e: 1 } : q));
    if (r) { N.r = r; N.d = null; if (r.x) N.j[r.x].g++; } if (defi) { N.n = Math.min(1e9, N.n + 1); N.d = { ...d, lui: false }; } return N;
  };
  const der = L.at(-1)?.q, message = d ? X().avis.defi(d.s) : L.some((e) => estDon(e.q)) ? X().avis.cadeau : der ? direMessage(der) || X().avis.mot : '';      // rien à dire : Apple montre un simple cœur
  if (!ouverte) {
    if (E.manque) throw new Error('manque');      // peut-être déjà une partie avec lui, illisible pour l'instant : on n'en ouvre pas une deuxième
    const donnees = ecrire(ranger(!!d), a); let x; try { x = await partir(L, () => g.inviter({ id: a, donnees, message })); } catch (e) { if (!POUR_DE_BON.test(code(e))) throw e; x = { annule: true }; }      // « deja » : elle existe, rien n'est parti ; on la relira d'abord
    if (x?.annule || !x?.partie) { if (d) rendus.add(d.g); if (m.coups[a]) delete m.coups[a].d; rendre(L); return true; } E.parties.push({ id: String(x.partie.id || x.partie), ami: { id: a, nom: f.nom }, aMoi: false, etat: 'encours', donnees, date: Date.now(), echanges: [] }); return true;
  }
  if (p.etat === 'invite') { await vite(g.accepter({ id: p.id })); p.etat = 'encours'; p.aMoi = true; }
  if (p.aMoi) {      // d'abord ranger ce qu'on a reçu : Apple refuse de passer la main tant qu'un échange complet attend
    if (f.recus.length || (!d && !(relance && !tous.length))) { const donnees = ecrire(ranger(false), a); await partir(L, () => g.fondre({ id: p.id, donnees, echanges: f.recus, message, annonce: !!message && !d })); p.donnees = donnees; p.echanges = p.echanges.filter((e) => !f.recus.includes(e.id)); }      // `annonce` : prévenir l'ami, seulement s'il y a du neuf pour lui et que le défi ne s'en charge pas
    if (d) { const donnees = ecrire(ranger(true), a); await partir(L, () => g.jouer({ id: p.id, donnees, message })); p.donnees = donnees; p.aMoi = false; }
    else if (relance) { const donnees = ecrire(ranger(false), a); await partir(L, () => g.jouer({ id: p.id, donnees, message: X().avis.defi(relance.s) })); p.donnees = donnees; p.aMoi = false; }
    return true;
  }
  const defi = !L.length && d && !f.lance && Date.now() - (d.parti || 0) > 36e5 * ((d.fois || 0) < 3 ? 1 : 24) ? d : null, lot = []; for (const e of L) { if (ecrire1([...lot, e], [], defi).length > ECHANGE) break; lot.push(e); } if (!lot.length && !defi) return false;
  try { await partir(lot, () => g.envoyer({ id: p.id, donnees: ecrire1(lot, f.aDire, defi), message: defi || !d ? message : direMessage(lot.at(-1).q) || X().avis[estDon(lot.at(-1).q) ? 'cadeau' : 'mot'] })); } catch (e) { if (code(e) === 'pas-arrive') return false; throw e; }      // il n'a pas encore accepté : ça l'attendra
  if (defi && m.coups[a]?.d?.g === defi.g) Object.assign(m.coups[a].d, { parti: Date.now(), fois: (defi.fois || 0) + 1 });
  m.envois = m.envois.filter((e) => !lot.includes(e)); m.echos.push(...lot.map(({ id, q }) => ({ id, q }))); sauver(); return true;
}
const code = (e) => String(e?.code || e?.message || ''), POUR_DE_BON = /^(introuvable|interdit|trop-gros|id$|donnees)/;      // Apple dit non pour toujours ; tout le reste se retente
const ecrire1 = (L, dits = [], defi = null) => { const lot = (bon) => L.filter((e) => bon(e.q)).map(({ q: { i, k, x, t } }) => ({ i, p: moi(), k, x, t })), o = { v: defi ? VERSION : 2, m: lot(estMot), k: lot(estDon), ...(defi ? { d: { g: defi.g, c: defi.c, s: defi.s, p: moi(), t: defi.t } } : {}) }; let t = JSON.stringify(o); for (const i of dits) { const u = JSON.stringify({ ...o, e: [...(o.e || []), i] }); if (u.length > ECHANGE) break; (o.e ||= []).push(i); t = u; } return t; };

export async function entrer() { E.sorti = false; amisLus = 0; if (essai) FAUX.pret = true; else await centre(S.moi.best, jourISO(), defiDuJour().best, true, S.moiP.best); if (!connecte()) return false; await rafraichir(); return true; }
export async function ajouter() { amisLus = 0; try { await G().ajouter(); rafraichir(); return 'ok'; } catch (e) { return code(e) === 'interdit' ? 'interdit' : 'refus'; } }
export async function inviter() { const D = rien(); Object.assign(D.j.moi, { a: M().avatar, b: S.moi.best, w: Date.now() }); D.m.push({ i: numero('a'), k: 'a', x: Math.max(0, DOUDOUS.indexOf(M().avatar)) * 8, t: Date.now(), lui: false }); try { const r = await G().inviter({ donnees: ecrire(D, ''), message: X().avis.invite }); rafraichir(); return r?.annule ? 'annule' : r?.deja ? E.parties.find((p) => p.id === r.partie)?.ami.id || 'annule' : 'parti'; } catch { return 'refus'; } }
export function retirer(id) { const m = M(); m.envois = m.envois.filter((e) => e.id !== id || e.paye); for (const k of ['coups', 'gardes', 'lus', 'vus', 'histo', 'faits', 'heures']) delete m[k][id]; m.echos = m.echos.filter((e) => e.id !== id); if (!m.retires.includes(id)) m.retires.push(id); sauver(); relire(); dire(); rafraichir(); }
export const retires = () => M().retires.length;
export function remettre() { M().retires = []; sauver(); relire(); dire(); return rafraichir(); }
export function demarrer(ouvrir) {
  soigner(); const g = G(); if (!g) return; g.addListener?.('amis', async (e) => { await rafraichir(); const p = e?.ouvert && E.parties.find((q) => q.id === e.id); if (p) ouvrir(p.ami.id); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - lance > 5000) { essais = 0; amisLus = 0; E.sorti = false; rafraichir(); } }); window.addEventListener?.('online', reprendre); rafraichir();
}

const FAUX = (() => {
  const MOI = 'G:moi', un = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pause = (t) => new Promise((ok) => setTimeout(ok, t)), P = []; let entendre = () => {}, N = 0;
  const F = { pret: essai !== 'porte', coupe: false, lent: 2500, parties_: P, amis_: [{ id: 'G:zoe', nom: new URLSearchParams(location.search).get('ami') || 'Zoé 🦊✨ la reine des doudous', n: 47 }, { id: 'G:max', nom: 'Max', n: 31 }, { id: 'G:emma', nom: 'Emma_2014', n: 58 }] };
  const jour = () => jourISO(), res = async (v) => { await pause(un(80, 250)); if (F.coupe) throw Object.assign(new Error('reseau'), { code: 'reseau' }); return typeof v === 'function' ? v() : v; }, trouve = (id) => { const p = P.find((q) => q.id === id); if (!p) throw Object.assign(new Error('introuvable'), { code: 'introuvable' }); return p; };
  const J = (a, b, g) => ({ a, b, g, w: Date.now() }), msg = (p, k, x, t = Date.now()) => ({ i: 'f' + ++N + hasard(), p, k, x, t }), crier = (p, raison) => entendre({ id: p.id, raison, ouvert: false });
  const nouvelle = (ami, o, plus) => { const p = { id: 'P' + ++N, ami, aMoi: true, etat: 'encours', donnees: JSON.stringify(o), echanges: [], date: Date.now(), ...plus }; P.push(p); return p; };
  const signer = (o, a) => { o.j[a] = J(o.j[a]?.a || parDefaut(a), o.j[a]?.b || 30, o.j[a]?.g || 0); for (const q of o.k) if (q.p === MOI) q.e = 1; };      // l'ami est passé : il a encaissé ses cadeaux
  const repondre = async (p) => {
    await pause(F.lent + un(0, 1500)); if (!P.includes(p) || p.aMoi) return; const o = JSON.parse(p.donnees), a = p.ami.id; signer(o, a); o.j[MOI] ||= J('0copains', 0, 0);
    if (o.d) { const s = Math.max(0, o.d.s + un(-7, 5)), x = s > o.d.s ? a : s < o.d.s ? MOI : ''; o.r = { g: o.d.g, c: o.d.c, s: { [a]: s, [MOI]: o.d.s }, x, t: Date.now() }; if (x) o.j[x].g++; }
    o.n++; o.d = { g: un(1, 1e9), c: 'couchant', s: un(6, 24), p: a, t: Date.now() }; o.m = [...o.m, msg(a, 'p', un(4, 19))].slice(-MOTS); const i = 'c' + jour() + a; if (!o.k.some((q) => q.i === i)) o.k.push({ i, p: a, k: 'colis', x: un(...COLIS), t: Date.now() }); p.donnees = JSON.stringify(o); p.aMoi = true; crier(p, 'tour');
  };
  const reagir = async (p) => { await pause(F.lent); if (!P.includes(p)) return; const q = Math.random() < .3 ? msg(p.ami.id, 'a', un(0, 5)) : msg(p.ami.id, 'm', [[1024], [1026, 0], [1031, 6], [0, 0, 0], [1036], [1033, 2, 2], [1]][un(0, 6)]); if (p.aMoi) p.echanges.push({ id: 'X' + ++N, de: p.ami.id, donnees: JSON.stringify({ v: VERSION, m: [q], k: [], e: JSON.parse(p.donnees).k.filter((x) => x.p === MOI).map((x) => x.i) }) }); else { const o = JSON.parse(p.donnees); signer(o, p.ami.id); o.m = [...o.m, q].slice(-MOTS); p.donnees = JSON.stringify(o); } crier(p, 'echange'); };
  Object.assign(F, {
    addListener: (_, f) => { entendre = f; }, amis: () => res(() => ({ amis: F.amis_.map((a) => ({ ...a })) })), parties: () => res(() => ({ moi: MOI, parties: JSON.parse(JSON.stringify(P)) })),
    ajouter: async () => { await pause(400); setTimeout(() => { if (F.amis_.some((a) => a.id === 'G:leo')) return; const ami = { id: 'G:leo', nom: 'Léo <b>le pingouin</b>', n: 22 }; F.amis_.push(ami); crier(nouvelle({ id: ami.id, nom: ami.nom }, { v: VERSION, n: 1, j: { [ami.id]: J('0stars', 22, 0) }, d: { g: 77, c: 'aurore', s: 9, p: ami.id, t: Date.now() }, r: null, m: [msg(ami.id, 'p', 0)], k: [] }, { etat: 'invite' }), 'invite'); }, F.lent); },
    inviter: ({ id, donnees }) => res(() => { if (!id) return { annule: true }; const p = nouvelle({ id, nom: F.amis_.find((a) => a.id === id).nom }, JSON.parse(donnees), { aMoi: false }); repondre(p); return { partie: p.id }; }),
    accepter: ({ id }) => res(() => { trouve(id).etat = 'encours'; }), jouer: ({ id, donnees }) => res(() => { const p = trouve(id); if (!p.aMoi) throw new Error('tour'); p.donnees = donnees; p.aMoi = false; repondre(p); }),
    envoyer: ({ id, donnees }) => res(() => { const p = trouve(id), o = JSON.parse(p.donnees), x = JSON.parse(donnees); if (donnees.length > ECHANGE) throw new Error('taille'); o.m = [...o.m, ...x.m].slice(-MOTS); o.k = [...o.k, ...x.k].slice(-20); if (x.d) o.d = x.d; p.donnees = JSON.stringify(o); if (x.d) repondre(p); else reagir(p); }),
    fondre: ({ id, donnees, echanges }) => res(() => { const p = trouve(id), avant = JSON.parse(p.donnees).m.length; p.donnees = donnees; p.echanges = p.echanges.filter((e) => !echanges.includes(e.id)); if (!echanges.length && JSON.parse(donnees).m.length > avant) reagir(p); }), quitter: ({ id }) => res(() => { P.splice(P.indexOf(trouve(id)), 1); }),
    partir: (id) => { const p = P.find((q) => q.ami.id === id); p.etat = 'finie'; crier(p, 'fin'); }, crier: (id, ouvert) => { const p = P.find((q) => q.ami.id === id); entendre({ id: p.id, raison: 'tour', ouvert }); },
  });
  if (essai) {
    window.__amis = F; const h = Date.now() - 36e5, [z, , e] = F.amis_, sans = ({ id, nom }) => ({ id, nom });
    nouvelle(sans(z), { v: VERSION, n: 7, j: { [z.id]: J('2copains', 47, 2), [MOI]: J('0copains', 30, 3) }, d: { g: 424242, c: 'couchant', s: 12, p: z.id, t: h }, r: { g: 5, c: 'couchant', s: { [z.id]: 21, [MOI]: 26 }, x: MOI, t: h }, m: [msg(MOI, 'a', 0, h - 9e5), msg(z.id, 'p', 6, h - 6e5), msg(MOI, 'p', 7, h - 5e5), msg(z.id, 'a', 2 * 8 + 5, h)], k: [{ i: 'c' + jour() + z.id, p: z.id, k: 'colis', x: 42, t: h + 1e3 }] });
    nouvelle(sans(e), { v: VERSION, n: 4, j: { [e.id]: J('3stars', 58, 4), [MOI]: J('0copains', 30, 1) }, d: { g: 99, c: 'aurore', s: 28, p: MOI, t: h }, r: null, m: [msg(e.id, 'p', 11, h)], k: [] }, { aMoi: false });
  }
  return F;
})();
