import { S } from './donnees.js';
import { T, langue, asie, signe } from './textes.js';
import { I } from './icones.js';
import { nomPerso } from './persos.js';
import * as A from './amis.js';
import { X } from './amistextes.js';

let B = null, vue = null, duel = null, attendu = '', avantNeuf = false, humeur = 0, appui = 0, pouls = 0, bruit = 0, dernier = null; const brouillons = new Map();      // vue : le panneau ouvert ({ id: '' } = la liste) ; brouillons : par ami, le message commencé et pas encore envoyé ; attendu : la fiche demandée par une notification pendant une partie
const h = (t) => B.echappe(t), nomDe = (id) => A.fil(id)?.nom || '?', court = (nom, max = 14) => { const L = globalThis.Intl?.Segmenter ? [...new Intl.Segmenter().segment(nom)].map((s) => s.segment) : [...nom]; return L.length > max ? L.slice(0, max - 1).join('').trim() + '…' : nom; }, q = (s, r = document) => r.querySelector(s);
const ici = () => (vue?.n.isConnected ? vue : (vue = null)), dessus = () => !!q('.voile');
const BULLE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.500C6.200 2.500 1.500 6.400 1.500 11.200c0 2.700 1.500 5.100 3.900 6.700L4.500 22l4.800-2.700c.9.200 1.800.3 2.700.3 5.800 0 10.500-3.900 10.500-8.600S17.800 2.500 12 2.500z"/></svg>';
const FLECHE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19.500V5M5.500 11.200 12 4.600l6.500 6.600"/></svg>', GOMME = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.500 5H20a1.500 1.500 0 0 1 1.500 1.500v11A1.500 1.500 0 0 1 20 19H8.500L2.500 12zM11.500 9.500l5 5M16.500 9.500l-5 5"/></svg>';
const POINTS = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="4.500" cy="12" r="2.600"/><circle cx="12" cy="12" r="2.600"/><circle cx="19.500" cy="12" r="2.600"/></svg>';

const tete = (a, h = 'calme') => `<canvas data-animal="${a[0]}" data-tenue="${a.slice(1)}" data-taille="1.16" data-dy=".08" data-humeur="${h}"></canvas>`;
const LARME = '<svg class="larmeA" viewBox="0 0 22 30" aria-hidden="true"><path d="M11 2.500C15.500 10 19.500 14 19.500 19a8.500 8.500 0 0 1-17 0C2.500 14 6.500 10 11 2.500z" fill="#48b4f5" stroke="#fff" stroke-width="2.200"/><path d="M6.700 18.500c0 2.600 1.500 4.300 3.600 4.900" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" opacity=".85"/></svg>';
const dessin = (x, taille = 1.3) => { const a = A.DOUDOUS[x >> 3], { humeur: m, t, y, larme, dort } = A.HUMEURS[x & 7]; return `<canvas data-animal="${a[0]}" data-look='${JSON.stringify({ f: a.slice(1), t, y })}' data-humeur="${m}"${dort ? ' data-dort="1"' : ''} data-taille="${taille}"></canvas>${larme ? LARME : dort ? '<i class="dodoA" aria-hidden="true">💤</i>' : ''}`; };
const qui = (a) => T.qui[nomPerso(+a[0], a.slice(1))]?.[1] || '', direDessin = (x) => `${qui(A.DOUDOUS[x >> 3])}, ${X().humeurs[x & 7]}`;
const direDon = (f) => (f.k === 'objet' ? h(B.nomDon(f.x)) : `+${B.nb(f.x)}${I.piece}`);
function accorder(boite, L) {
  const vieux = new Map([...boite.children].map((n) => [n.html, n])), neufs = [], f = boite.contains(document.activeElement) ? { ...document.activeElement.dataset } : null;
  const N = L.filter(Boolean).map((t) => { let n = vieux.get(t); if (n) vieux.delete(t); else { n = B.noeud(t); n.html = t; neufs.push(n); } return n; });
  vieux.forEach((n) => n.remove()); N.forEach((n, i) => { if (boite.children[i] !== n) boite.insertBefore(n, boite.children[i] || null); }); neufs.forEach((n) => B.portraits(n));
  if (f?.a && !boite.contains(document.activeElement)) [...boite.querySelectorAll('[data-a]')].find((n) => n.dataset.a === f.a && n.dataset.v === f.v)?.focus({ preventScroll: true });      // le lecteur d'écran ne perd pas sa place
  return neufs.length;
}
const apercu = (m) => (m.lui ? '' : T.toi + signe(':')) + (m.k === 'a' ? X().unDoudou : m.k === 'colis' && !m.lui ? X().colis : ['pieces', 'colis', 'objet'].includes(m.k) ? X().cadeau : A.direMessage(m));
const dire = (r, id = '', don = false) => { if (r === 'parti') return; if (!don && ['attente', 'arrive', 'duel'].includes(r) && vue?.id === id) { if (vue.dit === r) return; vue.dit = r; }      // « ça partira plus tard » : une fois par discussion, le message pâle suffit ensuite
  const x = X(), nom = court(nomDe(id)), attend = { attente: x.partira, duel: x.auDuel(nom), arrive: x.arrive(nom) }[r]; if (!attend) B.son.jouer('refus'); B.toast(attend || { avant: x.duelAvant(nom), plein: x.plein(nom), trop: x.doucement, interdit: x.restreint }[r] || (don ? x.refus : x.rate)); };

export const disponible = A.disponible, mesAmis = () => X().mesAmis;
export const neuf = () => !!B && A.disponible() && !A.etat.restreint && A.nouveautes() > 0;
export function ouvrir() { if (A.connecte() && !A.etat.restreint) liste(); else porte(); }
function porte() {
  const x = X(), non = A.connecte() && A.etat.restreint;
  const n = B.panneau(x.titre, `<div class="porteA"><canvas data-groupe='{"f":"copains"}' data-humeur="joie"></canvas><p>${non ? x.restreint : x.porte}</p>${non ? '' : `<div class="boutons">${B.bouton('entrer', x.connecter)}</div>`}</div>${B.invitations?.ligne() || ''}`, {
    invitations: () => B.invitations.depuisAmis(),
    entrer: async (_, b) => { b.disabled = true; const ok = await A.entrer(); b.disabled = false; if (!n.isConnected) return; if (ok) ouvrir(); else B.toast(T.sansCentre); },
  }); n.classList.add('amis');
}
const ETAT = { jouer: 'rouge', revanche: 'bleu', defier: 'bleu' };
function ligne(f) {
  const x = X(), i = h(f.id), nom = h(f.nom), { moi, lui } = f.gains, joue = ETAT[f.action];
  return `<div class="fiche ami"><button class="qui" data-a="voir" data-v="${i}" aria-label="${nom}. ${moi + lui ? h(x.gains(moi, lui, f.nom)) : f.record ? x.record(f.record) : ''}${f.nouveau ? `. ${x.neuf}` : ''}${f.fil.length ? `. ${h(apercu(f.fil.at(-1)))}` : ''}"><span class="av">${tete(f.avatar, f.action === 'jouer' ? 'joie' : 'calme')}</span>${f.nouveau ? '<i class="neufA"></i>' : ''}<span class="milieu"><b class="nom">${nom}</b><small>${moi + lui ? `<i>${moi} – ${lui}</i>` : f.record && !f.fil.length ? `<i>${I.couronne}${f.record}</i>` : ''}${f.fil.length ? `<span class="motA${f.nouveau ? ' neuf' : ''}">${h(apercu(f.fil.at(-1)))}</span>` : ''}</small></span></button>${joue ? `<button class="puce ${joue}" data-a="jouer" data-v="${i}" aria-label="${x[f.action]}, ${nom}">${x[f.action]}</button>` : `<span class="attend">${f.action === 'attente' ? x.attente : ''}</span>`}</div>`;
}
function liste() {
  const x = X(), n = B.panneau(x.titre, '<div class="enTeteA"></div><div class="invitA"></div><div class="lignesA"></div><div class="finA"></div>', {
    invitations: () => B.invitations.depuisAmis(),
    doudou: choisirDoudou, voir, jouer, reessayer: () => { A.etat.charge = false; A.etat.panne = false; maj(); A.rafraichir(); }, remettre: () => A.remettre(),
    ajouter: async () => { const r = await A.ajouter(); if (r !== 'ok') dire(r); },
    inviter: async (_, b) => { b.disabled = true; const r = await A.inviter(); b.disabled = false; if (r === 'parti') B.toast(x.envoye); else if (r === 'refus') dire(r); else if (r !== 'annule') voir(r); },
  }); n.classList.add('amis'); vue = { id: '', n }; maj(); A.rafraichir(); battre();
}
function majListe(n) {
  const x = X(), E = A.etat, L = E.fils;
  accorder(q('.enTeteA', n), [`<div class="moiA"><button class="av" data-a="doudou" aria-label="${x.doudou}">${tete(A.avatar(), 'joie')}<i>${I.echange}</i></button><div class="boutons">${B.bouton('ajouter', x.ajouter, 'clair petit')}${B.bouton('inviter', x.inviter, 'clair petit')}</div></div>`]);
  accorder(q('.invitA', n), [B.invitations?.ligne()]);
  accorder(q('.lignesA', n), L.length ? L.map(ligne) : [`<p class="note grande" role="status">${E.panne ? x.panne : !E.charge || !E.lu ? x.cherche : x.vide}</p>`, E.charge && E.panne && `<div class="boutons">${B.bouton('reessayer', x.reessayer, 'clair petit')}</div>`]);
  accorder(q('.finA', n), [A.retires() && `<button class="lien" data-a="remettre">${x.remettre}</button>`]);
}

export function voir(id) {
  if (!A.connecte()) return ouvrir(); if (!A.fil(id)) return liste();
  const n = B.panneau(h(nomDe(id)), '<div class="duelA"></div><div class="filA" role="log"></div><div class="piedA"></div><div class="plateauA" hidden></div>', {
    options: () => options(id), jouer: () => jouer(id), cadeaux: () => offrir(id),
    champ: () => plateau(n, vue.onglet ? '' : vue.dernier || 'p'), onglet: (k) => plateau(n, k), humeur: (k) => { humeur = +k; peindre(n); },
    morceau: (k) => ajouter(+k), gomme: () => { vue.mots.pop(); B.son.jouer('touche'); majFiche(n, A.fil(id)); }, envoi: () => { const L = vue.mots; if (!L.length) return plateau(n, vue.dernier || 'p'); vue.mots = []; if (!partir(id, 'm', L)) vue.mots = L; majFiche(n, A.fil(id)); }, bas: () => { q('.filA', n).scrollTop = 1e6; }, suite: (k) => partir(id, 'm', k.split(',').map(Number)), a: (k) => partir(id, 'a', +k),
  }, () => queueMicrotask(liste));      // retour : la liste, une fois l'accueil remis derrière
  n.classList.add('amis', 'ficheA'); q('.entete .pastille', n).replaceWith(B.noeud(`<button class="rondBt" data-a="options" aria-label="${X().options}">${POINTS}</button>`)); const lu = q('.filA', n); lu.addEventListener('click', () => vue?.onglet && plateau(n, '')); lu.addEventListener('scroll', () => { if (vue?.n === n && vue.dessous && enBas(lu)) { vue.dessous = false; majFiche(n, A.fil(id)); } }, { passive: true });
  vue = { id, n, mots: brouillons.get(id) || [], onglet: '', dernier: '', dit: '', dessous: false }; maj(); battre();
  function ajouter(k) { if (vue.mots.length >= A.LONG) return void B.son.jouer('refus'); vue.mots.push(k); B.son.jouer('touche'); majFiche(n, A.fil(id)); }
}
const enBas = (fil) => fil.scrollHeight - fil.scrollTop - fil.clientHeight < 60;
export function reculer() { if (!ici()?.onglet || dessus()) return false; plateau(vue.n, ''); return true; }
function partir(id, k, x) { if (A.bavard(id)) { dire('trop', id); return false; } B.son.jouer('coeur', { v: .6 }); B.son.vibrer(0); bruit = Date.now(); battre(); const p = A.envoyer(id, k, x), f = A.fil(id); if (vue?.id === id && f) { majFiche(vue.n, f); const fil = q('.filA', vue.n); fil.scrollTop = 1e6; } p.then((r) => dire(r, id)); return true; }
function battre() { clearTimeout(pouls); if (!ici()) return; pouls = setTimeout(async () => { if (!document.hidden && ici()) await A.rafraichir(); battre(); }, vue.id && Date.now() - bruit < 12e4 ? 6000 : 20000); }

const M = A.MOT, dit = (k) => (k >= M ? X().phrases[k - M] : A.EMOJIS[k]);
const ORDRE = [24, 0, 25, 26, 42, 27, 28, 29, 30, 31, 1, 32, 33, 34, 35, 4, 23, 40, 41, 43, 44, 7, 8, 12, 14, 2, 38, 39, 6, 17, 36, 37, 13, 9, 10, 11, 15, 3, 45, 46, 5, 18, 16, 47, 22, 19, 20, 48, 21, 49];
const ORDRE_E = [0, 31, 24, 25, 26, 27, 28, 29, 30, 6, 7, 8, 40, 36, 37, 9, 4, 35, 32, 33, 34, 39, 38, 5, 11, 23, 1, 42, 43, 41, 12, 3, 13, 65, 66, 67, 68, 15, 14, 10, 2, 44, 45, 50, 17, 16, 52, 53, 54, 55, 18, 64, 63, 21, 22, 58, 59, 60, 61, 62, 19, 20, 46, 47, 48, 49, 51, 56, 57];
const SUITES = [
  [[24, 0, 18], [M + 24, 13], [M + 25], [M + 31]], [[25], [M + 42], [M + 26], [M + 31]], [[26], [M + 42], [1], [M + 31]], [[42], [12], [M + 31], [1]],      // bonjour, ça va
  [[31, 32, 4, 44], [M + 27], [M + 33], [M + 35]], [[23], [M + 27], [M + 48], [M + 29]], [[33, 16], [12], [M + 7], [7]], [[34], [M + 30], [12], [0]], [[27, 30], [M + 1], [12], [1]], [[28, 29, 35], [M + 30], [38], [M + 48]], [[1], [M + 33], [M + 30], [M + 35]], [[19], [M + 30], [57], [M + 1]],      // on joue ?
  [[2, 6, 17, 38, 39, 46], [M + 3], [M + 4], [6]], [[40], [M + 3], [M + 7], [19]], [[14], [0, 0, 0], [M + 7], [28]], [[41, 12], [M + 7], [M + 30], [10]], [[15], [M + 38], [M + 7], [3]], [[7], [0], [M + 41], [M + 4]], [[8], [4], [0], [M + 7]],      // le jeu
  [[9, 10, 11, 36], [0, 0, 0], [M + 5], [M + 4]], [[3, 45], [1], [M + 49], [M + 31]], [[5], [36], [1], [M + 31]], [[22, 49], [M + 49], [1], [M + 48]], [[20, 21], [M + 21], [M + 48], [M + 49]], [[48], [M + 48], [M + 49], [13]], [[13, 37, 43], [M + 5], [15], [M + 4]], [[47], [1], [M + 5], [12]],      // rire, merci, au revoir, zut
];
const apres = (n) => SUITES.find(([L]) => L.includes(n)).slice(1), TRISTES = [5, 34, 38, 39, 41], CONSOLER = [[M + 5], [1], [36]], DON = [[M + 3, 1], [M + 45], [M + 49]];
const HUMEUR = [apres(24), [[1], [M + 49], [M + 31]], [[7], [M + 31], [1]], [[0, 0, 0], [M + 5], [36]], CONSOLER, apres(7), [[M + 2], [M + 4], [3]], apres(20)];      // une ligne par humeur de doudou, dans l'ordre de HUMEURS
function suites(f) {
  const m = f.fil.at(-1); if (!m) return apres(24); if (!m.lui) return f.fil.some((x) => x.lui) ? [] : apres(24).filter((L) => !f.fil.some((x) => x.k === 'm' && x.x.join() === L.join())).slice(0, 2);
  if (['colis', 'pieces', 'objet'].includes(m.k)) return DON; if (m.k === 'a') return HUMEUR[m.x & 7]; const L = m.k === 'm' ? m.x : [m.k === 'p' ? M + m.x : m.x], p = L.filter((n) => n >= M).at(-1);
  return p >= 0 ? apres(p - M) : L.some((n) => TRISTES.includes(n)) ? CONSOLER : L.includes(13) ? apres(24) : L.includes(11) || L.includes(51) ? apres(20) : [[0], [1], [M + 31]];
}
const direSuite = (L) => A.direMessage({ k: 'm', x: L });
function plateau(n, onglet) {
  const boite = q('.plateauA', n), x = X(), lu = q('.filA', n), bas = enBas(lu); vue.onglet = onglet; if (onglet) vue.dernier = onglet; n.classList.toggle('ecritA', !!onglet); boite.hidden = !onglet; B.son.jouer('touche');
  if (onglet) {
    boite.innerHTML = `<div class="onglets" role="tablist">${[['p', x.phrases_], ['e', x.emojis], ['a', x.autocollants]].map(([k, t]) => `<button role="tab" aria-selected="${k === onglet}" class="${k === onglet ? 'actif' : ''}" data-a="onglet" data-v="${k}">${t}</button>`).join('')}</div>${onglet === 'p' ? `<div class="grilleA phrasesA">${ORDRE.map((i) => `<button data-a="morceau" data-v="${M + i}">${x.phrases[i]}</button>`).join('')}</div>` : onglet === 'e' ? `<div class="grilleA emojisA">${ORDRE_E.map((i) => `<button data-a="morceau" data-v="${i}">${A.EMOJIS[i]}</button>`).join('')}</div>` : '<div class="humeursA" role="radiogroup"></div><div class="grilleA plancheA"></div>'}`;
    if (onglet === 'a') peindre(n);
  }
  const f = A.fil(vue.id); if (f) majFiche(n, f); if (bas) lu.scrollTop = 1e6; if (!onglet) queueMicrotask(maj);      // remonté lire plus haut : on garde sa place
}
const peindre = (n) => {
  const x = X(); accorder(q('.humeursA', n), A.HUMEURS.map((_, i) => `<button role="radio" aria-checked="${i === humeur}" class="${i === humeur ? 'actif' : ''}" data-a="humeur" data-v="${i}" aria-label="${x.humeurs[i]}">${dessin(i, 1.2)}</button>`));
  accorder(q('.plancheA', n), A.DOUDOUS.map((_, i) => `<button data-a="a" data-v="${i * 8 + humeur}" aria-label="${direDessin(i * 8 + humeur)}">${dessin(i * 8 + humeur, 1.25)}</button>`));
};
const loin = (r) => r.x === 'lui' && r.s.lui - r.s.moi > Math.max(10, r.s.lui * .5);      // battu de loin : on félicite l'ami, on ne compte pas les doudous manquants
const etatDe = (f) => { const x = X(), { r } = f, nom = court(f.nom), ecart = r ? Math.abs(r.s.moi - r.s.lui) : 0, bilan = r && (r.x === 'moi' ? x.motGagne(ecart, nom) : loin(r) ? x.bravo(nom) : r.x === 'lui' ? x.motPerdu(ecart + 1, nom) : x.motEgal); return f.action === 'majour' ? [x.majour] : f.action === 'jouer' ? [x.aBattre(nom, f.d.s), bilan] : f.action === 'revanche' ? [bilan] : f.action === 'attente' ? (f.mien !== null ? [x.joue(f.mien, nom)] : [x.attends(nom), bilan]) : [f.etat === 'invite' ? x.invite(nom) : f.etat === 'finie' ? x.quitte(nom) : x.aLancer]; };
const loinDe = (t) => { const j = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(), d = new Date(t), n = Math.round((j(d) - j(new Date())) / 864e5), l = langue === 'pt' ? 'pt-BR' : langue, h1 = new Intl.DateTimeFormat(l, { hour: 'numeric', minute: '2-digit' }).format(d); return `${n > -2 ? new Intl.RelativeTimeFormat(l, { numeric: 'auto' }).format(Math.min(0, n), 'day') : new Intl.DateTimeFormat(l, n > -7 ? { weekday: 'long' } : { day: 'numeric', month: 'long' }).format(d)}${asie() ? ' ' : ', '}${h1}`; };
const conversation = (f) => { const L = f.fil.slice(-60); return L.flatMap((m, i) => { const v = L[i - 1], pause = !v || m.t - v.t > 36e5; return [pause && `<p class="jourA">${h(loinDe(m.t))}</p>`, message(m, f, !pause && v.lui === m.lui)]; }).filter(Boolean); };
function message(m, f, suit) {
  const corps = m.k === 'a' ? `<span class="colleA" role="img" aria-label="${direDessin(m.x)}">${dessin(m.x)}</span>` : m.k === 'e' || (m.k === 'm' && m.x.length < 4 && m.x.every((n) => n < M)) ? `<span class="emojiA">${A.direMessage(m)}</span>` : m.k === 'p' || m.k === 'm' ? `<span class="bulle">${A.direMessage(m)}</span>` : `<span class="bulle don">${I.cadeau}${m.k === 'colis' && !m.lui ? X().colis : direDon(m)}${m.demain ? `<small>${X().demain}</small>` : ''}</span>`;
  return `<div class="msg ${m.lui ? 'lui' : 'moi'}${m.attend ? ' part' : ''}${suit ? ' suit' : ''}" data-i="${h(m.i)}"><i class="cacheA">${m.lui ? h(f.nom) : T.toi} : </i>${corps}</div>`;
}
function majFiche(n, f) {
  const ferme = A.etat.muet || f.action === 'majour'; if (ferme) vue.mots = []; brouillons.set(f.id, vue.mots); if (ferme && vue.onglet) return plateau(n, ''); A.accueillir(f.id);
  const x = X(), [mot, bilan] = etatDe(f), { moi, lui } = f.gains, joue = ETAT[f.action], pret = A.colisPret(f.id), fil = q('.filA', n), bas = !fil.vu || enBas(fil), repere = bas ? null : [...fil.children].find((c) => c.offsetTop + c.offsetHeight > fil.scrollTop), ou = repere ? repere.offsetTop - fil.scrollTop : 0, { mots, onglet } = vue, muet = A.etat.muet, S3 = !onglet && !mots.length && !muet ? suites(f) : [];
  accorder(q('.duelA', n), [`<div class="faceA" role="img" aria-label="${h(x.gains(moi, lui, f.nom))}"><span class="av">${tete(A.avatar(), 'joie')}</span><b>${moi}<i>–</i>${lui}</b><span class="av">${tete(f.avatar, 'joie')}</span></div>`, joue && `<div class="boutons">${B.bouton('jouer', x[f.action], 'petit')}</div>`, `<p class="etatA" role="status">${h(mot)}</p>`, (bilan || f.cache) && `<p class="bilanA">${h(bilan || x.majour)}</p>`]);
  const neufs = accorder(fil, f.fil.length ? conversation(f) : [!muet && f.action !== 'majour' && `<p class="note grande">${x.bonjour}</p>`]);
  if (fil.vu && neufs && f.fil.at(-1)?.lui && f.nouveau) { bruit = Date.now(); vue.dessous = !bas; B.son.voix(+f.avatar[0], { v: .4, r: 1.15 }); } fil.vu = true;
  accorder(q('.piedA', n), f.action === 'majour' ? [] : [vue.dessous && `<button class="versBas" data-a="bas" aria-label="${x.neuf}">${FLECHE}</button>`, S3.length && `<div class="suitesA">${S3.map((L) => `<button data-a="suite" data-v="${L.join()}">${direSuite(L)}</button>`).join('')}</div>`, `<div class="saisieA${muet ? ' muetA' : ''}"><button class="cadeauA" data-a="cadeaux" aria-label="${x.offrir}">${I.cadeau}${muet ? `<span>${x.offrir}</span>` : ''}${pret ? '<i class="neufA"></i>' : ''}</button>${muet ? '' : `<div class="champA${mots.length ? ' plein' : ''}"><button data-a="champ" aria-expanded="${!!onglet}">${mots.length ? `<span>${h(A.direMessage({ k: 'm', x: mots }))}</span>` : `<em>${x.ecrire}</em>`}</button>${mots.length ? `<button class="gommeA" data-a="gomme" aria-label="${x.effacer}">${GOMME}</button>` : ''}</div><button class="envoiA${mots.length ? '' : ' vide'}" data-a="envoi" aria-label="${x.envoyer}">${FLECHE}</button>`}</div>`]);
  const long = q('.champA span', n); if (long) long.scrollTop = 1e6;      // un long message : on voit toujours la fin
  if (bas) fil.scrollTop = 1e6; else if (repere?.isConnected) fil.scrollTop = repere.offsetTop - ou;      // toujours sur le dernier message ; remonté lire plus haut, rien ne bouge et une flèche dit qu'il y a du neuf
  if (!vue.dessous) A.lu(f.id); if (A.resultatNeuf(f.id)?.x === 'moi') B.feter();      // l'ami vient de répondre à mon défi, ou l'a fait pendant que je n'étais pas là : j'ai gagné
}
async function donnerColis(id) { if (!A.colisPret(id)) return; B.son.jouer('libre', { v: .6 }); B.son.vibrer(1); dire(await A.colis(id), id); }

function maj() {
  if (q('.porteA') && A.connecte() && !A.etat.restreint) return liste();      // la connexion vient de réussir toute seule
  const v = ici(), E = A.etat;
  if (v) { if (!A.connecte() || E.restreint) return porte(); if (!v.id) majListe(v.n); else { const f = A.fil(v.id); if (!f) return liste(); majFiche(v.n, f); } if (!dessus() && !vue?.onglet && !vue?.mots?.length) feterCadeaux(); }      // jamais sous le doigt de quelqu'un qui écrit : le cadeau se voit déjà dans la discussion
  const der = E.fils.map((f) => ({ f, m: f.fil.at(-1) })).filter(({ m }) => m?.lui).sort((a, b) => b.m.t - a.m.t)[0], frais = E.charge && der && dernier !== null && der.m.i !== dernier && der.f.nouveau; if (E.charge && !E.panne) dernier = der?.m.i || ''; if (frais && !v && B.ecran() === 'accueil' && !E.muet && !dessus()) { B.toast(`${court(der.f.nom)}${signe(':')}${court(apercu(der.m), 28)}`, 'uneL'); B.son.jouer('point', { v: .5 }); }
  const s = q(v ? '.panneau .solde' : '.accueil .bourse .pastille span'), n = B.nb(S.pieces); if (s && s.textContent !== n) s.textContent = n;      // un cadeau en pièces se voit tout de suite dans la bourse
  const p = neuf(); if (p !== avantNeuf) { avantNeuf = p; if (!v) B.nouvelle(); }
}
function feterCadeaux() {
  const x = X(), tout = A.aFeter(), L = tout.filter((f) => f.k !== 'retour'), rendu = tout.reduce((s, f) => s + (f.k === 'retour' ? f.x : 0), 0); if (rendu) B.toast(x.revenues(B.nb(rendu))); if (L.length) montrerCadeaux(L);
}
function montrerCadeaux(L) {
  const x = X(), seul = L.every((f) => f.id === L[0].id) ? L[0] : null, objets = L.filter((f) => f.k === 'objet'), somme = L.reduce((s, f) => s + (f.k === 'objet' ? 0 : f.x), 0), C = L.length > 4 ? [...(somme ? [{ id: seul?.id, k: 'pieces', x: somme }] : []), ...objets] : L, suite = () => { v.remove(); if (C.length > 4) montrerCadeaux(C.slice(4)); };
  const v = B.voile(`<h2>${seul ? h(x.cadeauDe(court(seul.nom))) : x.cadeaux}</h2><div class="cadeauxA${C.length === 1 ? ' un' : ''}">${C.slice(0, 4).map((f) => `<div>${f.k === 'objet' ? B.apercuDon(f.x) : I.cadeau}<b>${direDon(f)}</b>${seul || !f.nom ? '' : `<small>${h(f.nom)}</small>`}</div>`).join('')}</div><div class="boutons">${seul && !A.etat.muet ? B.bouton('merci', x.merci, 'vert') : ''}${B.bouton('fermer', T.fermer, 'clair petit')}</div>`, {
    merci: async () => { if (!v.isConnected) return; suite(); B.son.jouer('coeur'); dire(await A.envoyer(seul.id, 'p', 3), seul.id); }, fermer: suite,
  }, 'amisV'); B.portraits(v); B.feter(); B.son.jouer('piece', { delai: .3 });
  const des = performance.now() + 450; v.addEventListener('click', (e) => { if (e.detail && performance.now() < des) { e.stopPropagation(); e.preventDefault(); } }, true);      // un appui déjà parti ne répond pas à la fenêtre qui vient de s'ouvrir
}

function payer(titre, n, faire) { const v = B.demander(titre, X().offrir, faire), e = B.valeurDe?.(n); if (e) q('h2', v).after(B.noeud(e)); }
function offrir(id, tout = false) {
  const f = A.fil(id); if (!f) return; const pret = A.colisPret(id), x = X(), nom = court(nomDe(id)), reste = A.resteADonner(id), dons = A.DONS.filter((n) => n <= S.pieces && n <= reste), O = A.catalogue().filter((o) => o.pieces <= S.pieces), L = tout || O.length <= 7 ? O : O.slice(0, 5), prix = (n) => `<em>${I.piece}${B.nb(n)}</em>`;
  const v = B.voile(`<h2>${h(x.offrirA(nom))}</h2><button class="colisB${pret ? '' : ' fait'}" data-a="colis" ${pret ? '' : 'aria-disabled="true"'}>${pret ? I.cadeau : I.ok}<b>${pret ? x.colis : x.colisFait}</b>${pret ? `<em>20–60${I.piece}</em>` : ''}</button>${!f.ouvert ? `<p class="note">${h(x.duelAvant(nom))}</p>` : `<p class="bourseA">${I.piece}${B.nb(S.pieces)}</p>${S.pieces < A.DONS[0] ? `<p class="note grande">${x.pauvre(A.DONS[0])}</p>` : reste < A.DONS[0] ? `<p class="note">${x.limite}</p>` : `<div class="donsA">${dons.map((n) => `<button data-a="pieces" data-v="${n}">${prix(n)}</button>`).join('')}</div>`}${L.length ? `<h3>${x.objets}</h3><div class="objetsA">${L.map((o) => `<button data-a="objet" data-v="${o.id}">${B.apercuDon(o.id)}<b>${B.nomDon(o.id)}</b>${prix(o.pieces)}</button>`).join('')}${L.length < O.length ? `<button class="plusA" data-a="tout" aria-label="${x.objets}, ${O.length - L.length}">+${O.length - L.length}</button>` : ''}</div>` : ''}`}<div class="boutons">${B.bouton('fermer', T.fermer, 'clair petit')}</div>`, {
    colis: () => { if (!A.colisPret(id)) return; v.remove(); donnerColis(id); }, fermer: () => v.remove(), tout: () => { v.remove(); offrir(id, true); },
    pieces: (n) => payer(x.offrirPieces(B.nb(+n), nom), +n, () => donner('pieces', +n)),
    objet: (o) => { const n = A.catalogue().find((c) => c.id === o).pieces; payer(x.offrirObjet(B.nomDon(o), nom, B.nb(n)), n, () => donner('objet', o)); },
  }, 'amisV'), donner = async (k, val) => { if (!v.isConnected) return; v.remove(); B.son.jouer('achat'); B.son.vibrer(1); dire(await A.offrir(id, k, val), id, true); };
  B.portraits(v);
}
function options(id) {
  const x = X(), v = B.voile(`<h2>${h(nomDe(id))}</h2><div class="boutons">${B.bouton('retirer', x.retirer, 'clair petit', I.corbeille)}${B.bouton('fermer', T.fermer, 'clair petit')}</div>`, { fermer: () => v.remove(), retirer: () => { v.remove(); B.demander(x.retirerQ(court(nomDe(id))), x.retirer, () => { A.retirer(id); }, ''); } }, 'amisV');
}
function choisirDoudou() {
  const v = B.voile(`<h2>${T.choisirAvatar}</h2><div class="plancheA ronds">${A.DOUDOUS.map((a) => `<button data-a="av" data-v="${a}" class="${a === A.avatar() ? 'actif' : ''}" aria-pressed="${a === A.avatar()}" aria-label="${qui(a)}">${tete(a, 'joie')}</button>`).join('')}</div><div class="boutons">${B.bouton('fermer', T.fermer, 'clair petit')}</div>`, { fermer: () => v.remove(), av: (a) => { v.remove(); B.son.voix(+a[0]); A.choisirAvatar(a); } }, 'amisV'); B.portraits(v);
}

function jouer(id) { const j = A.aJouer(id); if (!j) return voir(id); duel = { id, g: j.g }; B.defier(j.g, j.s, court(nomDe(id))); }
export function fin(P, { n, pieces = 0, record = false }) {
  const d = duel; if (!d || P.mode !== 'code' || P.graine !== d.g) return false; duel = null; const nom = court(nomDe(d.id)), r = A.jouee(d.id, d.g, n, P.carte); if (!r) return false;
  const x = X(), rep = r.reponse, garde = r.garde >= 0, suivant = r.croise ? ['jouer', x.jouer] : rep && !garde ? ['revanche', x.revanche] : ['amis', x.discuter], gagne = rep && r.x === 'moi', ecart = rep ? Math.abs(r.s.moi - r.s.lui) : 0, cote = (a, s, or, m) => `<div class="coteA${or ? ' or' : ''}">${or ? I.couronne : ''}<span class="av">${tete(a, m)}</span><b>${s}</b></div>`, plusTard = () => { B.accueil(); voir(d.id); };
  const v = B.actions(B.noeud(`<section class="bilan amiFin sourd"><div class="hautB">${gagne ? `<div class="ruban">${x.gagne}</div>` : `<h3 role="status">${rep ? (loin(r) ? h(x.bravo(nom)) : r.x ? x.perdu : x.egal) : ''}</h3>`}<div class="versusA">${cote(A.avatar(), n, gagne, !rep || r.x !== 'lui' ? 'joie' : 'inquiet')}${rep ? cote(A.fil(d.id).avatar, r.s.lui, r.x === 'lui', 'joie') : ''}</div><p class="mot">${r.croise ? h(x.croise(nom)) : rep ? h((gagne ? x.motGagne(ecart, nom) : loin(r) ? x.aLancer : r.x ? x.motPerdu(ecart + 1, nom) : x.motEgal) + (garde ? ' ' + x.garde(r.garde, nom) : '')) : ''}</p></div>
    <div class="basB">${pieces || record ? `<div class="recap">${record ? I.couronne + T.nouveauRecord : `${I.piece}<b>+${B.nb(pieces)}</b>`}</div>` : ''}${B.bouton(...suivant, 'enorme')}<div class="liens"><button data-a="accueil">${suivant[0] === 'amis' ? I.maison + T.accueil : BULLE + x.plusTard}</button></div></div></section>`), { revanche: () => jouer(d.id), jouer: () => jouer(d.id), amis: () => plusTard(), accueil: suivant[0] === 'amis' ? B.accueil : plusTard });
  const des = performance.now() + 450; setTimeout(() => v.classList.remove('sourd'), 450); v.addEventListener('click', (e) => { if (e.detail && appui < des) { e.stopPropagation(); e.preventDefault(); } }, true);      // le doigt qui glissait encore à la chute ne choisit rien
  B.ui.append(v); B.portraits(v); if (gagne || record) B.feter(); else B.son.jouer('fin'); if (pieces) B.son.jouer('piece', { delai: .5 });
  if (r.envoi) r.envoi.then((e) => { if (!v.isConnected) return; const m = q('.mot', v); m.textContent = e === 'parti' ? x.aLui(nom) : e === 'attente' ? x.partira : e === 'arrive' ? x.arrive(nom) : x.rate; if (e === 'parti') { q('h3', v).replaceWith(B.noeud(`<div class="ruban" role="status">${x.envoye}</div>`)); B.son.jouer('coeur'); } });
  return true;
}

export function accueil() { A.reprendre(); if (attendu && B) { const id = attendu; attendu = ''; queueMicrotask(() => voir(id)); } }
export function relier(briques) {
  B = briques; if (!A.disponible()) return; addEventListener('pointerdown', () => { appui = performance.now(); }, { capture: true });
  A.quand(maj); A.demarrer((id) => { if (B.ecran() !== 'accueil') { attendu = id; if (B.ecran() === 'fin') B.accueil(); return; } document.querySelectorAll('.voile').forEach((n) => n.remove()); voir(id); });
}
export const rafraichir = () => { if (B && A.disponible()) A.rafraichir(); };
