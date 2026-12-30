import './anciens.js';
import { ANIMAUX, ARC, LUNE, OUVERTURES, ouvertureDe } from './regles.js';
import { doigts, heure } from './doigts.js';
import { preparerTout } from './ciel.js';
import { Fond, image, imagesVides, poserTemoins } from './fond.js';
import * as Mesure from './mesure.js';
import { Scene, chargerIndex, chargerFamille, dessinerAnimal, modeler, ombrePortee, etatNeutre, borne, garderSeulement, prechauffer } from './rendu.js';
import { nomPerso, persoDe } from './persos.js';
import * as D from './donnees.js';
import { S, sauver } from './donnees.js';
import * as Son from './audio.js';
import * as B from './boutique.js';
import * as V from './pubs.js';
import * as Portail from './portail.js';
import * as C from './classement.js';
import * as Glisse from './partie.js';
import * as Pichenette from './pichenette/partie.js';
import * as F from './face.js';
import * as Film from './film.js';
import { T, choisirLangue, langue, mots, LANGUES, asie, police, signe } from './textes.js';
import * as Avis from './avis.js';
import * as Amis from './amisvue.js';
import { I } from './icones.js';
import { LEGENDES, butDe, chargerLegende, dessinerBloc, dessinerLibre } from './legendes.js';
import { ancien, coder, decoder, nouvelleGraine } from './code.js';
import { CADRES, FESTIFS, VEDETTES, cadreDe, combien, duJour, enOr, festif, hote, legendaireDemain, nomDe, prises, vedette } from './vedettes.js';

const $ = (q, r = document) => r.querySelector(q), ui = $('#ui'), app = $('#app');
const echappe = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
let scene, fond, ecran = 'accueil', derniere = null, acces = 0, troupe = null, duel = null;
const MODULES = { glisse: Glisse, pichenette: Pichenette }, gesteDe = (mode) => (mode === 'solo' || mode === 'potes' ? S.geste : 'glisse'); let J = Glisse;
function prendre(g) { if (J === MODULES[g]) return; J.oublier(); J = MODULES[g]; }

function noeud(html) { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild; }
let geste = { t: -9e9 };      // le dernier bouton touché : un double toucher ferme une fenêtre, il n'appuie pas aussi sur ce qui était caché dessous
function actions(el, table) { el.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b || !el.contains(b)) return; const g = { a: b.dataset.a, t: e.timeStamp || performance.now(), x: e.clientX, y: e.clientY }; if (e.detail && g.a !== geste.a && g.t - geste.t < 400 && Math.hypot(g.x - geste.x, g.y - geste.y) < 40) return; geste = g; Son.reveiller(); const f = table[b.dataset.a]; if (f) { Son.jouer('touche', { r: ['retour', 'fermer'].includes(b.dataset.a) ? .8 : 1 }); Son.vibrer(0); f(b.dataset.v, b); } }); return el; }
const bouton = (a, txt, cl = '', icone = '', v = '') => `<button class="feutre bt ${cl}" data-a="${a}" data-v="${v}"${txt ? '' : ` aria-label="${T[a]}"`}><span>${icone}${txt}</span></button>`;
const rond = (a, icone, dire) => `<button class="rondBt" data-a="${a}" aria-label="${dire}">${icone}</button>`;
function toast(t, cl = '', ms = 2600) { for (const x of $('#toasts').children) if (x.textContent === t) x.remove();      // jamais deux fois la même étiquette
  const n = noeud(`<div class="toast ${cl}">${echappe(t)}</div>`); $('#toasts').append(n); setTimeout(() => n.remove(), ms); requestAnimationFrame(placerMots); return n; }
function placerMots() { const b = $('.voile') ? null : $('.panneau') ? $('.ficheA .piedA') : ecran === 'accueil' ? $('.nav') : ecran === 'fin' ? $('.basB') : null; $('#toasts').style.bottom = b ? app.getBoundingClientRect().bottom - b.getBoundingClientRect().top + 6 + 'px' : ''; }      // jamais sur les boutons de l'accueil ni de l'écran de fin, ni sur le champ d'une discussion
function voile(html, table, cl = '') { const n = actions(noeud(`<div class="voile ${cl}"><div class="boite" role="dialog" aria-modal="true"><div class="dedans">${html}</div></div></div>`), table); $('#toasts .garderQ')?.remove(); ui.append(n); return n; }
const fermerVoiles = () => ui.querySelectorAll('.voile').forEach((v) => v.remove());
function demander(titre, oui, faire, cl = 'vert') { const v = voile(`<h2>${echappe(titre)}</h2><div class="boutons">${bouton('oui', oui, cl)}${bouton('retour', T.annuler, 'clair petit')}</div>`, { oui: () => { v.remove(); faire(); }, retour: () => v.remove() }), des = performance.now() + 450; v.addEventListener('click', (e) => { if (e.detail && performance.now() < des) { e.stopPropagation(); e.preventDefault(); } }, true); return v; }      // un double toucher sur un prix ne répond pas à la question qui vient de s'ouvrir dessous
const nomDon = (id) => T.tenue[id] || T.carte[id] || T.skin[id] || T.kit[id] || T.qui[id]?.[1] || id;
const apercuDon = (id) => { const k = D.KITS.find((x) => x.id === id), l = k ? { f: 'copains', t: k.t, c: k.c } : D.TENUES.some((x) => x.id === id) ? { f: id } : D.SKINS.some((x) => x.id === id) ? { f: 'copains', s: id } : null; return l ? `<canvas data-animal="1" data-look='${JSON.stringify(l)}' data-humeur="joie" data-taille="1.2"></canvas>` : D.CARTES.some((x) => x.id === id) ? `<i class="mondeDon" style="background-image:url(assets/cartes/${id}_vignette.webp)"></i>` : I.cadeau; };
const tours = new Map();
function tour(rang, tenue, e) {
  const cle = rang + JSON.stringify(tenue) + e.humeur; if (tours.has(cle)) return tours.get(cle); const n = 96, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }); g.translate(n / 2, n / 2); dessinerAnimal(g, rang, tenue, n / 2.6, e);
  const D = g.getImageData(0, 0, n, n).data; let a = n, b = n, q = 0, r = 0; for (let i = 3, k = 0; i < D.length; i += 4, k++) if (D[i] > 40) { const x = k % n, y = (k / n) | 0; if (x < a) a = x; if (x > q) q = x; if (y < b) b = y; if (y > r) r = y; }
  const t = q ? [a, b, q + 1, r + 1].map((v) => (v - n / 2) / (n / 2.6)) : [-.4, -.4, .4, .4]; tours.set(cle, t); return t;
}
async function portrait(c, rang, tenue, { taille = 1.45, dy = 0, humeur = 'calme', ombre = '', dort = false } = {}) {
  const t0 = performance.now(); await chargerFamille(rang, tenue); if (performance.now() - t0 > 90) c.animate?.([{ transform: 'scale(.82)' }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2, 1.7, .4, 1)' }); const d = Math.min(2.5, devicePixelRatio || 1), w = c.clientWidth || 60, h = c.clientHeight || 60, e = { ...etatNeutre(), humeur, dort, bouche: humeur === 'joie' ? .8 : 0 };      // la taille de la place, pas celle de l'animation en cours
  const [a, b, q, r] = tour(rang, tenue, e), W = w * .95, H = h * .95, s = Math.min(Math.min(w, h) / taille, W / (q - a), H / (r - b)), x = borne(0, -W / 2 - a * s, W / 2 - q * s), y = borne(dy * h, -H / 2 - b * s, H / 2 - r * s);      // chapeau, pompon et queue restent entiers
  c.width = w * d; c.height = h * d; const g = c.getContext('2d'); g.scale(d, d); g.translate(w / 2 + x, h / 2 + y); dessinerAnimal(g, rang, tenue, s, e);
  if (ombre) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = ombre; g.fillRect(0, 0, c.width, c.height); }
}
async function creature(c, carte) { const nom = LEGENDES[carte][0], l = D.legendeDe(carte, S.geste), k = Math.min(2.5, devicePixelRatio || 1); await chargerLegende(carte); const w = c.clientWidth || 80; c.width = c.height = w * k; const g = c.getContext('2d'); g.scale(k, k); g.translate(w / 2, w / 2); if (l.etoiles) dessinerLibre(g, nom, w * .585, null, 5); else dessinerBloc(g, nom, w, { part: Math.min(1, l.best / butDe(carte, 0, S.geste)), t: 2 }); }
let dessins = Promise.resolve();      // les portraits en cours : on ne vide jamais la mémoire sous leurs yeux
function portraits(racine) {
  const L = [];
  racine.querySelectorAll('canvas[data-legende]').forEach((c) => L.push(creature(c, c.dataset.legende)));
  racine.querySelectorAll('canvas[data-animal]').forEach((c) => L.push(portrait(c, +c.dataset.animal, c.dataset.look ? JSON.parse(c.dataset.look) : c.dataset.tenue || D.tenueDe(), { taille: +c.dataset.taille || 1.45, dy: +c.dataset.dy || 0, humeur: c.dataset.humeur || 'calme', ombre: c.dataset.ombre, dort: !!c.dataset.dort })));
  racine.querySelectorAll('canvas[data-groupe]').forEach((c) => L.push(groupe(c, JSON.parse(c.dataset.groupe), c.dataset.humeur)));
  if (L.length) dessins = Promise.allSettled([dessins, ...L]).then(() => {});
}
const POSES5 = [[4, .5, .375, .49], [3, .235, .615, .41], [2, .765, .615, .385], [1, .385, .80, .31], [0, .635, .815, .285]], POSES3 = [[2, .74, .57, .60], [1, .27, .59, .56], [0, .50, .69, .46]];
const POSES_DE = { savane: [[4, .5, .345, .52], [3, .225, .600, .40], [2, .755, .610, .395], [0, .385, .815, .315], [1, .625, .825, .30]], gourmands: [[4, .5, .418, .50], [3, .225, .655, .375], [2, .775, .655, .370], [0, .395, .815, .31], [1, .625, .825, .30]], foret: [[4, .5, .33, .555], [2, .23, .60, .37], [3, .65, .60, .37], [0, .31, .82, .287], [1, .61, .82, .30]], stars: [[4, .5, .315, .56], [3, .22, .60, .42], [2, .765, .60, .40], [0, .665, .80, .31], [1, .285, .815, .34]] };      // le capybara se tient plus haut, la loutre passe devant l'axolotl : on voit les cinq visages et le cœur
const POSES_LARGE = [[2, .665, .565, .52], [1, .325, .585, .49], [0, .50, .70, .44]], LARGES = new Set(['stetson', 'hautdeforme', 'limier', 'paille', 'casque', 'bonnetnoel', 'toque']);      // coussinets, pompon, toque : le cadre respire
async function groupe(c, tenue, humeur = 'calme') {
  const L = tenue.petit ? (LARGES.has(tenue.t) ? POSES_LARGE : POSES3) : POSES_DE[tenue.f] || POSES5, t = { ...D.tenueDe(), ...tenue }, de = (r) => (r === 4 && tenue.nuit ? { ...t, s: tenue.nuit } : t); await Promise.all(L.map(([r]) => chargerFamille(r, de(r)))); const k = Math.min(2.5, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight; if (!w) return; c.width = w * k; c.height = h * k; const g = c.getContext('2d'); g.scale(k, k);
  const q = t.t ? .88 : 1; for (const [r, x, y, d] of L) { g.save(); g.translate(w * x, h * (y + (1 - q) * .42)); dessinerAnimal(g, r, de(r), h * d * q, { ...etatNeutre(), humeur, bouche: humeur === 'joie' ? .8 : 0, bras: humeur === 'joie' ? .6 : .1 }); g.restore(); }
}
const duree = (s) => { const [h, m, d] = { ja: ['時間', '分', '秒'], ko: ['시간', '분', '초'] }[langue] || [' h', ' min', ' s']; return s >= 3600 ? `${Math.floor(s / 3600)}${h} ${Math.floor(s % 3600 / 60)}${m}` : s >= 60 ? `${Math.floor(s / 60)}${m} ${Math.floor(s % 60)}${d}` : `${Math.floor(s)}${d}`; };
const enPieces = (n) => `${nb(n)}${{ ja: '', ko: '\u00a0' }[langue] ?? ' '}${T.pieces}`;
const jauge = (k) => `<div class="jauge">${k > 0 ? `<i style="width:${Math.min(100, k * 100)}%"></i>` : ''}</div>`, nb = (x) => String(x).replace(/\B(?=(\d{3})+$)/g, langue === 'en' || asie() ? ',' : langue === 'fr' ? '\u00a0' : '.');
const etoiles = (n) => `<span class="etoiles">${[0, 1, 2].map((i) => i < n ? I.etoile : I.etoile.replace('"et"', '"et non"')).join('')}</span>`;
const valeurDe = (n) => { const e = B.environ(n); return e ? `<p class="note environ">${I.piece}${nb(n)} ≈ ${e}</p>` : ''; };      // ce que valent n pièces en vraie monnaie
const objetEnvie = (id) => D.CARTES.some((c) => c.id === id) ? `<span class="mondeDon" style="background-image:url(assets/cartes/${id}_vignette.webp)"></span>` : apercuDon(id);
const filEnvie = (e, avant = e?.n) => e ? `<button class="envie ${e.pret ? 'pret' : ''}" data-a="envie" aria-label="${nomDon(e.id)} ${Math.min(e.n, e.a)}/${e.a}"><i><s style="--de:${borne(avant / e.a, 0, 1)};--k:${Math.min(1, e.n / e.a)}"></s></i><b>${objetEnvie(e.id)}</b></button>` : '';
const objetDe = (id) => [...D.CARTES, ...D.TENUES, ...D.SKINS, ...D.KITS].find((x) => x.id === id);
function ouvrirEnvie(e, fait) {
  const a = objetDe(e.id); if (a && D.possede(a)) return $('.bilan .envie')?.remove();      // acquis entre-temps par un autre chemin
  const x = e.bourse && !e.pret && objetDe(e.id); if (x && (D.videosPour(x) > 0 || (x.produit && B.prixDe(x)))) { const va = () => fait(D.CARTES.includes(x) ? 'carte' : 'troupe'); return garder(x, () => { if (ecran !== 'fin') return boutiqueNeuve({ n: 0, article: true }); porterGagne(x); Son.jouer('achat'); toast(T.achatOk); va(); }, va); }
  if (!e.pret) { toast(e.bourse ? T.pasAssez(nb(e.a - e.n)) : mots(J.P?.geste || S.geste).palierSuivant(e.a - e.n)); return; }
  const monde = D.CARTES.some((c) => c.id === e.id), v = voile(`<h2>${nomDon(e.id)}</h2><div class="grandRare"${monde ? ` style="background:url(assets/cartes/${e.id}_vignette.webp) center / cover"` : ''}>${monde ? '' : objetEnvie(e.id)}</div>${valeurDe(e.a)}<div class="boutons">${bouton('oui', nb(e.a), 'vert', I.piece)}${bouton('retour', T.annuler, 'clair petit')}</div>`, { retour: () => v.remove(), oui: () => { v.remove(); const quoi = D.ouvrirEnvie(e); if (quoi) { Son.jouer('achat'); fait(quoi); } } }); portraits(v);
}
const prixDe = (x) => (Portail.actif || !x.produit ? '' : B.prixDe(x) || (B.pretes() ? '' : '…'));      // vide : il ne se vend pas ici, ou pas encore
const mini = (x) => D.CARTES.includes(x) ? `<i style="background-image:url(assets/cartes/${x.id}_vignette.webp)"></i>` : apercuDon(x.id);
const TROUPES = { tenues: (x) => ({ f: x.id, s: '', t: '', y: '', c: '' }), skins: (x) => ({ petit: 1, s: x.id === 'nature' ? '' : x.id, t: '', y: '', c: '' }), kits: (x) => ({ petit: 1, t: x.t, y: x.y, c: x.c }) }, rayonDe = (x) => (D.CARTES.includes(x) ? 'cartes' : D.TENUES.includes(x) ? 'tenues' : D.SKINS.includes(x) ? 'skins' : 'kits');
const enImage = (x, h = 'joie') => { const r = rayonDe(x); return r === 'cartes' ? `<div class="im" style="background-image:url(assets/cartes/${x.id}_vignette.webp)"></div>` : `<div class="im fondLaine"><canvas data-groupe='${JSON.stringify(TROUPES[r](x))}' data-humeur="${h}"></canvas></div>`; };
const coffretIci = (x) => { const p = !Portail.actif && D.COFFRET.contenu.includes(x.id) && !(D.TENUES.includes(x) && $('.panneau')) && D.coffretUtile() && B.prixDe(D.COFFRET); return p ? `<button class="lien" data-a="coffret">${T.coffret} · ${p}</button>` : ''; };
function garder(x, gagne, prete) {
  const offert = !DEFI && ecran === 'accueil' && D.essaiOffert(x), n = D.videosPour(x), vues = D.videosVues(x), pub = V.active() && n > 0 && D.videosRestantes('pret') > 0, prix = prixDe(x), manque = x.pieces - S.pieces;
  const P = `${I.piece}${nb(x.pieces)}`, voies = [prix && ['payer', prix, 'vert'], ['pieces', P, prix ? 'clair' : 'vert'], !offert && (pub || (vues && V.active())) && ['voir', `${T.pub} ${vues}/${n}`, `clair${!pub ? ' demain' : vues ? '' : ' siVideo'}`, I.video]].filter(Boolean), une = offert ? '' : voies.shift(), bt = ([a, t, c, i = ''], q = '') => bouton(a, t, q ? `${c.replace('vert', 'clair')} petit` : c, i);
  const v = voile(`<h2>${nomDon(x.id)}</h2>${enImage(x).replace('class="im', 'class="im grandeIm')}${S.pret?.id === x.id && S.pret.reste > 0 ? `<p>${T.videoPret(S.pret.reste)}</p>` : ''}<div class="boutons">${offert ? `${bouton('essayer', T.essayer, 'vert')}<p class="note duPret">${T.videoPret(D.PRET)}</p>` : bt(une)}${voies.length ? `<div class="voiesG">${voies.map((q) => bt(q, 1)).join('')}</div>` : ''}${pub && !offert ? `<p class="note siVideo">${offreDe(n - vues)}</p>` : ''}${bouton('retour', T.nonMerci, 'clair petit')}</div>${coffretIci(x)}`, { retour: () => v.remove(), coffret: () => { v.remove(); boutique('tenues'); },
    essayer: async () => { v.remove(); const w = noeud('<div class="voile rideau"></div>'), avant = habits(); ui.append(w); D.essayer(x); apercuMonde = ''; await Promise.race([rhabiller(avant), attendre(2500)]).catch(() => {}); w.remove(); if (ecran !== 'accueil') return; $('.panneau')?.remove(); lancer('solo'); },      // le monde ou la famille arrive derrière un rideau : on y est dès la première image
    payer: (_, b) => payerEuros(x, b, () => { v.remove(); gagne(); }),
    pieces: () => { if (manque > 0) { payerPieces(x, nomDon(x.id), gagne, null, () => v.remove()); return; } v.remove(); payerPieces(x, nomDon(x.id), gagne); },
    voir: async () => { if (!D.videosRestantes('pret')) return toast(T.chatDemain); if (!V.prete()) return relancerPub(); if (await voirVideo(plusUne(x))) avancer(v, x, gagne, prete); else v.remove(); } }, 'chatV gardeV'); if (prix === '…') v.prix = () => { if (prixDe(x) === '…' || $('[data-a=payer]', v)?.disabled || V.enVideo() || [...ui.querySelectorAll('.voile')].at(-1) !== v) return; v.remove(); garder(x, gagne, prete); }; portraits(v); majVideo(); if (pub && !V.prete()) V.auRepos(repos, true); return v;      // ouverte avant la réponse du magasin : elle se refait avec le vrai prix, ou sans
}
function feter() { const c = noeud('<div class="eclair"></div>'); ui.append(c); setTimeout(() => c.remove(), 420); Son.jouer('libre', { v: .8 }); Son.vibrer(2); scene.confettis(); }
const butIci = (carte, l, g) => (g === 'pichenette' && l.etoiles && l.best < butDe(carte, 0, g) ? butDe(carte, 0, g) : butDe(carte, l.etoiles, g));
function prochain(carte = S.carte, score = 0, g = S.geste) {
  const l = D.legendeDe(carte, g), n = butIci(carte, l, g), nom = LEGENDES[carte][0], best = Math.max(l.best, score), best0 = Math.max(D.statsDe(null, g).best, score);
  return [n && { n, best: Math.min(best, n - 1), qui: l.etoiles ? '' : T.qui[nom][0], txt: l.etoiles ? T.objRetrouver(T.qui[nom][0]) : T.objectif(T.qui[nom][0]) }, ...[[ARC, T.objArc, T.arcMot], [LUNE, T.objLune, T.luneMot]].map(([k, txt, mot]) => best0 < k && { n: k, best: best0, txt, mot })].filter(Boolean).sort((a, b) => a.n - b.n)[0] || { n: best0 + 1, best: best0, txt: T.objRecord, record: true };
}

const quitterDuo = () => { if (F.F) { F.fermer(scene); palier(flux.n); } };
let apercuMonde = ''; const ici = () => apercuMonde || S.carte;
function prixMonde(neuf) {
  const offert = D.essaiOffert(neuf), filme = !offert && videoPossible(neuf), prixEuros = neuf.produit && B.prixDe(neuf);
  return offert || filme ? `${bouton(offert ? 'essayer' : 'video', T.essayer, 'enorme vert prixMonde', offert ? '' : I.video)}<div class="objectif deuxPrix">${prixEuros ? `<button data-a="payer">${prixEuros}</button>` : ''}<button data-a="debloquer">${I.piece}${nb(neuf.pieces)}</button></div>`
    : `${bouton('debloquer', nb(neuf.pieces), 'enorme vert prixMonde', I.cadenas + I.piece)}<div class="objectif">${prixEuros ? `<button data-a="payer">${T.ou} ${prixEuros}</button>` : `<span>${T.qui[LEGENDES[neuf.id][0]][1]}</span>`}</div>`;
}
function majMonde() { const x = apercuMonde && ecran === 'accueil' && D.CARTES.find((c) => c.id === apercuMonde), q = x && $('.accueil .prixMonde'); if (!q || q.dataset.a !== 'debloquer' || !videoPossible(x)) return; q.nextElementSibling.remove(); q.insertAdjacentHTML('beforebegin', prixMonde(x)); q.remove(); }
function revenir() { if (!apercuMonde) return; apercuMonde = ''; if (ecran === 'accueil') Son.menu(S.carte); chargerCarte().catch(() => {}); }
async function chezSoi(puis, ms = 1500) { const la = ecran; revenir(); if (scene.idCarte !== S.carte || enCharge) { await Promise.race([enRoute.catch(() => {}), attendre(ms)]); if (ecran !== la) return; } puis(); }
const surMonde = (x) => (f) => (v, b) => { if (ici() === x?.id) return f(v, b); enRoute.then(() => setTimeout(() => { if (ecran === 'accueil' && !$('.panneau, .voile')) $(`.accueil [data-a=${b.dataset.a}]`)?.click(); }, 60)); };
const fondu = { n: 0, du: null, k: null };
const copierMonde = () => new Promise((ok) => { fondu.du = ok; setTimeout(() => { if (fondu.du === ok) fondu.du = null; ok(); }, 90); });
function poserCopie() {
  const ok = fondu.du, c = fond.c, k = fondu.k || (fondu.k = document.createElement('canvas')), q = Math.min(1, 1100 / c.height); fondu.du = null;
  try { fond.g.envoyer?.(); k.getAnimations?.().forEach((a) => a.cancel()); k.width = Math.round(c.width * q); k.height = Math.round(c.height * q); k.getContext('2d').drawImage(c, 0, 0, k.width, k.height); k.className = 'copieMonde'; c.after(k); } catch {} ok();
}
function effacerMonde() {
  const k = fondu.k, n = fondu.n, fini = () => { if (n === fondu.n) { k.remove(); k.width = k.height = 0; } }; if (!k?.isConnected) return; const a = ecran === 'accueil' && k.animate?.({ opacity: [1, 0] }, { duration: 240, easing: 'ease-out', fill: 'forwards' });
  if (a) a.finished.then(fini, () => {}); else fini();
}
async function defiler(s) {
  const L = D.CARTES, x = L[(L.findIndex((c) => c.id === ici()) + s + L.length) % L.length]; if (D.porte(x)) { apercuMonde = ''; S.carte = x.id; sauver(); } else apercuMonde = x.id;
  Son.jouer('zip'); Son.vibrer(0); const n = $('.mondes b'); if (n) n.textContent = T.carte[x.id]; const moi = ++fondu.n; await chargerCarte(copierMonde).catch(() => {}); if (ecran === 'accueil' && ici() === x.id && !$('.panneau, .voile')) accueil(); if (moi === fondu.n) effacerMonde();
}
let jourVu = '', pasVu = 9;      // le jour affiché sur l'accueil ; jusqu'où il s'était ouvert la dernière fois (`D.pas`)
const leBut = (plus = '') => { const j = D.cumul('parties') > 1 && duJour(), w = j && !j.pris && vedette(j.id), n = D.statsDe(null, S.geste).best; if (w) return `<button class="objectif duJour" data-a="trophees"${plus}>${n ? `<u>${I.couronne}${n}</u>` : ''}<canvas data-animal="${w.rang}" data-look='${JSON.stringify(w.look)}' data-humeur="joie" data-taille="1.25"></canvas><span>${T.aujourdhui(nomDe(w))}</span></button>`; const b = prochain(ici()); return `<button class="objectif" data-a="creatures"${plus}>${n ? `<u>${I.couronne}${n}</u>` : ''}${b.record && n ? `<span>${T.objRecord}</span>` : `<span>${b.txt}</span>${n ? '' : jauge(b.best / b.n)}<em>${b.n}</em>`}</button>`; };      // le record et le but du mode choisi
const choixGeste = (g, plus = '') => `<div class="gestes"${plus}>${D.GESTES.map((x) => `<button data-a="geste" data-v="${x}" class="${x === g ? 'actif' : ''}" aria-pressed="${x === g}">${I[x]}<span>${T.gestes[x]}</span></button>`).join('')}</div>`;
function changerGeste(g) {
  if (g !== S.geste) { S.geste = g; sauver(); prendre(g); repeterMonde(); for (const b of ui.querySelectorAll('.gestes button')) { const oui = b.dataset.v === g; b.classList.toggle('actif', oui); b.setAttribute('aria-pressed', oui); } const o = $('.accueil button.objectif'); if (o) { const x = noeud(leBut()); o.replaceWith(x); portraits(x); } }
  montrerGeste();
}
function accueil() {
  quitterDuo(); if (ecran === 'fin') $('#toasts').innerHTML = ''; ecran = 'accueil'; J.oublier(); prendre(S.geste); demo = null; Film.oublier(); if (flux.n < 2) Film.preparer(scene, fond); duel = null; ui.innerHTML = $('#derriere').innerHTML = ''; acces = 0; jourVu = D.jourISO(); scene.mesurer(); scene.vider(); fond.agite = 0; Son.cran(0); Son.menu(ici()); C.renvoyer(jourVu);
  const paye = D.envie(true), env = paye?.pret && D.CARTES.some((c) => c.id === paye.id) ? paye : D.envie(), d = D.defiDuJour(), neuf = D.CARTES.find((c) => c.id === apercuMonde), surLui = surMonde(neuf), appel = Amis.neuf() ? 'amis' : D.cumul('parties') > 2 && !d.best && (d.dernier ? Date.now() - Date.parse(d.dernier) < 8 * 864e5 : !S.albumNeuf.length) ? 'defi' : S.albumNeuf.length ? 'album' : '', point = (q) => appel === q ? '<b class="point"> </b>' : '';
  const pas = D.pas(), vu = pasVu, des = (k) => (pas < k ? ' data-pas="attend"' : vu < k ? ' data-pas="arrive"' : ''); pasVu = pas;
  const n = actions(noeud(`<div class="accueil">
    <div class="barre"><div class="bourse"${des(2)}><button class="pastille" data-a="bourses" aria-label="${nb(S.pieces)} · ${T.bourses}">${I.piece}<span>${nb(S.pieces)}</span>${sansPaquets() ? '' : '<i class="plus" aria-hidden="true">+</i>'}</button>${env?.pret && D.cumul('parties') > 1 ? filEnvie(env) : ''}</div>${Amis.disponible() && (pas > 2 || Amis.neuf()) ? `<button class="rondBt" data-a="amis" aria-label="${Amis.mesAmis()}"><canvas ${avatar(S.amis?.avatar || '0copains')} data-taille="1.16" data-dy=".08"></canvas>${point('amis')}</button>` : ''}${rond('reglages', I.roue, T.reglages)}</div>
    <img class="titre" src="assets/ui/titre.webp" alt="Koalaska">
    <div class="bas">
      <div class="mondes"${des(1)}><button data-a="monde" data-v="-1" aria-label="${T.mondeAvant}">${I.retour}</button><b>${T.carte[ici()]}</b><button data-a="monde" data-v="1" aria-label="${T.mondeApres}">${I.retour}</button></div>
      ${choixGeste(S.geste, des(3))}
      ${neuf ? prixMonde(neuf)
        : `<button class="jouer" data-a="jouer" aria-label="${T.jouer}"><img src="assets/ui/jouer_${langue}.webp" alt=""></button>
      ${leBut(des(1))}`}
      <nav class="nav">
        <button data-a="boutique"${des(2)}>${I.sac}${T.boutique}</button>
        <button data-a="defi"${des(2)}><span class="vue">${I.jour}<i>${new Date().getDate()}</i></span>${T.defiCourt}${point('defi')}</button>
        <button data-a="duel"${des(3)}><span class="vue">${I.potes}</span>${T.duel}</button>
        <button data-a="trophees"${des(1)}><span class="vue">${I.album}</span>${T.trophees}${point('album')}</button>
      </nav></div></div>`), {
    jouer: () => apresPub($('.accueil'), () => chezSoi(() => lancer('solo'))), defi: () => apresPub($('.accueil'), () => chezSoi(() => lancer('defi', null, undefined, 0, S.geste !== 'glisse' && S.tuto > 0))), reglages, boutique: () => boutique('tenues'), bourses: () => boutique('bourses'), duel: face, amis: () => Amis.ouvrir(), trophees: () => trophees('album'), creatures: () => trophees('creatures'), monde: (v) => defiler(+v), geste: changerGeste,
    debloquer: surLui(() => payerPieces(neuf, T.carte[neuf.id], () => gagnerMonde(neuf), () => { apercuMonde = ''; if (ecran === 'accueil') accueil(); })), payer: surLui((v, b) => payerEuros(neuf, b, () => gagnerMonde(neuf))),
    essayer: surLui(() => { D.essayer(neuf); apercuMonde = ''; chezSoi(() => lancer('solo'), 3000); }), video: surLui(() => proposerVideo(neuf, () => gagnerMonde(neuf), () => { apercuMonde = ''; if (ecran === 'accueil') accueil(); })),
    envie: () => ouvrirEnvie(env, async (quoi) => { if (quoi === 'carte') Son.menu(S.carte); await (quoi === 'carte' ? chargerCarte() : chargerTroupe()).catch(() => {}); if (ecran !== 'accueil') return; accueil(); feter(); }),
  });
  ui.append(n); portraits(n); Amis.accueil(); fond.nu = false; V.auRepos(repos, false); annoncer(); if ($('#toasts').firstChild) placerMots();
  Avis.demander(() => ecran === 'accueil' && !document.querySelector('.voile, .panneau'));
}
function gagnerMonde(x) { if (ecran !== 'accueil' || ici() !== x.id || $('.panneau')) return boutiqueNeuve({ n: 0, article: true }); apercuMonde = ''; S.carte = x.id; sauver(); accueil(); feter(); toast(T.achatOk); }

const DEFI = window.ICEBERG_DEFI || null;
let finiesDefi = 0; const codeRecu = () => encodeURIComponent(new URLSearchParams(location.search).get('d') || ''); const lienJeu = (gagne) => (++finiesDefi < 2 && !gagne ? (DEFI.magasin && /android|iphone|ipad/i.test(navigator.userAgent) ? `<span class="jeuComplet"><a href="iceberg://${codeRecu() ? 'd/' + codeRecu() : 'jouer'}">${T.dejaJeu}</a></span>` : '') : DEFI.magasin ? `<a class="jeuComplet" href="${DEFI.magasin}" target="_blank" rel="noopener">${I.cadeau}${T.jeuComplet}</a>` : `<span class="jeuComplet">${T.bientot}</span>`);

let ouverte = '';
function graineNeuve(parties) { let g, o, n = 0; do { g = nouvelleGraine(); o = ouvertureDe(g); } while ((OUVERTURES.premieres[parties] ? o !== OUVERTURES.premieres[parties] : o === ouverte) && n++ < 200); ouverte = o; return g; }
function lancer(mode = 'solo', joueur = null, graine, cible = 0, invite = false) {
  const g = gesteDe(mode), glisse = g === 'glisse'; revenir(); prendre(g);
  quitterDuo(); fermerVoiles(); for (const n of [...ui.children]) if (n.className !== 'tenu') n.remove(); $('#toasts').innerHTML = ''; ecran = 'jeu'; app.className = glisse ? '' : 'pich'; scene.mesurer(); const s = D.statsDe(joueur, g);
  if (graine === undefined || graine === null) graine = mode === 'defi' ? D.graineDuJour() : glisse ? graineNeuve(s.parties - s.avant) : nouvelleGraine(); const best = mode === 'defi' ? D.defiDuJour().best : mode === 'duel' || mode === 'code' ? 0 : s.best;
  const l = D.legendeDe(S.carte, g), but = butIci(S.carte, l, g), perche = glisse && (mode === 'solo' || mode === 'potes') ? chezLui(joueur).reste : null;
  const P = J.lancer(mode, { joueur, graine, cible, best, record: mode === 'duel' ? 0 : s.best, troupe, invite, perche, bloc: but ? { n: but, nom: LEGENDES[S.carte][0], libre: l.etoiles > 0 } : null }); P.geste = g; P.revue = l.etoiles > 0 && but === butDe(S.carte, 0, g);
  ui.append(actions(noeud(`<div class="hud">${rond('pause', I.pause, T.pause)}</div>`), { pause })); $('#derriere').innerHTML = `<div class="score"${P.hote ? ' style="opacity:0"' : ''}>0</div>`;      // toute première leçon : le compteur n'apparaît qu'avec le premier doudou, rien ne cache celui qui attend
  if (P.attend && glisse) outils.main(true, invite ? cible : 0); else if (!glisse && invite && cible) montrerCible(cible); Film.commencer(); return P;
}
const chezLui = (joueur) => D.profil(joueur) || S;
function montrerCible(n) { const v = noeud(`<div class="cible"><b>${I.couronne}${n}</b></div>`); if (champion?.n === n) { v.classList.add('tirage'); v.prepend(champion.c); } else { const s = $('.score'); if (s) s.style.visibility = 'hidden'; } ui.append(v); }      // à la place du « 0 » : rien ne cache la tour
let rivale = null; const contre = (graine, n) => (rivale && rivale.n === n && rivale.graine === graine ? rivale : null);      // l'ami dont on relève le défi
const dorer = (e, n, but) => { e.dataset.n = n; e.style.setProperty('--or', but ? n > but ? 1.2 : Math.min(.90, n / but * .90) : 0); };
function face() { if (ecran !== 'face') chezSoi(ouvrirFace); }
function passer() { const v = voile(`<h2>${T.passer}</h2><img class="qr" src="assets/ui/qr.webp" alt=""><div class="boutons">${bouton('retour', T.fermer, 'clair petit')}</div>`, { retour: () => v.remove() }, 'passer'); }
function ouvrirFace() { fermerVoiles(); $('#toasts').innerHTML = ''; J.oublier(); Film.oublier(); ecran = 'face'; F.ouvrir({ scene, fond, troupe, charger: outils.charger, quitter: accueil, passer: DEFI || Portail.actif ? null : passer }); palier(fluxDuo.n = Math.max(flux.n, fluxDuo.n), fluxDuo); }
const outils = {
  score(n) { const s = $('.score'); if (!s) return; s.style.opacity = ''; if (n === 1) { $('.cible')?.remove(); s.style.visibility = ''; } const a = J.P?.suite?.score; if (a) s.innerHTML = `${a}<em>+${n - a}</em>`; else { s.textContent = n; dorer(s, n, J.P?.but); } s.animate?.([{ transform: 'translateX(-50%) scale(1)' }, { transform: `translateX(-50%) scale(${s.classList.contains('or') ? 1.30 : 1.16})`, offset: .3 }, { transform: 'translateX(-50%) scale(1)' }], { duration: 200, easing: 'ease-out' }); },
  guider(a, k = 1) { const K = $('.glisse.touches:not(.cote *)'); if (K) { K.style.opacity = k; [...K.children].forEach((q, i) => q.classList.toggle('bas', a !== null && (i ? a > .25 : a < -.25))); return; } const n = $('.glisse:not(.cote *) svg'); if (n) n.parentNode.style.opacity = k; if (n && a === null) n.style.animation = n.style.transform = ''; else if (n) { n.style.animation = 'none'; n.style.transform = `translateX(${(a * 24).toFixed(2)}cqw) rotate(${(a * 10).toFixed(1)}deg)`; } },
  main(oui, cible = 0) { $('.glisse')?.remove(); $('.cible')?.remove(); const s = $('.score'); if (s) s.style.visibility = ''; if (oui) ui.append(noeud(Portail.actif && matchMedia('(hover: hover) and (pointer: fine)').matches ? `<div class="glisse touches menees" aria-label="${T.glisse}"><kbd>←</kbd><kbd>→</kbd></div>` : `<div class="glisse" aria-label="${T.glisse}"><i></i>${I.geste}</div>`)); if (oui && cible) montrerCible(cible); },      // tout s'efface au premier geste
  laisserVoir(vignette, pause) { $('.colle')?.classList.toggle('discret', vignette); $('.hud .rondBt')?.classList.toggle('discret', pause); },      // un doudou passe derrière : ils s'effacent un instant
  palier() { $('.score')?.animate?.([{ transform: 'translateX(-50%) scale(1)' }, { transform: 'translateX(-50%) scale(1.4)', color: '#ffd84a', offset: .3 }, { transform: 'translateX(-50%) scale(1)' }], { duration: 600, easing: 'cubic-bezier(.3, 1.5, .5, 1)' }); }, record() { $('.score')?.classList.add('or'); },
  charger(rang, tenue) { chargerFamille(rang, tenue).then(() => setTimeout(() => prechauffer(rang, tenue, scene.amb, scene.pres), 120)).catch(() => {}); },
  vignette(v, neuf) { $('.colle')?.remove(); const n = noeud(`<div class="colle r${v.rare} c${cadreDe(v)} ${neuf ? 'neuf' : ''}"><canvas data-animal="${v.rang}" data-look='${JSON.stringify(v.look)}' data-humeur="joie" data-taille="1.25" data-dy=".06"></canvas></div>`); ui.append(n); portraits(n); setTimeout(() => n.remove(), 2000); },
  garder(P) { S.enCours = resume(P); sauver(); },      // à chaque géant : un téléphone qui plante ne fait plus perdre la partie
  libre() { if (J.P.revue) return D.legendeDe(J.P.carte).etoiles; const e = D.gagnerEtoile(J.P.carte); if (e === 1) J.P.nouvelle = true; return e; },
  perdu() { if (!J.P.suite) Film.basculer(J.P.recul ? .34 : 0); $('.hud')?.classList.add('part'); $('.score')?.classList.add('part'); $('.colle')?.remove(); $('.cible')?.remove(); if (J === Pichenette && !J.P.suite) setTimeout(eclat, 110); },
  prise() { if (!J.P.suite) setTimeout(() => { cliche.du = true; }); },      // Pichenette : la première image de la chute, juste après l'arrêt sur image, même sur un téléphone lent
  photo() { if (J.P.suite) return; setTimeout(() => { cliche.du = true; }); Son.jouer('photo', { v: .8 }); },      // Glisse choisit elle-même l'instant, celui où l'on voit la tour entière ; pas d'éclair blanc, il la cacherait. Entre deux images : le film doit savoir laquelle est la photo
  finir,
};
function pousser(o) { let n = $('.pousse'); if (!o) return n?.remove(); if (!n) ui.append(n = noeud(`<div class="pousse" aria-hidden="true">${I.geste}</div>`)); n.style.transform = `translate(${o.x.toFixed(1)}px, ${o.y.toFixed(1)}px)`; n.classList.toggle('gauche', o.s < 0); }
function eclat() { Son.jouer('photo', { v: .8 }); const e = noeud('<div class="eclair"></div>'); ui.append(e); setTimeout(() => e.remove(), 420); }
let photoTour = null, accuse = false, champion = null;      // champion : la photo du score à battre, celle qu'on tend avec le téléphone
function cliche() { const c = photoTour || (photoTour = document.createElement('canvas')), m = J.P?.tour, l = Math.min(scene.l, scene.h * .68), pied = scene.l / 2 + ((m?.X || 0) - scene.cam.x) * scene.s * scene.cam.z, x0 = borne(pied - l / 2, 0, scene.l - l), k = 720 / l; c.vue = { x: x0 / scene.l, w: l / scene.l }; const K = J.P?.coupable; c.coupable = K?.r ? { x: (K.x - c.vue.x) / c.vue.w, y: K.y, r: K.r / c.vue.w } : null; c.width = 720; c.height = Math.round(scene.h * k); const g = c.getContext('2d'); g.drawImage(fond.c, -x0 * k, 0, scene.l * k, c.height); g.drawImage(scene.c, -x0 * k, 0, scene.l * k, c.height); const dans = new Set(m?.L.map((q) => q.id)), L = m?.corps && [...m.corps.filter((q) => dans.has(q.id)), ...(J.P.reste ? [J.P.reste] : [])]; const y = L?.length ? Math.max(...L.map((q) => q.y)) + 1 : 0, R = [J.P?.ruban].find((f) => f && !f.passe && f.y > y - 1 && f.y < y + 3); c.haut = L?.length ? borne(scene.ecranY(R ? Math.max(y, R.y + .5) : y) / scene.h, 0, .9) : .3; const t = L?.length ? L.reduce((a, q) => (q.y > a.y ? q : a)) : null, X = t && scene.X(t.x) - x0; c.mer = J === Pichenette ? 0 : scene.ecranY(0) / scene.h; c.penche = c.mer && Math.sign(J.P.recul.courbe); c.cx = t && l === scene.l ? borne(X / l + (l / 2 - X) / l * .35, .1, .9) : .5; }

function reprendreTour(P) {
  const avant = resume(P); if (!J.redresser()) return false; if (!Film.pret()) Film.oublier(); fermerVoiles(); for (const n of [...ui.children]) n.remove(); $('#toasts').innerHTML = ''; ecran = 'jeu'; Object.assign(P, { suite: { ...avant, rares: 0 }, prises: [], nouvelle: false }); const glisse = P.geste === 'glisse'; app.className = glisse ? '' : 'pich';
  ui.append(actions(noeud(`<div class="hud">${rond('pause', I.pause, T.pause)}</div>`), { pause })); $('#derriere').innerHTML = `<div class="score">${avant.score}</div>`; dorer($('.score'), avant.score, 0); if (glisse) outils.main(true); S.enCours = resume(P); sauver(); return true;
}
function resume(P) {
  const m = P.tour, st = m.stats, n = m.score, a = P.suite, r = { geste: P.geste, mode: P.mode, joueur: P.joueur, score: n, duree: P.duree, geants: st.geants, parfaits: st.parfaits, serie: st.serieMax, sauves: st.sauves, rates: st.rates, penche: Math.min(90, st.penche * 180 / Math.PI), carte: P.carte, jour: P.jour, rares: P.prises.length, pieces: D.gainDe(n, P.pieces, P.geste) };
  if (a) { for (const k of ['score', 'duree', 'geants', 'parfaits', 'sauves', 'rates', 'rares']) r[k] = Math.max(0, r[k] - a[k]); r.pieces = 2 * Math.max(0, r.pieces - a.pieces); r.suite = true; } return r;      // la tour relevée : seulement ce qu'on a fait depuis, et des pièces en double
}
function ranger(P) {
  S.enCours = null; if (!P || !P.tour.score) return; const r = resume(P), b = D.finDePartie(r, false), n = b.missions.length + b.succes.length + b.paliers.length;
  if (P.mode !== 'duel' && !P.joueur && !r.suite) { C.poster(r.score, P.geste === 'pichenette' ? 'pichenette' : '', b.record); if (P.mode === 'defi' && P.jour === D.jourISO() && r.score > P.best) C.poster(r.score, P.jour); }
  if (P.mode !== 'duel' && b.record && b.avant) toast(T.nouveauRecord); else if (n) toast(T.recompenses(n)); return finDuPret();
}
function coupableDe(P) {
  const K = P.coupable, t = S.top, ici = D.cumul('parties'); if (!K || !photoTour?.coupable || (t.ac || 0) >= 3 || ici - (t.acA ?? -9) < 4) return ''; t.ac = (t.ac || 0) + 1; t.acA = ici; sauver();
  const w = K.vid && vedette(K.vid), nom = w ? nomDe(w) : T.qui[persoDe(K.rang, Glisse.tenueDe(K.c).f)]; return accuse = T.coupable(Array.isArray(nom) ? nom : [nom, nom]);      // aussi dans le message qu'on envoie
}
function demain(P, b) { const j = S.jour; if (P.mode !== 'solo' || !j) return ''; j.k = (j.k || 0) + 1; sauver(); return j.k >= 2 && j.d === D.jourISO() && j.pris && !j.dit && !b.record && !(S.pret?.reste <= 0) && T.demain(legendaireDemain()); }
let appui = 0;      // l'instant du dernier doigt posé, où que ce soit
function finir(P) {
  const m = P.tour; ecran = 'fin'; $('.hud')?.remove(); $('#derriere').innerHTML = ''; S.enCours = null;
  const haut = P.reste; if (haut) chezLui(P.joueur).reste = { n: haut.n, rang: haut.rang, tenue: haut.tenue };      // il attendra là, à la prochaine partie
  const suite = P.suite, forme = D.statsDe(null, P.geste).forme, r = resume(P), b = D.finDePartie(r, P.mode !== 'duel' && P.mode !== 'code'); if (P.mode !== 'duel' && b.record && b.avant) { Avis.record(); Portail.fete(); } if (!suite) derniere = { r, b, graine: P.graine, battu: (P.mode === 'code' || P.mode === 'solo' && P.cible) && m.score > P.cible ? P.cible : 0 };
  if (!suite && Amis.fin(P, { n: m.score, pieces: b.pieces, record: b.record && !!b.avant })) { finDuPret(() => Son.relancer(S.carte)); Son.etouffer(.25); Son.cran(0); Son.intensite(0); Son.relancer(S.carte); renouveler(); C.poster(m.score, '', b.record); V.auRepos(repos); return; }
  const n = suite ? suite.score : m.score, plus = m.score - n, glisse = P.geste === 'glisse', M = mots(P.geste), moi = D.statsDe(null, P.geste), special = P.mode === 'duel' || P.mode === 'code' || !!DEFI, record = P.mode !== 'duel' && b.record;      // le vrai record, où qu'il soit battu : au défi du jour et au défi d'un ami aussi
  let ruban = '', mot = '', pres = 0; accuse = '';
  if (P.mode === 'duel') { const g = n > P.cible; if (g && P.cible) ruban = T.nouveauChampion; duel = { cible: Math.max(n, P.cible), graine: P.graine }; mot = g ? T.premier : P.cible - n < 16 ? T.perduDuel(P.cible - n + 1) : `${T.aBattre}${signe(':')}${P.cible}`; }
  else if (suite) mot = plus ? T.suiteHaut(m.score) : '';
  else if (P.mode === 'code') { const g = n > P.cible; ruban = g ? T.defiGagne : !DEFI && record && b.avant ? T.nouveauRecord : ''; const rv = contre(P.graine, P.cible); mot = rv ? g ? T.couronne : T.encore(P.cible - n + 1, echappe(rv.nom)) : g ? T.codeGagne : T.encoreCode(P.cible - n + 1); }
  else if (P.cible) { const g = n > P.cible; ruban = g ? T.defiGagne : ''; mot = g ? T.premier : T.encoreCode(P.cible - n + 1); }
  else {
    if (record && b.avant) ruban = T.nouveauRecord; else if (P.mode === 'defi' && P.best && n > P.best) ruban = T.recordJour; const ref = Math.max(P.best, n), riv = P.mode === 'solo' || P.mode === 'potes' ? [...S.profils.filter((p) => p.id !== P.joueur).map((p) => [D.statsDe(p.id, P.geste).best, p.nom]), ...(P.joueur ? [[moi.best, String(moi.best)]] : C.devant(n - 1, tableauDe(P)).map((e) => [e.n, e.nom]))].filter((x) => x[0] >= n).sort((x, y) => x[0] - y[0])[0] : P.mode === 'defi' ? C.devant(n - 1, P.jour).filter((e) => e.n >= n).map((e) => [e.n, e.nom])[0] : null;
    const e = prochain(P.carte, n, P.geste), sous = P.best && n <= P.best && P.best - n <= Math.max(12, P.best * .15); pres = record || sous ? -1 : e.record ? 0 : Math.max(0, e.n - n); const u = P.mode === 'defi' ? null : D.envie(), don = u && !u.bourse && !b.dons.length ? u.a - u.n : 0, loin = Math.max(12, n * .5), promis = demain(P, b), J = P.mode === 'solo' && b.jour, topJour = J && J.k >= 3 && n > J.n && !record;
    mot = [P.best && n === P.best && P.mode !== 'defi' ? T.egal : n < P.best && P.best - n <= (P.mode === 'defi' ? Math.max(20, P.best * .5) : Math.max(12, P.best * .15)) && (P.mode === 'defi' ? T.encoreDefi : T.encoreSoi)(P.best - n + 1),
      topJour && T.topJour,
      riv && (record || riv[0] < ref || !P.best) && riv[0] - n < loin && T.encore(riv[0] - n + 1, echappe(riv[1])),
      S.pret?.reste <= 0 && S.pret.id === P.carte && T.videoFin(T.carte[P.carte]),
      P.mode === 'solo' && !e.record && n < e.n && e.n - n <= Math.max(loin, P.best < 28 ? 28 : 0) && T.encoreBut(e.n - n, e.mot ? e.mot : e.qui ? T.libererMot(e.qui) : T.retrouverMot(T.qui[LEGENDES[P.carte][0]][0])),
      promis,
      J && n <= J.n && J.n < P.best && J.n - n <= Math.max(10, J.n * .25) && T.encoreJour(J.n - n + 1),
      () => !record && coupableDe(P),
      don > 0 && don <= Math.max(10, moi.forme * .8) && T.cadeauDans(don),
      record && b.avant && T.premier,
      P.mode === 'defi' && b.serie?.n > 1 && P.jour === D.jourISO() && T.serieDemain(b.serie.n, Math.min(70, 10 * (b.serie.n + 1)))].reduce((m, x) => m || (typeof x === 'function' ? x() : x), '') || ''; if (promis && mot === promis) S.jour.dit = 1;
  }
  if (!ruban && b.succes.includes('v24')) ruban = M.suc.v24[0];
  if (P.nouvelle && !ruban) ruban = `${T.qui[LEGENDES[P.carte][0]][1]}${signe('!')}`;
  const fier = !Portail.actif && record && !!b.avant && !special && n >= 25 && D.cumul('parties') >= 8, gagnant = P.mode === 'duel' && n > P.cible, renvoi = !Portail.actif && (P.mode === 'code' || P.mode === 'solo' && P.cible > 0) && n > P.cible, manque = P.but > 0 && n <= P.but && !ruban, presque = manque && n > P.but * .85, repartir = () => { if (manque) Son.jouer('point', { v: .75, r: 2, min: 0 }); lancer(P.mode, P.joueur, P.mode === 'code' || P.mode === 'duel' ? P.graine : undefined, P.mode === 'duel' ? duel.cible : P.cible); }, encore = () => { if (v.fait) return; if (!Portail.videos()) return repartir(); v.fait = true; v.classList.add('sourd'); entracte().then(() => { if (v.isConnected) repartir(); }); };
  const porte = special ? [] : b.dons.map(D.porter).filter(Boolean), attends = (t) => new Promise((ok) => setTimeout(ok, t)); let apres = null, cadeau = null; const quand = (f) => () => { if (cadeau) apres = f; else f(); };
  const montrer = (porte, delai) => { cadeau = attends(delai).then(() => Promise.race([Promise.all([porte.includes('troupe') && chargerTroupe(), porte.includes('carte') && chargerCarte()]), attends(2500)])).catch(() => {}).then(() => {
    cadeau = null; if (!v.isConnected) return; if (apres) return apres(); feter(); if (porte.includes('carte')) Son.relancer(S.carte);
  }); }; if (porte.length) montrer(porte, 450);
  const preteFin = S.pret?.reste <= 0 && !special && !b.dons.length && objetDe(S.pret.id), rendu = finDuPret(() => Son.relancer(S.carte), !!preteFin);
  if (rendu) cadeau = Promise.all([cadeau, rendu]).then(() => { cadeau = null; if (apres && v.isConnected) apres(); });
  const env = special ? null : D.envie(!!rendu), gains = [...(b.serie ? [[I.jour, `${T.defi}<small>${T.jourSerie(b.serie.n)}</small>`, b.serie.p]] : []), ...b.missions.map((x) => [I.ok, M.mis[x.t](D.butMission(x, P.geste)), x.p]), ...b.succes.map((k) => [I.coupe, `${M.suc[k][0]}<small>${M.suc[k][1]}</small>`, D.PRIME_SUCCES]), ...b.paliers.map((p) => [I.cadeau, p.don ? nomDon(p.don) : T.cadeau, p.don ? T.cadeau : p.pieces])];
  const v = actions(noeud(`<section class="bilan"><div class="hautB">${ruban ? `<div class="ruban">${ruban}</div>` : P.mode === 'defi' ? `<h3>${T.defi}</h3>` : P.joueur ? `<h3>${echappe(D.profil(P.joueur)?.nom || '')}</h3>` : ''}<div class="gros${presque ? ' presque' : ''}${suite && `${n}${plus}`.length > 4 ? ' long' : ''}">0</div>${mot ? `<p class="mot">${mot}</p>` : ''}<div class="souvenir">${n >= 4 && photoTour?.haut !== undefined ? `<button class="photo" ${Portail.actif ? 'tabindex="-1"' : `data-a="partager" aria-label="${M.defier}"`}><canvas></canvas><b>${n}</b>${Portail.actif ? '' : I.partage}</button>` : ''}${DEFI ? '' : prisesDe(P)}</div></div>
    <div class="basB">${P.mode === 'duel' && n >= 10 ? `<button class="recap" data-a="signer"><span style="border:0;padding:0;color:inherit">${I.potes}${T.signer}</span></button>` : DEFI || !b.pieces && !gains.length ? '' : `<div class="bourse"><button class="recap"${gains.length ? ' data-a="recap"' : ' tabindex="-1"'}>${I.piece}<b>+${b.pieces}</b>${b.dons.length ? `<span>${b.dons.map(apercuDon).join('')}${b.dons.length > 1 ? '' : nomDon(b.dons[0])}</span>` : gains.length ? `<span>${I.coupe}</span>` : ''}</button>${b.dons.length ? '' : filEnvie(env, env?.bourse ? S.pieces - b.pieces : b.posesAvant)}</div>`}
    <div class="deuxB">${gagnant ? bouton('atoi', T.aToi, 'enorme', I.main) + bouton('rejouer', '', 'enorme clair', I.rejouer) : renvoi ? bouton('partager', T.envoyer, 'enorme', I.partage) + bouton('rejouer', '', 'enorme clair', I.rejouer) : bouton('rejouer', T.rejouer, 'enorme', I.rejouer) + (fier ? `<button class="feutre bt enorme clair" data-a="partager" aria-label="${M.defier}"><span>${I.partage}</span></button>` : '')}</div>
    <div class="liens">${DEFI ? lienJeu(renvoi) : `<button data-a="accueil">${I.maison}${T.accueil}</button>`}${DEFI ? '' : glisse && n && !gagnant && (P.mode === 'duel' || S.profils.length) ? `<button data-a="atoi">${I.main}${T.aToi}</button>` : D.pas() > 0 ? `<button data-a="duel">${I.face}${T.duel}</button>` : ''}${n && !renvoi && !fier && !Portail.actif && !(DEFI && DEFI.magasin && finiesDefi > 1) ? `<button data-a="partager">${I.partage}${M.defier}</button>` : ''}</div></div></section>`), {
    envie: quand(() => ouvrirEnvie(env, (quoi) => { $('.envie', v)?.remove(); const q = $('.fois2', v); if (q && (quoi === 'carte' && q.matches('.deMonde, .deSuite') || q.dataset.don && D.possede(objetDe(q.dataset.don)))) q.remove(); montrer([quoi], 0); })), signer: () => signer(n, v), rejouer: quand(encore), accueil: quand(accueil), partager, duel: quand(face), atoi: quand(() => lancer('duel', null, P.graine, P.mode === 'duel' ? duel.cible : n, true)), album: quand(() => { accueil(); trophees('album'); }),
    recap: () => { if (!gains.length) return; const w = voile(`<h2>${T.recompenses(gains.length)}</h2><div class="gains">${gains.map(([i, t, g]) => `<div class="gain">${i}<span>${t}</span><em>${typeof g === 'number' ? '+' + g : g}</em></div>`).join('')}</div><div class="boutons">${bouton('fermer', T.fermer, 'clair petit')}</div>`, { fermer: () => w.remove() }); },
  });
  v.classList.add('sourd'); const sourd = record && b.avant ? 650 : 450, des = performance.now() + sourd; setTimeout(() => v.classList.remove('sourd'), sourd);
  v.addEventListener('click', (e) => { if (e.detail && appui < des) { e.stopPropagation(); e.preventDefault(); } }, true);      // le doigt gardé depuis la chute ne choisit rien en se levant
  const saisir = (e) => { if (v.fait || ecran !== 'fin' || !v.isConnected || appui < des || $('.voile')) return; if (cadeau) { outils.tenir(e); apres = () => (outils.tient(e) ? saisir(e) : encore()); return; } Son.jouer('touche'); Son.vibrer(1); v.className = 'tenu'; encore(); v.fait = true; outils.tenir(e); const lache = (q) => { if (q.pointerId !== e.pointerId) return; v.remove(); removeEventListener('pointerup', lache); removeEventListener('pointercancel', lache); }; addEventListener('pointerup', lache); addEventListener('pointercancel', lache); };      // l'écran de fin reste là, invisible, tant que le doigt est posé : sur iPhone, un bouton retiré garderait le doigt pour lui
  $('[data-a=rejouer]', v).addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' && !Portail.videos()) saisir(e); });
  ui.append(v); if (!glisse) P.eau0 = Math.min(scene.yEau, $('.basB', v).offsetTop * scene.h / ui.offsetHeight - 6); portraits(v); const im = $('.photo canvas', v); tirage(im); if (P.mode !== 'duel' || gagnant) champion = im && glisse ? { n, c: im } : null; if (im && glisse && P.mode !== 'duel' && !P.joueur && n === S.moi.best && !D.photoRecord()) D.garderPhoto(n, im); if (glisse && P.joueur && record) D.garderRival(D.profil(P.joueur), n, im, P.graine); const g = $('.gros', v), t0 = performance.now(), T0 = Math.min(700, 180 + n * 16); let vieux = record ? b.avant : 0; (function monte() { const k = Math.min(1, (performance.now() - t0) / T0), c = Math.round((suite ? plus : n) * (1 - (1 - k) ** 2)); if (suite) { g.innerHTML = n + (c ? `<em>+${c}</em>` : ''); dorer(g, n, 0); } else { g.textContent = c; dorer(g, c, P.but); } if (c > P.but && (P.but || ruban)) g.classList.add('or'); if (vieux && c > vieux) { const a = noeud(`<i class="ancien" aria-hidden="true">${vieux}</i>`); vieux = 0; g.after(a); g.classList.add('bat'); Son.jouer('pose1', { v: .7, r: .8 }); Son.voix(0, { v: .3, r: .8, delai: .1 }); setTimeout(() => a.remove(), 1300); }      // l'ancien record, bousculé, tombe à l'eau
    if (k < 1 && g.isConnected) requestAnimationFrame(monte); })();
  if (!P.joueur && P.mode !== 'duel' && !suite) placeMondiale(v, P, record);
  const instant = (part) => T0 / 1000 * (1 - Math.sqrt(Math.max(0, 1 - part)));      // la seconde où le compteur atteint cette part du score
  Son.etouffer(.25); Son.cran(0); Son.intensite(0); Son.relancer(S.carte);      // d'abord la musique : tout ce qui suit sonne dans son ton
  if (ruban) { Son.jouer('record', { delai: instant(P.but / n) }); scene.confettis(); } else if (!manque || !n) Son.jouer('fin'); Son.jouer('piece', { delai: .5 }); gains.forEach((_, k) => Son.jouer('defi', { v: .45, delai: .7 + k * .16, min: 0 })); if (!porte.length) renouveler(b.chat);
  if (P.but) for (let i = 0; i < Math.min(7, Math.ceil(7 * n / P.but)); i++) Son.jouer('point', { v: .34 + i * .05, r: 2 ** ([0, 2, 4, 5, 7, 9, 11][i] / 12), min: 0, delai: instant(i * P.but / 7 / n) });      // après `relancer` : dans le ton de la musique qui reprend
  if (!DEFI && !suite) pastillePub(v, b, env, (!!rendu && !preteFin) || special, P, { pres, forme, preteFin: rendu && preteFin }); V.auRepos(repos, true);
}
const tableauDe = (P) => (P.mode === 'defi' ? P.jour : P.geste === 'pichenette' ? 'pichenette' : '');
async function placeMondiale(v, P, record) {
  if (!C.disponible()) return; const quoi = tableauDe(P), jour = P.mode === 'defi', n = P.tour.score, mieux = jour ? n > P.best : record, c = () => (jour ? C.monde.jour : C.cote(quoi)), avant = c().rang; if (jour) C.poster(n, '', record); const envoi = (!jour || quoi === D.jourISO()) && C.poster(n, quoi, mieux); if (mieux) await envoi; const rang = c().rang; if (!rang || !v.isConnected) return; const gagne = mieux && avant > rang ? avant - rang : 0;
  const b = actions(noeud(`<button class="mondial${gagne ? ' monte' : ''}" data-a="monde" aria-label="${T.mondial}">${I.couronne}<b>${jour ? T.placeJour(nb(rang)) : T.place(nb(rang))}</b>${gagne ? `<em>+${nb(gagne)}</em>` : ''}</button>`), { monde: () => C.montrer(quoi) }); $('.souvenir', v)?.before(b); if (gagne) { Son.jouer('libre', { v: .7 }); Son.vibrer(2); scene.confettis(); }
}
function cadrage() { const p = photoTour, w = p.mer ? 1 : .88, h = w * (p.mer ? 1.3 : 1.18) * p.width / p.height; return { x: borne(p.cx - w / 2, 0, 1 - w), y: borne(p.mer ? Math.max(p.haut - .03, p.mer + .02 - h) : p.haut - .03, 0, 1 - h), w, h }; }
function cercle(g, x, y, r, a = 1) { if (a <= 0) return; const e = Math.max(3, r * .13); g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(-.5); g.lineCap = 'round'; g.beginPath(); g.ellipse(0, 0, r * 1.06, r * .98, 0, .15, Math.PI * 2 + .02); g.lineWidth = e * 1.9; g.strokeStyle = '#fffaf0'; g.stroke(); g.lineWidth = e; g.strokeStyle = '#d9322a'; g.setLineDash([e * 2.1, e * 1.5]); g.stroke(); g.restore(); }
function tirage(c) { if (!c) return; const p = photoTour, C = cadrage(), v = p.vue; c.cadre = { x: v.x + C.x * v.w, y: C.y, w: C.w * v.w, h: C.h }; c.width = 330; c.height = p.mer ? 429 : 389; c.getContext('2d').drawImage(p, C.x * p.width, C.y * p.height, C.w * p.width, C.h * p.height, 0, 0, c.width, c.height); const q = accuse && p.coupable; if (q) cercle(c.getContext('2d'), (q.x - C.x) / C.w * c.width, (q.y - C.y) / C.h * c.height, q.r / C.w * c.width); }
function prisesDe(P) {
  const L = [...new Map(P.prises.map((x) => [x.id, x])).values()].sort((a, b) => b.neuf - a.neuf).slice(0, 3);
  return L.length ? `<button class="prises" data-a="album">${L.map(({ id, neuf }) => { const x = vedette(id); return `<i class="c${cadreDe(x)} ${neuf ? 'neuf' : ''}"><canvas data-animal="${x.rang}" data-look='${JSON.stringify(x.look)}' data-humeur="joie" data-taille="1.5" data-dy=".1"></canvas></i>`; }).join('')}<span>${T.album} <b>${combien()}/${VEDETTES.length}</b></span></button>` : '';
}
function signer(n, bilan) {
  const fini = (p) => { p.stats.best = Math.max(p.stats.best, n); p.stats.parties++; sauver(); D.garderRival(p, n, $('.photo canvas', bilan), derniere.graine); Son.jouer('libre', { v: .8 }); scene.confettis(); toast(T.signe(p.nom, n)); $('[data-a=signer]', bilan)?.remove(); };
  const moi = () => { if (n > S.moi.best) { S.moi.best = n; sauver(); C.poster(n); D.garderPhoto(n, $('.photo canvas', bilan)); toast(T.nouveauRecord); } Son.jouer('libre', { v: .8 }); scene.confettis(); $('[data-a=signer]', bilan)?.remove(); };      // c'était le propriétaire du téléphone : son record compte
  if (!S.profils.length) return signature(fini, moi); const v = voile(`<h2>${T.quiEs}</h2><div class="noms"><button class="puce bleu" data-a="moi">${T.toi}</button>${S.profils.map((p) => `<button class="puce bleu" data-a="lui" data-v="${p.id}">${echappe(p.nom)}</button>`).join('')}</div><div class="boutons">${S.profils.length < 8 ? bouton('nouveau', T.ajouter, '') : ''}${bouton('retour', T.annuler, 'clair petit')}</div>`, { retour: () => v.remove(), moi: () => { v.remove(); moi(); }, lui: (id) => { v.remove(); fini(D.profil(id)); }, nouveau: () => { v.remove(); signature(fini); } });
}
function signature(suite, moi) {
  const pris = ['0copains', ...S.profils.map((p) => p.avatar)], L = [...AVATARS.filter((a) => !pris.includes(a)), ...AVATARS.filter((a) => pris.includes(a))].slice(0, 9), v = voile(`<h2>${T.quiEs}</h2><div class="avatars visages">${L.map((a) => `<button data-a="av" data-v="${a}" aria-label="${T.qui[nomPerso(+a[0], a.slice(1))][1]}"><canvas ${avatar(a)} data-taille="1.16" data-dy=".08" data-humeur="joie"></canvas></button>`).join('')}</div><input type="text" enterkeyhint="done" maxlength="12" placeholder="${T.pseudo}" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" aria-label="${T.pseudo}"><div class="boutons${moi ? ' deux' : ''}">${moi ? bouton('moi', T.toi, 'petit') : ''}${bouton('retour', T.annuler, 'clair petit')}</div>`, { retour: () => v.remove(), moi: () => { v.remove(); moi(); }, av: (a) => { const p = D.ajouterProfil($('input', v).value.trim() || T.qui[nomPerso(+a[0], a.slice(1))][1], a); Son.voix(+a[0]); v.remove(); suite(p); } }); portraits(v);
}
const lienAussi = (faire) => demander(T.lienAussi, T.envoyer, () => faire().catch(() => {}));
const natif = () => !!window.Capacitor?.isNativePlatform?.(), auDoigt = () => natif() || navigator.userActivation?.isActive !== false;
async function envoyer(b, text, seul) {
  const Cap = window.Capacitor, x = b.type.includes('mp4') ? 'mp4' : b.type.includes('webm') ? 'webm' : 'jpg'; try {
    if (natif()) {
      let files; try { const data = await new Promise((ok) => { const l = new FileReader(); l.onload = () => ok(l.result.split(',')[1]); l.readAsDataURL(b); }); files = [(await Cap.Plugins.Filesystem.writeFile({ path: 'koalaska-defi.' + x, data, directory: 'CACHE' })).uri]; } catch {}
      const r = await Cap.Plugins.Share.share(files ? { text, files } : { text }); if (files && Cap.getPlatform() === 'ios' && /whatsapp|activity\.Message$/i.test(r?.activityType)) lienAussi(() => Cap.Plugins.Share.share({ text })); return true;
    }
    if (navigator.share) { const f = new File([b], 'koalaska.' + x, { type: b.type }), avec = navigator.canShare?.({ files: [f] }); await navigator.share(avec ? { text, files: [f] } : { text }); if (avec && DEFI && /iPhone|iPad/.test(navigator.userAgent)) lienAussi(() => navigator.share({ text })); return true; }
    await navigator.clipboard.writeText(text); toast(T.copie); return true;
  } catch (e) { if (seul && e?.name === 'NotAllowedError') return false; if (/abort|cancel|invalidstate|in progress/i.test(`${e?.name} ${e?.message}`)) return true; toast(T.partageRate); return false; }
}
const videoPartable = () => { const f = Film.formatVideo().split(';')[0]; try { return !!f && (natif() || !!navigator.canShare?.({ files: [new File([new Uint8Array(9)], 'koalaska.' + f.split('/')[1], { type: f })] })); } catch { return false; } };
async function partager() {
  const d = derniere, n = d.r.score, code = d.r.geste === 'glisse' ? coder(d.graine, n) : '', text = (accuse ? accuse + ' ' : '') + (d.battu ? T.battu(d.battu) + ' ' : '') + (code && d.graine === D.graineDuJour() ? T.texteJour(n, code) : mots(d.r.geste).texteDefi(n, code)); if ($('.film')) return;      // un défi se relève à Glisse : la Pichenette se partage sans code
  if (d.video) return envoyer(d.video, text); if (ecran === 'fin' && photoTour?.haut !== undefined && (Film.pret() || Film.vient()) && videoPartable()) return montrerFilm(d, n, code, text);
  try { await envoyer(await photo(n, code), text); } catch { toast(T.partageRate); }
}
async function montrerFilm(d, n, code, text) { $('#toasts .garderQ')?.remove();
  const im = $('.photo canvas'), v = actions(noeud(`<div class="voile film" role="dialog" aria-modal="true" aria-label="${mots(d.r.geste).defier}"><div class="pellicule"><canvas></canvas><i><b></b></i></div>${bouton('envoyer', T.envoyer, 'enorme', I.partage)}${rond('fermer', I.croix, T.fermer)}</div>`), { fermer: () => { Film.arreter(null); v.remove(); }, envoyer: () => part() }), c = $('canvas', v), b = $('[data-a=envoyer]', v); let envoi = null, bat = null;
  const part = async (seul) => { if (!envoi) return void (bat ??= b.animate?.([{ opacity: 1 }, { opacity: .55 }, { opacity: 1 }], { duration: 700, iterations: Infinity })); if (await envoyer(envoi, text, seul)) v.remove(); }; ui.append(v); c.addEventListener('click', () => Film.passer());
  if (im) { const p = $('.pellicule', v), A = im.getBoundingClientRect(), Z = c.getBoundingClientRect(), k = $('#ui').getBoundingClientRect().width / $('#ui').offsetWidth; p.animate?.([{ transform: `translate(${(A.x + A.width / 2 - Z.x - Z.width / 2) / k}px, ${(A.y + A.height / 2 - Z.y - Z.height / 2) / k}px) rotate(-5deg) scale(${A.width / Z.width})` }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2, 1.15, .4, 1)' }); }
  const film = await Film.tourner({ toile: c, fil: $('.pellicule b', v), photo: (g) => { const p = photoTour, h = Math.min(p.height, p.width * 16 / 9), w = h * 9 / 16; g.drawImage(p, (p.width - w) / 2, (p.height - h) * .62, w, h, 0, 0, Film.LARGE, Film.HAUT); }, score: (g, k, u, fin, q) => { if (q && accuse) cercle(g, q.x, q.y, q.r, borne(q.t * 6, 0, 1) * borne((1.5 - q.t) * 5, 0, 1)); griffe(g, fin); compteur(g, k, u, J.P?.but || 0); } });
  if (!v.isConnected) return; envoi = film || await photo(n, code).catch(() => null); if (!v.isConnected) return; bat?.cancel(); if (film) d.video = film; v.classList.add('fait'); if (auDoigt()) part(true);
}
function compteur(g, n, u, but) {
  const px = 170, k = u < .26 ? 1 + .22 * Math.sin(Math.min(1, u / .26) ** .6 * Math.PI) : 1, or = but ? n > but ? 1.2 : Math.min(.9, n / but * .9) : 0; g.save(); g.translate(Film.LARGE / 2, 150); g.scale(k, k); g.font = `${px}px "Lilita One"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = px * .16; g.strokeStyle = 'rgba(10,30,70,.55)'; g.strokeText(n, 0, px * .06); g.strokeStyle = '#12305f'; g.strokeText(n, 0, 0); g.fillStyle = '#fffaf0'; g.fillText(n, 0, 0);
  if (or) { g.beginPath(); g.rect(-400, px * (.5 - .13 - or * .74), 800, px * 2); g.clip(); g.fillStyle = '#ffd84a'; g.fillText(n, 0, 0); } g.restore();
}
function griffe(g, fin) {
  if (!logo) return; const r = logo.height / logo.width, k = 1 - (1 - fin) ** 3, saut = k + Math.sin(fin * Math.PI) * .16, w = 176 + (Film.LARGE * .80 - 176) * saut, x = 26 + 88 + (Film.LARGE / 2 - 114) * k, y = 34 + 88 * r + (Film.HAUT * .335 - 34 - 88 * r) * k;
  if (fin > 0) { g.save(); g.globalAlpha = .22 * k; g.fillStyle = '#0a1f4d'; g.fillRect(0, 0, Film.LARGE, Film.HAUT); g.restore(); } g.save(); g.translate(x, y); g.rotate(-.05 * Math.sin(fin * Math.PI)); g.drawImage(logo, -w / 2, -w * r / 2, w, w * r); g.restore();
}
let lienVu = '', lienA = -9e9;
function ouvrirLien(url, d = decoder(String(url || ''))) { const t = performance.now(); if (url === lienVu && t - lienA < 4000) return; lienVu = url; lienA = t; if (!d) { if (/\bd[/=]/.test(url) && ecran !== 'jeu' && ecran !== 'face') toast(ancien ? T.codeAncien : T.codeFaux); return; } if (ecran === 'jeu') ranger(J.P); champion = null; lancer('code', null, d.graine, d.score, true); }
let logo = null; image('ui/titre.webp').then((i) => { logo = i; }).catch(() => {});
async function photo(n, code) { const c = document.createElement('canvas'); c.width = 1080; c.height = 1620; carte(c.getContext('2d'), 1080, 1620, n, code); return new Promise((ok) => c.toBlob(ok, 'image/jpeg', .9)); }
function carte(g, L, H, n, code) {
  const B = 214, y0 = H - B - 34, p = photoTour, k = Math.max(L / p.width, H / p.height), h = p.height * k, dy = borne(p.mer ? y0 - 24 - p.mer * h : 300 - (p.haut ?? .3) * h, H - h, 0); g.drawImage(p, (L - p.width * k) / 2, dy, p.width * k, h);      // à Glisse, la mer se pose juste au-dessus du carton : la tour entière est dans l'image
  if (accuse && p.coupable) { const q = p.coupable, w = p.width * k; cercle(g, (L - w) / 2 + q.x * w, dy + q.y * h, q.r * w); }
  g.lineJoin = 'round'; if (logo) { const w = 330; g.drawImage(logo, p.penche < 0 ? L - w - 40 : 40, 34, w, w * logo.height / logo.width); }      // le nom du côté où la tour ne penche pas, le doudou du côté où elle penche : il ne cache pas son pied
  g.fillStyle = 'rgba(8,24,60,.35)'; g.beginPath(); g.roundRect(34, y0 + 10, L - 68, B, 56); g.fill(); g.fillStyle = '#fbf1de'; g.beginPath(); g.roundRect(34, y0, L - 68, B, 56); g.fill(); g.strokeStyle = '#e3b878'; g.lineWidth = 5; g.setLineDash([18, 14]); g.beginPath(); g.roundRect(50, y0 + 16, L - 100, B - 32, 42); g.stroke(); g.setLineDash([]);
  const mot = (t, x, y, q, coul, large = 999) => { g.font = police(q); g.fillStyle = coul; g.fillText(t, x, y, large); return g.measureText(t).width; };
  const x0 = p.penche > 0 ? 96 : 296; g.save(); g.translate(p.penche > 0 ? L - 168 : 168, y0 + 92); dessinerAnimal(g, 0, D.tenueDe(), 190, { ...etatNeutre(), humeur: 'joie', bouche: .8, bras: .8 }); g.restore();
  g.textAlign = 'left'; const l = mot(n, x0, y0 + 124, 128, '#d9322a'), x = x0 + l + 20, X = x0 + L - 376; mot(mots(code ? 'glisse' : 'pichenette').jaiEntasse(n), x, y0 + 120, 48, '#12305f', X - x); mot(code ? `${T.aToiDeJouer}  ${code}` : T.aToiDeJouer, x0 + 2, y0 + 178, 42, code ? '#12305f' : '#2f6fc2', L - 380);
}
const entracte = () => Portail.entracte(() => Son.suspendre(true), () => Son.suspendre(document.hidden));
function apresPub(n, faire) { if (Portail.occupe()) return; if (!Portail.aussiIci()) return faire(); n.classList.add('sourd'); entracte().then(() => { n.classList.remove('sourd'); if (n.isConnected) faire(); }); }
function pause() {
  const P = J.P; if (!P || P.pause || P.phase !== 'jeu') return; P.pause = true; Son.etouffer(.8); if (P.sifflet?.s) { Son.couper(P.sifflet.s); P.sifflet.s = null; }
  const partir = (f) => { const rendu = ranger(P); if (!rendu) return f(); v.remove(); rendu.then(() => { f(); placerMots(); }); };      // un prêt qui se termine : la suite attend le retour de ses affaires
  const v = voile(`<h2>${T.pause}</h2><div class="boutons">${bouton('reprendre', T.reprendre, '')}${bouton('recommencer', T.recommencer, 'clair petit')}${DEFI ? '' : bouton('reglages', T.reglages, 'clair petit') + bouton('accueil', T.accueil, 'clair petit')}</div>`, { reprendre: () => apresPub(v, () => { v.remove(); P.pause = false; J.souffler(); Son.etouffer(P.tour.etat === 'critique' ? .72 : 0); }), recommencer: () => apresPub(v, () => partir(() => lancer(P.mode, P.joueur, P.mode === 'code' || P.mode === 'duel' ? P.graine : undefined, P.cible))), reglages, accueil: () => partir(accueil) });
}

function panneau(titre, corps, table, surFermer) {
  const n = actions(noeud(`<section class="panneau"><header class="entete">${rond('fermer', I.retour, T.fermer)}<h2>${titre}</h2><span class="pastille">${I.piece}<span class="solde">${nb(S.pieces)}</span></span></header><div class="corps"><div class="defile">${corps}</div></div></section>`), { ...table, fermer: () => { n.remove(); $('#toasts').innerHTML = ''; surFermer?.(); if (ecran === 'accueil') accueil(); } });
  const vieux = $('.panneau', ui); if (vieux) { n.classList.add('suite'); const V = [...vieux.querySelectorAll('canvas[data-groupe], canvas[data-coffre], .rangC canvas')]; for (const c of n.querySelectorAll('canvas[data-groupe], canvas[data-coffre], .rangC canvas')) { const v = V.find((q) => q.dataset.groupe === c.dataset.groupe && q.dataset.animal === c.dataset.animal && q.dataset.humeur === c.dataset.humeur && q.width !== 300); if (v) { c.width = v.width; c.height = v.height; c.getContext('2d').drawImage(v, 0, 0); } } }      // d'un panneau à l'autre, rien ne disparaît : les vignettes déjà peintes passent dans le nouveau
  if (vieux) vieux.after(n); else ui.append(n); ui.querySelectorAll('.panneau').forEach((x) => x !== n && x.remove()); portraits(n); return n;      // à la place de l'ancien : une carte ouverte reste devant quand la boutique se redessine
}
const RAYONS = { tenues: () => [D.TENUES, T.tenue], cartes: () => [D.CARTES, T.carte], skins: () => [D.SKINS, T.skin], kits: () => [D.KITS, T.kit], bourses: () => [D.BOURSES, {}] }, PIECES = ['t', 'y', 'c'];
const toutAvoir = () => D.complet(), sansPaquets = () => Portail.actif || S.achats.includes(D.COFFRE.produit) || (toutAvoir() && !Amis.disponible());      // tout avoir, sans amis à gâter, les pièces ne serviraient plus à rien ; sur un site de jeux, rien ne se vend
const puce = (a, txt, cl = '', v = '') => `<button class="puce ${cl}" data-a="${a}" data-v="${v}">${txt}</button>`;
const euros = (x) => puce('acheter', B.prixDe(x) || '…', `achat ${B.prixDe(x) ? '' : 'attend'}`, x.id);
let recu = null; const annoncer = () => { if (recu && ecran === 'accueil') { const r = recu; recu = null; if (r.article) toast(T.achatOk); if (r.n) toast(T.piecesRecues(nb(r.n))); } };      // un achat accepté plus tard par un parent, ou l'app fermée juste après le paiement : dit à l'accueil, jamais pendant une partie
const boutiqueNeuve = (arrive) => { if (arrive) { recu = { n: (recu?.n || 0) + (arrive.n || 0), article: recu?.article || arrive.article }; if (ecran === 'accueil' && !$('.panneau, .voile')) return accueil(); annoncer(); } const n = $('.panneau .onglets .actif'); if (n && $('.article')) boutique(n.dataset.v, $('.panneau .defile')?.scrollTop || 0); $('.voile.gardeV')?.prix?.(); };
function payerPieces(x, nom, gagne, prete, quitter) {
  if (S.pieces < x.pieces) { S.envie = x.id; sauver(); Son.jouer('refus'); toast(T.pasAssez(nb(x.pieces - S.pieces))); geste.t += 600; if (prete && (videoPossible(x) || prixDe(x))) return garder(x, gagne, prete); if (sansPaquets() || prixDe(x)) return; quitter?.(); return boutique('bourses', 0, x); }      // un article qui a son prix se garde sans détour par les paquets
  const v = demander(T.confirmer(nom, nb(x.pieces)), T.valider, () => { if (D.acheterPieces(x)) gagne(); }), e = valeurDe(x.pieces); if (e) $('h2', v).after(noeud(e));
}
async function payerEuros(x, b, gagne) {
  if (b.disabled) return; if (!B.disponible()) { toast(T.horsApp); return; } const libre = () => { b.disabled = false; b.style.opacity = ''; }; b.disabled = true; b.style.opacity = .6; const r = await B.acheter(x); libre(); if (r === 'occupe') return toast(T.achatAttente);
  if (r === 'ok') gagne(); else if (ecran !== 'jeu' && ecran !== 'face') toast({ annule: T.achatAnnule, attente: T.achatAttente, indispo: T.pasPret, erreur: T.achatErreur }[r]);
}
const VITRINE = ['foire', 'jurassique', 'sakura', 'lune', 'volcan', 'bonbons', 'lagon', 'magie', 'stars', 'dinos', 'jungle', 'arcenciel', 'or', 'nuit', 'royal', 'fleurs', 'espace', 'musique'];
let tete = [];
function boutique(onglet, defile = 0, pour) {
  revenir(); const plein = toutAvoir(), sansBourse = sansPaquets(); if (sansBourse && onglet === 'bourses') onglet = 'tenues';
  const [tous, noms] = RAYONS[onglet](), rayon = tous.filter((x) => !x.unParUn), nom = (x) => noms[x.id], K = S.look, encore = $('.article') && $('.panneau .onglets .actif')?.dataset.v === onglet;
  if (!encore) tete = onglet === 'bourses' ? [] : [...rayon.filter((x) => S.pret?.id === x.id), ...VITRINE.map(objetDe).filter((x) => rayon.includes(x) && !D.possede(x) && S.pret?.id !== x.id).slice(0, 4), ...rayon.filter(D.possede)];      // celui qu'on essaie, les plus beaux de ce qu'on n'a pas, ce qu'on a, puis le reste ; l'ordre ne bouge plus tant que le rayon reste ouvert
  const liste = [...new Set([...tete, ...rayon])];
  const choisi = (x) => onglet === 'cartes' ? S.carte === x.id : onglet === 'tenues' ? S.familles.includes(x.id) : onglet === 'skins' ? (K.s || 'nature') === x.id : PIECES.some((q) => K[q] === x[q]);
  const prete = (x) => S.pret?.id === x.id && !D.possede(x);
  const acheter = (x) => { const p = prixDe(x); return puce('ouvrir', p || I.piece + nb(x.pieces), p ? 'achat' : 'or', x.id); };      // un seul prix par article ; la carte, d'un appui, dit toutes les façons de l'avoir
  const film = (x) => { const k = D.videosVues(x); return k && V.active() && !D.possede(x) ? `<em class="film">${I.video}${k}/${D.videosPour(x)}</em>` : ''; };
  const prixBt = (x) => prete(x) ? (choisi(x) ? '' : puce('choisir', onglet === 'tenues' ? T.mettre : T.equiper, 'bleu', x.id)) + acheter(x) : choisi(x) ? (onglet === 'kits' ? puce('choisir', T.enlever, '', x.id) : onglet === 'tenues' ? puce('choisir', I.valide + T.dansTour, 'pris', x.id) : puce('rien', I.valide + T.equipe, 'pris')) : D.possede(x) ? puce('choisir', onglet === 'tenues' ? T.mettre : T.equiper, 'bleu', x.id) : acheter(x);
  const ouvre = (x) => (D.possede(x) ? choisi(x) && (onglet === 'cartes' || onglet === 'skins') ? 'rien' : 'choisir' : 'ouvrir');
  const pieces = (x) => onglet === 'kits' && D.possede(x) ? `<div class="pieces3">${PIECES.map((q) => `<button data-a="piece" data-v="${x.id}:${q}" class="${K[q] === x[q] ? 'actif' : ''}" aria-label="${nom(x)} ${PIECES.indexOf(q) + 1}" aria-pressed="${K[q] === x[q]}"><img src="assets/animaux/acc_${x[q]}${x[q] === 'solaires' ? '_paire' : ''}.webp" alt=""></button>`).join('')}</div>` : '';
  const chats = onglet !== 'tenues' ? '' : `<article class="article chats ${S.familles.includes('chats') ? 'pris' : ''}"><b>${T.tenue.chats}</b><div class="rangC">${D.CHATS.map((c, i) => `<button data-a="chat" data-v="${i}" class="${D.possede(c) ? 'a' : ''}" aria-label="${D.possede(c) ? T.chatGagne(nomChat(c)) : `${nomChat(c)}. ${pubsChats() ? resteChat(c) : nb(c.pieces)}`}">${tuileChat(c, D.possede(c) ? 'joie' : 'calme')}<i>${D.possede(c) ? I.valide : pubsChats() ? `${I.video}${D.videosVues(c)}/${c.pubs}` : I.piece + nb(c.pieces)}</i></button>`).join('')}</div>${D.CHATS.some(D.possede) ? puce('choisir', S.familles.includes('chats') ? I.valide + T.dansTour : T.mettre, S.familles.includes('chats') ? 'pris' : 'bleu', 'chats') : ''}</article>`;
  const L3 = D.COFFRET.contenu, coffret = Portail.actif || !D.coffretUtile() || !prixDe(D.COFFRET) || prixDe(D.COFFRET) === '…' ? '' : `<article class="article coffre coffret"><div class="im" data-a="acheter" data-v="${D.COFFRET.id}" style="background-image:url(assets/cartes/${L3[0]}_vignette.webp)"><canvas data-groupe='${JSON.stringify({ f: L3[1], s: '', t: '', y: '', c: '', nuit: L3[2] })}' data-humeur="joie"></canvas></div><div><b>${T.coffret}</b><p>${[T.carte[L3[0]], T.tenue[L3[1]], T.skin[L3[2]]].join('<br>')}${B.aLUnite(L3.map(objetDe), D.COFFRET) ? `<br><b class="unite">${T.aLUnite(B.aLUnite(L3.map(objetDe), D.COFFRET))}</b>` : ''}</p>${euros(D.COFFRET)}</div></article>`;
  const unite = B.aLUnite([...D.CARTES, ...D.TENUES, ...D.SKINS, ...D.KITS].filter((x) => x.produit && !D.possede(x)), D.COFFRE), tout = Portail.actif || S.achats.includes(D.COFFRE.produit) || plein ? '' : `<article class="article coffre"><div class="im"><canvas data-coffre></canvas></div><div><b>${T.tout}</b><p>${T.toutSous}${asie() ? '' : '.'}<br>${T.toutPlus}${unite ? `<br><b class="unite">${T.aLUnite(unite)}</b>` : ''}</p>${euros(D.COFFRE)}</div></article>`;
  const enTete = onglet === 'tenues' && !D.coffretUtile();      // plus de coffret à proposer : la Collection prend sa place, en tête des doudous
  const corps = `<div class="onglets">${Object.keys(RAYONS).filter((o) => o !== 'bourses' || !sansBourse).map((o) => `<button data-a="onglet" data-v="${o}" class="${onglet === o ? 'actif' : ''}"${o === 'bourses' ? ` aria-label="${T.bourses}"` : ''}>${o === 'bourses' ? I.piece : T[o]}</button>`).join('')}</div>${onglet === 'tenues' ? (enTete ? tout : coffret) + chats + (D.TENUES.filter(D.possede).length > 2 ? `<p class="note">${T.plusieurs}</p>` : '') : ''}
    ${onglet === 'bourses' ? `<div class="grille bourses">${liste.map((x) => `<article class="article"><div class="im"><img src="assets/ui/bourse${x.id.slice(1)}.webp" alt=""></div><b>${I.piece}${nb(x.n)}</b>${euros(x)}</article>`).join('')}</div>` : `<div class="grille">${liste.map((x) => `<article class="article ${choisi(x) ? 'pris' : ''}">${enImage(x, choisi(x) ? 'joie' : 'calme').replace('<div', `<div data-a="${ouvre(x)}" data-v="${x.id}"`)}${prete(x) && S.pret.reste > 0 ? `<em class="prete">${T.videoPret(S.pret.reste)}</em>` : film(x) || (x.neuf && !D.possede(x) && !S.neufVus.includes(x.id) ? `<em class="film neuf">${T.nouveau}</em>` : '')}<b>${nom(x)}</b>${pieces(x)}${prixBt(x)}</article>`).join('')}</div>`}${enTete ? '' : tout}
    <p class="note">${onglet === 'bourses' ? `${plein ? T.boursesAmis : T.boursesSous} ${T.boursesIci}<br>` : Portail.actif ? '' : `${T.unique}<br>`}${T.cosmetique}${Portail.actif ? '' : B.enTest ? `<br><b>${T.modeTest}</b>` : !B.disponible() ? `<br>${T.horsApp}` : ''}</p>${Portail.actif ? '' : `<button class="lien" data-a="restaurer">${T.restaurer}</button>`}`;
  const trouver = (id) => [...liste, D.COFFRET, D.COFFRE, ...tous].find((x) => x.id === id); let n; const la = () => n?.isConnected || (!!$('.article') && $('.panneau .onglets .actif')?.dataset.v === onglet), refaire = () => { if (la()) return boutique(onglet, $('.panneau .defile')?.scrollTop || 0, pour); const o = $('.article') && $('.panneau .onglets .actif'); if (o) boutique(o.dataset.v); };
  const equiper = async (x) => {
    if (onglet === 'cartes') { S.carte = x.id; if (ecran === 'accueil') Son.menu(S.carte); await chargerCarte(); }
    else if (onglet === 'tenues') { if (S.familles.includes(x.id)) { if (S.familles.length > 1) S.familles = S.familles.filter((f) => f !== x.id); } else S.familles.unshift(x.id); }
    else if (onglet === 'skins') K.s = x.id === 'nature' ? '' : x.id; else { const ote = choisi(x); for (const q of PIECES) if (ote) delete K[q]; else K[q] = x[q]; }
    sauver(); if (onglet !== 'cartes') await chargerTroupe(); };
  const enPartie = (n, article) => (ecran === 'jeu' || ecran === 'face') && (recu = { n: (recu?.n || 0) + n, article: recu?.article || article });      // un achat qui aboutit en pleine partie s'annonce au retour à l'accueil
const riche = (x) => { if (enPartie(x.n)) return; Son.jouer('achat'); Son.vibrer(2); feter(); toast(T.piecesRecues(nb(x.n))); const q = $('.accueil .bourse .pastille span'); if (q) q.textContent = nb(S.pieces); if (!pour || !la() || D.possede(pour) || S.pieces < pour.pieces) return refaire(); boutique(rayonDe(pour)); $(`.article [data-a=ouvrir][data-v=${pour.id}]`)?.click(); };      // `pour` : l'article pour lequel il manquait des pièces, sa carte se rouvre
  const gagne = async (x) => { if (enPartie(0, true)) return;
    Son.jouer('achat'); Son.vibrer(2); if (x.id === 'tout' && la()) { const avant = habits(); S.familles = [...new Set(['magie', ...S.familles, ...D.TENUES.map((t) => t.id)])]; S.carte = 'foire'; sauver(); await rhabiller(avant); if (la()) { accueil(); feter(); } return toast(T.achatOk); }      // la collection complète : toutes les familles montent dans la tour, et l'accueil le fête
    if (x === D.COFFRET && la()) { const avant = habits(); x.contenu.map(objetDe).filter((y) => !D.SKINS.includes(y)).forEach(porterGagne); await rhabiller(avant); if (la()) { accueil(); feter(); } return toast(T.achatOk); }      // le coffret : on se retrouve aussitôt sous la lune, avec la licorne
    if (S.achats.includes(x.produit) && la()) { if (!choisi(x)) await equiper(x); if (la()) { accueil(); feter(); } return toast(T.achatOk); }      // payé en euros : on le voit tout de suite, en grand
    toast(T.achatOk); if (x.id !== 'tout' && x !== D.COFFRET && la() && !choisi(x)) await equiper(x); refaire();
  };     // boutique quittée entre-temps : l'article est acquis, on ne dérange pas la partie
  n = panneau(T.boutique, corps, {
    onglet: (v) => boutique(v), choisir: async (v) => { await equiper(trouver(v)); Son.jouer('zip'); refaire(); },
    piece: async (v) => { const [id, q] = v.split(':'), x = trouver(id); if (K[q] === x[q]) delete K[q]; else K[q] = x[q]; sauver(); await chargerTroupe(); Son.jouer('zip'); refaire(); },
    ouvrir: (v) => { const x = trouver(v); if (x.neuf && !S.neufVus.includes(x.id)) { S.neufVus.push(x.id); sauver(); refaire(); } garder(x, () => gagne(x), refaire); }, chat: (i) => carteChat(D.CHATS[i], refaire),
    acheter: (v, b) => { const x = trouver(v); payerEuros(x, b, () => (onglet === 'bourses' && x !== D.COFFRE ? riche(x) : gagne(x))); },
    paquet: () => paquet(refaire),
    restaurer: async (_, b) => { if (b.disabled) return; if (!B.disponible()) { toast(T.horsApp); return; } b.disabled = true; b.style.opacity = .6; const neuf = {}, r = await B.restaurer(neuf); if (enPartie(neuf.n || 0, neuf.article)) return; if (neuf.n) toast(T.piecesRecues(nb(neuf.n))); if (r > 0 || (r !== -2 && !neuf.n)) toast(r < 0 ? T.pasPret : r ? T.restaure : T.rienRestaurer); refaire(); },
  });
  if (V.active() && D.videosRestantes('paquet')) $('.rondBt', n).after(noeud(`<button class="paquet" data-a="paquet" aria-label="${T.paquet}">${I.cadeau}${I.video}</button>`));
  B.reessayer(boutiqueNeuve); majVideo(); V.auRepos(repos); $('.defile', n).scrollTop = defile; const c = $('[data-coffre]', n);
  if (c) dessins = Promise.allSettled([dessins, (async () => { const L = [[2, 'jungle', .27, .37, .44], [1, 'dinos', .74, .38, .44], [2, 'magie', .30, .70, .50], [1, 'magie', .73, .71, .48]]; await Promise.all(L.map(([a, t]) => chargerFamille(a, t))); const r = c.getBoundingClientRect(), d = devicePixelRatio || 1; if (!r.width) return; c.width = r.width * d; c.height = r.height * d; const g = c.getContext('2d'); g.scale(d, d); L.forEach(([a, t, x, y, q], i) => { g.save(); g.translate(r.width * x, r.height * y); g.rotate(i % 2 ? .06 : -.06); dessinerAnimal(g, a, t, r.height * q, { ...etatNeutre(), humeur: 'joie', bouche: .7 }); g.restore(); }); })()]).then(() => {});
}

const repos = () => (Film.enGrand() ? null : (ecran === 'accueil' || ecran === 'fin') && !$('#chargement'));      // les seuls moments où une vidéo se prépare ; le film de la chute, qui s'enregistre, passe d'abord
const majVideo = () => { for (const n of [$('.panneau'), $('.voile.chatV')]) n?.classList.toggle('avecVideo', V.prete()); majMonde(); }, attendre = (t) => new Promise((ok) => setTimeout(ok, t));
const habits = () => ({ carte: S.carte, troupe: JSON.stringify([S.familles, S.look]) });
async function rhabiller(avant) { if (S.carte !== avant.carte) { if (ecran === 'accueil') Son.menu(S.carte); await chargerCarte(); } if (JSON.stringify([S.familles, S.look]) !== avant.troupe) await chargerTroupe(); }
const bobines = (k, n, neuf) => `<div class="bobines">${Array.from({ length: n }, (_, i) => `<i class="${i < k ? 'vu' : ''}${neuf && i === k - 1 ? ' neuf' : ''}">${I.video}</i>`).join('')}<i>${I.cadeau}</i></div>`;      // une par vidéo, le cadeau au bout
function finDuPret(puis, enFin) { const id = S.pret?.reste <= 0 ? S.pret.id : '', quoi = id && D.rendre(); if (!quoi) return null; sauver(); if (!enFin) toast(T.videoFin(nomDon(id))); return Promise.race([quoi === 'troupe' ? chargerTroupe() : chargerCarte().then(puis), attendre(2500)]).catch(() => {}); }
const relancerPub = () => { majVideo(); V.auRepos(repos, true); toast(T.videoIndispo); };      // touchée alors qu'elle n'est pas prête, ou périmée : une autre se prépare aussitôt
const videoPossible = (x) => V.prete() && D.videosPour(x) > 0 && D.videosRestantes('pret') > 0;
const offreDe = (n) => (n > 1 ? T.videoOffre(n, D.PRET) : T.videoDerniere), parJour = () => `<p class="note">${T.pubsJour(D.VIDEOS_JOUR.pret)}</p>`;
async function avancer(w, x, gagne, prete) { w.remove(); const avant = habits(); if (D.videoVue(x)) return gagne(); await rhabiller(avant); Son.jouer('libre', { v: .8 }); Son.vibrer(2); prete(); }
const plusUne = (x) => async () => { const avant = habits(), g = D.videoVue(x); if (g) porterGagne(x); await rhabiller(avant); return g ? T.achatOk : `${nomDon(x.id)} · ${T.videoPret(D.PRET)}`; };
function proposerVideo(x, gagne, prete, im = '') {
  const n = D.videosPour(x), vues = D.videosVues(x), monde = D.CARTES.includes(x), w = proposer(nomDon(x.id), `<div class="grandRare essai"${monde ? ` style="background:url(assets/cartes/${x.id}_vignette.webp) center / cover"></div>` : `>${im || apercuDon(x.id)}</div>`}${bobines(vues, n)}<p>${offreDe(n - vues)}</p>${n - vues > 1 ? parJour() : ''}`, () => avancer(w, x, gagne, prete), plusUne(x), 'gardeV');
}
const pubsChats = () => V.active() && D.cumul('parties') > 2;      // les pubs s'ouvrent après trois parties ; avant, un chat ne montre que son prix en pièces
const nomChat = (c) => T.qui[c.id][1], tuileChat = (c, humeur = 'calme', taille = 1.24) => `<canvas data-animal="${D.CHATS.indexOf(c)}" data-look='{"f":"chats"}' data-humeur="${humeur}" data-taille="${taille}"></canvas>`;
const resteChat = (c) => T.chatReste(c.pubs - D.videosVues(c), nomChat(c), D.videosVues(c) > 0);
function carteChat(c, fait = () => {}) {
  D.chatTouche(); const nom = nomChat(c); let charge = null, bouge = false;
  const contenu = (neuf) => {
    const a = D.possede(c), vues = D.videosVues(c), pubs = pubsChats(), peut = pubs && D.videosRestantes('chat') > 0;
    return a ? `<h2>${T.chatGagne(nom)}</h2><div class="grandRare essai">${tuileChat(c, 'joie')}</div><div class="boutons">${bouton('jouer', T.jouerChat, 'vert')}${bouton('retour', T.fermer, 'clair petit')}</div>`
      : `<h2>${nom}</h2><div class="grandRare essai">${tuileChat(c, neuf ? 'joie' : 'calme')}</div>${pubs ? `${bobines(vues, c.pubs, neuf)}<p>${resteChat(c)}</p><p class="note">${peut ? T.chatJour(D.VIDEOS_JOUR.chat) : T.chatDemain}</p>` : ''}<div class="boutons">${peut ? bouton('voir', T.regarder, 'vert', I.video) : ''}${bouton('retour', peut ? T.nonMerci : T.fermer, 'clair petit')}</div><button class="lien" data-a="pieces">${pubs ? T.ou : ''} ${I.piece}${nb(c.pieces)}</button>`;
  };
  const dessiner = (neuf) => { const d = $('.dedans', v); d.innerHTML = contenu(neuf); portraits(d); majVideo(); };
  const gagne = () => { bouge = true; charge = chargerTroupe().catch(() => {}); if (!v.isConnected) return; dessiner(); const e = noeud('<div class="eclair"></div>'); ui.append(e); setTimeout(() => e.remove(), 420); Son.jouer('rarePris', { v: .8 }); Son.voix(D.CHATS.indexOf(c), { v: .8, delai: .25 }); Son.vibrer(2); if (ecran === 'fin') scene.confettis(); };
  const v = voile(contenu(), {
    retour: () => { v.remove(); if (bouge) fait(); },
    voir: async () => { if (!V.prete()) return relancerPub(); if (!(await voirVideo(async () => { bouge = true; const g = D.pubChat(c); if (g) await chargerTroupe(); return g ? T.chatGagne(nom) : resteChat(c); }))) return; bouge = true; if (D.pubChat(c)) return gagne(); if (v.isConnected) dessiner(true); Son.jouer('libre', { v: .8 }); Son.vibrer(2); },
    pieces: () => { if (S.pieces < c.pieces) { Son.jouer('refus'); toast(T.pasAssez(nb(c.pieces - S.pieces))); if (sansPaquets()) return; v.remove(); if (bouge) fait(); return boutique('bourses'); } demander(T.confirmer(nom, nb(c.pieces)), T.valider, () => { if (D.payerChat(c)) gagne(); }); },
    jouer: async () => { D.jouerAvec(c); charge = chargerTroupe().catch(() => {}); await Promise.race([charge, attendre(2500)]); if (!v.isConnected) return; if (ecran === 'accueil') chezSoi(() => lancer('solo')); else lancer('solo'); },
  }, 'chatV'); v.refaire = () => dessiner(); portraits(v); majVideo(); if (!D.possede(c)) V.auRepos(repos, true);      // la carte est ouverte : la pub se prépare sans attendre
}
function retourVideo() { if (V.enVideo()) return; $('.voile.chatV')?.refaire?.(); majVideo(); if (!V.prete()) $('.fois2:not(.faite, .deChat, .offerte, .deGarder)')?.classList.add('faite', 'rien'); V.auRepos(repos); }
function enRetard(donner) { if (!repos() || V.enVideo()) return setTimeout(enRetard, 700, donner); Promise.resolve(donner()).then((mot) => { toast(mot); $('.voile.chatV')?.refaire?.(); if ($('.panneau')) boutiqueNeuve(); else if (ecran === 'accueil' && !$('.voile')) accueil(); }); }
async function voirVideo(donner) { const w = noeud('<div class="voile rideau"></div>'); ui.append(w); const muet = (!S.reglages.musique && !S.reglages.effets) || !!window.__autreMusique, r = await V.regarder(w, muet, () => enRetard(donner)); w.remove(); if (r !== 'vu') { toast(r === 'coupee' ? T.videoCoupee : T.videoIndispo); return false; } verifier.apres = Infinity; await attendre(300); verifier.apres = performance.now() + 600; return true; }      // le temps que le son du jeu revienne
function proposer(titre, corps, gagner, donner, cl = '') { const w = voile(`<h2>${titre}</h2>${corps}<div class="boutons">${bouton('voir', T.regarder, 'vert', I.video)}${bouton('retour', T.annuler, 'clair petit')}</div>`, { retour: () => { w.remove(); w.apres?.(); }, voir: async () => { if (await voirVideo(donner)) gagner(w); else w.remove(); } }, cl); portraits(w); return w; }
function envol(de, vers, compteur, a, b, signe = '') {
  const u = ui.getBoundingClientRect(), k = u.width / ui.offsetWidth, milieu = (e) => { const r = e.getBoundingClientRect(); return [(r.left + r.width / 2 - u.left) / k, (r.top + r.height / 2 - u.top) / k]; }, [x0, y0] = milieu(de), [x1, y1] = milieu(vers), N = 9;
  for (let i = 0; i < N; i++) {
    const p = noeud(`<i class="envol">${I.piece}</i>`), t = i / N * 6.3, dx = Math.cos(t) * 46, dy = Math.sin(t) * 34 - 18; ui.append(p); const an = p.animate([{ transform: `translate(${x0}px, ${y0}px) scale(.3)`, opacity: 0 }, { transform: `translate(${x0 + dx}px, ${y0 + dy}px) scale(1.15)`, opacity: 1, offset: .32, easing: 'cubic-bezier(.5, 0, .8, .5)' }, { transform: `translate(${x1}px, ${y1}px) scale(.7)`, opacity: 1 }], { duration: 620, delay: i * 45, fill: 'both', easing: 'cubic-bezier(.2, .8, .4, 1)' });
    an.onfinish = () => { p.remove(); Son.jouer('piece', { v: .5, r: 1 + i * .05, min: 0 }); if (compteur.isConnected) compteur.textContent = signe + nb(Math.round(a + (b - a) * (i + 1) / N)); };
  } Son.vibrer(1);
}
function pastillePub(v, b, env, occupe, P, { pres, forme, preteFin }) {
  const gain = $('.bourse .recap', v); if (!gain || occupe || b.dons.length) return; const offerte = D.suiteOfferte(), solo = P.mode === 'solo' && !P.joueur;
  const poser = (q, faire) => { gain.after(q); portraits(q); q.addEventListener('click', (e) => { if (q.classList.contains('faite')) return; geste = { a: 'pastille', t: e.timeStamp || performance.now(), x: e.clientX, y: e.clientY }; Son.jouer('touche'); faire(q); }); };
  const enMini = (x) => (D.CARTES.includes(x) ? 'deMonde' : 'deChat');
  if (preteFin && !D.possede(preteFin)) {      // l'essai vient de finir : c'est le moment où l'on sait si on veut le garder
    const x = preteFin, la = () => v.isConnected && ecran === 'fin', fini = (q) => { $('.envie', v)?.remove(); q.remove(); if (D.CARTES.includes(x)) Son.relancer(S.carte); }; $('.envie', v)?.remove();
    return poser(noeud(`<button class="fois2 deGarder ${enMini(x)}" aria-label="${T.garderQ(nomDon(x.id))}">${mini(x)}<span>${T.garderCourt}</span></button>`), (q) => { if (D.possede(x)) return fini(q); garder(x, async () => { if (!la()) return boutiqueNeuve({ n: 0, article: true }); const avant = habits(); porterGagne(x); await rhabiller(avant).catch(() => {}); Son.jouer('achat'); if (la()) { fini(q); feter(); } toast(T.achatOk); }, () => { if (la()) fini(q); }); });
  }
  if (solo && pres >= 0 && S.carte === P.carte && (offerte || (V.prete() && Portail.relever())) && D.suitePossible(P.tour.score, pres, forme)) { D.montrerSuite(); return poser(noeud(`<button class="fois2 deSuite${offerte ? ' offerte' : ''}">${offerte ? I.relever : I.video}<span>${offerte ? T.suite : T.suitePub}</span></button>`), () => carteSuite(P, b, v, pres)); }
  const visite = solo && D.inviter((x) => Portail.actif || !!prixDe(x));
  if (visite) return poser(noeud(`<button class="fois2 ${enMini(visite)} offerte" data-don="${visite.id}" aria-label="${T.essayer} : ${nomDon(visite.id)}">${mini(visite)}<span>${T.essayer}</span></button>`), async (q) => { if (!D.essaiOffert(visite)) return q.remove(); q.classList.add('faite'); v.classList.add('sourd'); const avant = habits(); D.essayer(visite); await Promise.race([rhabiller(avant), attendre(2500)]).catch(() => {}); if (v.isConnected && ecran === 'fin') lancer('solo'); });      // la visite du jour, gratuite : on y est aussitôt
  if (!V.prete()) return; const pair = D.cumul('parties') % 2 === 0, c = (pair && D.montrerChat()) || null, x = c ? null : D.montrerMonde(), chat = c || (!x && !pair && D.montrerChat()) || null;
  const suivre = () => { const e = $('.envie', v); if (!env?.bourse || !e) return; Object.assign(env, { n: S.pieces, pret: S.pieces >= env.a }); $('s', e).style.setProperty('--k', Math.min(1, env.n / env.a)); e.classList.toggle('pret', env.pret); };      // l'envie suit la bourse
  if (chat) { const compte = () => `${T.pub} ${D.videosVues(chat)}/${chat.pubs}`; return poser(noeud(`<button class="fois2 deChat" aria-label="${nomChat(chat)}. ${resteChat(chat)}">${tuileChat(chat, 'joie', 1.1)}<span>${compte()}</span></button>`), (q) => carteChat(chat, () => { suivre(); if (D.possede(chat)) { q.classList.add('faite'); q.innerHTML = I.valide; } else $('span', q).textContent = compte(); })); }
  if (!x) return; const n = D.videosPour(x), vues = D.videosVues(x);
  poser(noeud(`<button class="fois2 ${enMini(x)}" data-don="${x.id}" aria-label="${nomDon(x.id)}. ${offreDe(n - vues)}">${mini(x)}<span>${T.pub} ${vues}/${n}</span></button>`), (q) => { if (D.possede(x)) return q.remove(); D.mondeTouche(); if (!V.prete()) return relancerPub(); const ici = () => { $('.envie', v)?.remove(); q.remove(); feter(); }, la = () => v.isConnected && ecran === 'fin'; proposerVideo(x, async () => { const avant = habits(); porterGagne(x); await rhabiller(avant).catch(() => {}); if (la()) { Son.relancer(S.carte); toast(T.achatOk); ici(); } }, () => { if (la()) { Son.relancer(S.carte); q.remove(); } }); });
}
function carteSuite(P, b, bilan, pres) {
  const n = P.tour.score, q = P.tour.L.at(-1), offerte = D.suiteOfferte(), la = () => ecran === 'fin' && J.P === P && !P.suite && S.carte === P.carte && bilan.isConnected, e = pres > 0 ? prochain(P.carte, n, P.geste) : null; D.suiteTouchee();
  const v = voile(`<h2>${T.suiteQ}</h2><div class="grandRare essai"><canvas data-animal="${q.rang}" data-look='${JSON.stringify(q.tenue || {})}' data-humeur="joie" data-taille="1.24"></canvas></div><p>${e && !e.record && e.n - n <= 20 ? T.encoreBut(e.n - n, e.mot ? e.mot : e.qui ? T.libererMot(e.qui) : T.retrouverMot(T.qui[LEGENDES[P.carte][0]][0])) : T.suiteTxt(n)}</p><p class="note">${T.suiteNote(n, D.SUITE.pieces)}</p><div class="boutons">${bouton('voir', offerte ? T.suite : T.regarder, 'vert', offerte ? I.relever : I.video)}${bouton('retour', T.nonMerci, 'clair petit')}</div>`, {
    retour: () => v.remove(),
    voir: async () => {
      if (!offerte) { if (!V.prete()) return relancerPub(); if (!(await voirVideo(() => { D.suiteVue(); if (la()) { reprendreTour(P); return T.suite; } return `+${enPieces(D.offrirPieces(Math.max(D.SUITE.pieces, b.pieces)))}`; }))) return; }      // la réponse arrive trop tard et la partie est quittée : des pièces à la place
      D.suiteVue(); if (!la()) { if (!offerte) { const g = D.offrirPieces(Math.max(D.SUITE.pieces, b.pieces)); enRetard(() => `+${enPieces(g)}`); } return v.remove(); } v.remove(); reprendreTour(P);
    },
  }, `chatV suiteV${offerte ? ' offerte' : ''}`); portraits(v); majVideo();
}
function paquet(refaire) {
  const L = D.lots(), P = L.filter((l) => l.q === 'pieces'), part = (q) => L.find((l) => l.q === q)?.p, lot = (im, mot, p) => (p ? `<div>${im}<b>${mot}</b><em>${p}${asie() ? '' : ' '}%</em></div>` : '');
  const w = proposer(T.paquet, `<div class="gros paquetG">${I.cadeau}</div><div class="lots">${lot(I.piece, `${P[0].n}–${P.at(-1).n}`, P.reduce((s, l) => s + l.p, 0))}${lot(`<canvas data-animal="1" data-look='{"f":"copains"}' data-taille="1.4" data-ombre="#1d3f7d"></canvas>`, T.lotRare, part('doudou'))}${lot(I.sac, T.lotPret, part('pret'))}</div>`, async () => {
    const avant = habits(), solde = S.pieces, r = D.ouvrirPaquet(), d = $('.dedans', w), g = $('.paquetG', w); w.apres = refaire; $('.lots', w).style.visibility = $('.boutons', w).style.visibility = 'hidden'; g.classList.add('ouvre'); Son.jouer('ola2', { v: .5 }); Son.vibrer(1); if (r.q === 'pret') { if (r.gagne) porterGagne(r.x); await rhabiller(avant); } await attendre(r.q === 'pret' ? 500 : 900); if (!w.isConnected) return;
    const im = r.q === 'pieces' ? `<div class="gros paquetG">${I.piece}</div>` : r.q === 'doudou' ? `<div class="grandRare r${r.v.rare} c${cadreDe(r.v)}"><canvas data-animal="${r.v.rang}" data-look='${JSON.stringify(r.v.look)}' data-taille="1.5" data-dy=".09" data-humeur="joie"></canvas></div>` : `<div class="grandRare essai"${D.CARTES.includes(r.x) ? ` style="background:url(assets/cartes/${r.x.id}_vignette.webp) center / cover"` : ''}>${D.CARTES.includes(r.x) ? '' : apercuDon(r.x.id)}</div>`;
    d.innerHTML = `<h2>${r.q === 'pieces' ? `+${nb(r.n)}` : r.q === 'doudou' ? nomDe(r.v) : nomDon(r.x.id)}</h2>${im}${r.q === 'doudou' ? `<p>${T.albumPlus}</p>` : r.q === 'pret' ? `${r.gagne ? '' : bobines(D.videosVues(r.x), D.videosPour(r.x))}<p>${r.gagne ? T.achatOk : T.videoPret(D.PRET)}</p>` : ''}<div class="boutons">${bouton('retour', T.fermer, 'clair petit')}</div>`; portraits(d);
    const c = noeud('<div class="eclair"></div>'); ui.append(c); setTimeout(() => c.remove(), 420); Son.jouer(r.q === 'doudou' ? 'rarePris' : 'libre', { v: .8 }); Son.vibrer(2); if (r.q === 'pieces') { const s = $('.panneau .solde'); if (s) envol($('.paquetG', w), s.parentNode, s, solde, solde + r.n); } else if (r.q === 'doudou') Son.voix(r.v.rang, { v: .8, delai: .2 });
  }, async () => { const avant = habits(), r = D.ouvrirPaquet(); if (r.gagne) porterGagne(r.x); await rhabiller(avant); return r.q === 'pieces' ? `+${enPieces(r.n)}` : r.q === 'doudou' ? nomDe(r.v) : `${nomDon(r.x.id)} · ${r.gagne ? T.achatOk : T.videoPret(D.PRET)}`; });
}
function porterGagne(x) { if (D.CARTES.includes(x)) S.carte = x.id; else if (D.TENUES.includes(x)) { if (!S.familles.includes(x.id)) S.familles.unshift(x.id); } else if (D.SKINS.includes(x)) S.look.s = x.id; else for (const q of PIECES) S.look[q] = x[q]; sauver(); }
const ongletsT = (o) => `<div class="onglets">${['album', 'creatures', 'missions', 'records'].map((x) => `<button data-a="onglet" data-v="${x}" class="${o === x ? 'actif' : ''}">${T[x]}</button>`).join('')}</div>`;
const cadres = (x, k) => { const N = CADRES[x.rare - 1], c = cadreDe(x), but = N[c]; return `<div class="cadres">${N.map((n, i) => `<i class="c${i + 1} ${k >= n ? '' : 'loin'}">${n}</i>`).join('<s></s>')}</div>${but ? `<p class="note" style="margin-top:4px">${T.versCadre(but - k, c + 1)}</p>` : `<p class="note" style="margin-top:4px">${T.cadreMax}</p>`}`; };
const attendu = () => (S.jour?.d === D.jourISO() && !S.jour.pris && D.cumul('parties') > 1 ? vedette(S.jour.id) : null);      // celui que l'accueil montre déjà : en tête de l'album, avec son nom
const carteDe = (x, neufs) => { const k = prises(x) || (x === attendu() ? 1 : 0); return `<button class="carte r${x.rare} c${cadreDe(x)} ${k ? '' : 'ombre'} ${neufs.includes(x.id) ? 'neuf' : ''}" data-a="voir" data-v="${x.id}"><canvas data-animal="${x.rang}" data-look='${JSON.stringify(x.look)}' data-taille="1.55" data-dy=".1" data-humeur="${k ? 'joie' : 'calme'}"></canvas><span>${k ? nomDe(x) : x.fete ? T.fetes[x.fete] : '?'}</span>${k > 1 ? `<em>×${k}</em>` : ''}</button>`; };
function album() {
  const neufs = [...S.albumNeuf]; if (neufs.length) { S.albumNeuf = []; sauver(); } const n = combien(), or = enOr(), plein = n === VEDETTES.length, pr = D.PRIX_ALBUM[S.albumPrix] && D.cadeauDe(D.PRIX_ALBUM[S.albumPrix]), w0 = attendu(), L = [...VEDETTES].sort((a, b) => (b === w0) - (a === w0) || a.rare - b.rare), F = [...FESTIFS].sort((a, b) => (b === w0) - (a === w0)), M = mots(S.geste);
  panneau(T.trophees, `${ongletsT('album')}<div class="fiche"><div class="milieu"><b>${plein ? T.cadresOr : T.albumTitre} ${plein ? or : n}/${VEDETTES.length}</b>${jauge((plein ? or : n) / VEDETTES.length)}<small>${pr ? T.albumPrix(Math.max(1, pr.a - n), pr.don ? nomDon(pr.don) : enPieces(pr.pieces)) : or === VEDETTES.length ? T.albumPlein : M.dorer}</small></div>${pr ? I.cadeau : I.couronne}</div>
    <div class="album">${L.map((x) => carteDe(x, neufs)).join('')}</div><p class="note">${M.albumNote}</p>
    <h3>${T.fetes.titre}</h3><div class="album fetes">${F.map((x) => carteDe(x, neufs)).join('')}</div>`, {
    onglet: trophees, voir: (id) => { const x = vedette(id), k = prises(x), vu = k || x === attendu(); if (vu) Son.voix(x.rang, { v: .8 }); const w = voile(`<h2>${vu ? nomDe(x) : '???'}</h2><div class="grandRare r${x.rare} c${cadreDe(x)} ${vu ? '' : 'ombre'}"><canvas data-animal="${x.rang}" data-look='${JSON.stringify(x.look)}' data-taille="1.5" data-dy=".09" data-humeur="${k ? 'joie' : 'calme'}"></canvas></div><p>${x.fete ? T.fetes[x.fete] : T.rarete[x.rare]}${k ? ` · ${M.attrapeFois(k)}` : ''}</p>${k && !x.fete ? cadres(x, k) : `<p class="note" style="margin-top:4px">${x.fete && festif() !== x ? T.fetes.revient : M.pasEncore}</p>`}<div class="boutons">${bouton('fermer', T.fermer, 'clair petit')}</div>`, { fermer: () => w.remove() }); portraits(w); },
  });
}
function trophees(o) { if (o === 'album') return album(); if (o === 'records') return records(); if (o === 'missions') return missions(); creatures(); }
function creatures() {
  panneau(T.trophees, `${ongletsT('creatures')}<p class="note" style="margin-top:-4px">${mots(S.geste).creaturesNote}</p>${D.CARTES.map((c) => { const l = D.legendeDe(c.id, S.geste), nom = LEGENDES[c.id][0], N = T.qui[nom], a = D.possede(c), b = butIci(c.id, l, S.geste), port = S.invites.includes(nom);
    return `<div class="fiche leg"><canvas data-legende="${c.id}"></canvas><div class="milieu"><b>${l.etoiles ? N[1] : T.objectif(N[0])}</b><small>${T.carte[c.id]}${b ? ` · ${T.hauteur(b).replace(' ', '\u00a0')}` : ''}</small>${l.etoiles ? etoiles(l.etoiles) : l.best ? jauge(l.best / b) : ''}<div>${l.etoiles ? `<button class="puce ${port ? 'pris' : ''}" data-a="inviter" data-v="${nom}">${port ? I.valide + T.dansTroupe : T.inviter}</button>` : a ? (S.carte === c.id ? '' : `<button class="puce" data-a="aller" data-v="${c.id}">${T.yAller}</button>`) : `<button class="puce" data-a="monde" data-v="${c.id}">${T.voirMonde}</button>`}</div></div></div>`; }).join('')}`, {
    onglet: trophees, inviter: async (v) => { if (S.invites.includes(v)) S.invites = S.invites.filter((x) => x !== v); else { S.invites.push(v); Son.voix(3); toast(T.rejoint(T.qui[v][1])); } sauver(); const p = $('.panneau'); await chargerTroupe(); if (p?.isConnected) creatures(); },
    aller: async (v) => { S.carte = v; if (ecran === 'accueil') Son.menu(S.carte); sauver(); const p = $('.panneau'); await chargerCarte(); if (p?.isConnected) creatures(); }, monde: (v) => { boutique('cartes'); const q = $(`.panneau .article [data-a=ouvrir][data-v=${v}]`); q?.scrollIntoView({ block: 'center' }); q?.click(); },      // droit à sa carte
  });
}
function missions() {
  const pal = D.PALIERS[S.palier] && D.cadeauDe(D.PALIERS[S.palier]), M = mots(S.geste), total = D.cumul('total');
  panneau(T.trophees, `${ongletsT('missions')}${S.missions.map((m) => `<div class="fiche"><div class="milieu"><b>${M.mis[m.t](D.butMission(m, S.geste))}</b>${jauge(m.fait / m.n)}</div><span class="val">${m.p}${I.piece}</span></div>`).join('')}
    ${pal ? `<h3>${T.paliers}</h3><div class="fiche">${I.cadeau}<div class="milieu"><b>${pal.don ? nomDon(pal.don) : enPieces(pal.pieces)}</b>${jauge(total / pal.a)}<small>${M.palierSuivant(Math.max(1, pal.a - total))}</small></div></div>` : ''}
    <h3>${T.succes} ${S.succes.length}/${D.LISTE_SUCCES.length}</h3>${[...D.LISTE_SUCCES].sort((a, b) => (S.succes.length > 20 ? S.succes.includes(a) - S.succes.includes(b) : 0)).map((k) => `<div class="fiche ${S.succes.includes(k) ? '' : 'off'}">${S.succes.includes(k) ? I.coupe : I.cadenas}<div class="milieu"><b>${M.suc[k][0]}</b><small>${M.suc[k][1]}</small></div></div>`).join('')}`, { onglet: trophees });
}
function records(qui = null, geste = S.geste) {
  revenir(); const s = D.statsDe(qui, geste), X = mots(geste).s, quoi = geste === 'pichenette' ? geste : '', rang = C.cote(quoi).rang, L = S.profils.length ? [{ id: '', nom: T.toi, avatar: '0copains' }, ...S.profils].map((p) => ({ ...p, best: D.statsDe(p.id, geste).best })).sort((a, b) => b.best - a.best) : [];
  panneau(T.trophees, `${ongletsT('records')}${choixGeste(geste)}
    ${L.map((p, i) => `<div class="fiche joueur${(qui || '') === p.id ? ' actif' : ''}"><button class="qui" data-a="qui" data-v="${p.id}" aria-pressed="${(qui || '') === p.id}"><span class="rang" style="color:${['#d99a00', '#8391a8', '#b8692f'][i] || '#8391a8'}">${i === 0 && p.best ? I.couronne : i + 1}</span><span class="av"><canvas ${avatar(p.avatar)} data-taille="1.16" data-dy=".08" data-humeur="${i === 0 && p.best ? 'joie' : 'calme'}"></canvas></span><span class="milieu"><b class="nom ${p.nom.length > 8 ? 'long' : ''}">${echappe(p.nom)}</b><span class="val">${p.best || '–'}</span></span></button>${p.id && p.id === qui ? `<button class="oter" data-a="supprimer" data-v="${p.id}" aria-label="${T.supprimer}">${I.corbeille}</button>` : ''}<button class="puce bleu" data-a="jouer" data-v="${p.id}">${T.jouerAvec}</button></div>`).join('')}
    <div class="boutons aPlusieurs">${bouton('passer', T.passe, 'clair petit')}${Portail.actif ? '' : bouton('code', T.entrerCode, 'clair petit')}${S.profils.length < 8 ? bouton('ajouter', T.ajouter, 'clair petit') : ''}${C.disponible() ? bouton('monde', rang ? T.placeMonde(nb(rang)) : T.mondial, 'clair petit') : ''}</div>
    <dl>${[['best', s.best], ['total', s.total], ['parties', s.parties], ['temps', duree(s.temps)], ['longue', duree(s.longue)], ['parfaits', s.parfaits], ['serie', s.serie], ['geants', s.geants], ['sauves', s.sauves], ['penche', s.penche.toFixed(0) + '°'], ['unpoint', s.unpoint]].map(([k, v]) => `<dt>${X[k]}</dt><dd>${v}</dd>`).join('')}</dl>`, {
    onglet: trophees, qui: (v) => records(v || null, geste), geste: (g) => records(qui, g), passer: () => { duel = null; lancer('duel'); },      // le premier pose un score, « À toi ! » passe la main au suivant avec les mêmes doudous
    code: saisirCode, ajouter: () => nouveauJoueur(), monde: async () => { if (!(await C.montrer(quoi))) toast(T.sansCentre); }, jouer: (id) => (id ? lancer('potes', id) : lancer('solo')),
    supprimer: (id) => demander(T.supprimerQ(D.profil(id).nom), T.supprimer, () => { D.supprimerProfil(id); records(null, geste); }, ''),
  });
}
const AVATARS = ['0copains', '2koala', '3copains', '1magie', '2jungle', '1copains', '0dinos', '3ferme', '0jungle', '2banquise'];
const avatar = (a) => `data-animal="${+a[0]}" data-tenue="${a.slice(1)}"`;
function saisirCode() {
  const v = voile(`<h2>${T.entrerCode}</h2><p>${T.codeAide}</p><input type="text" enterkeyhint="go" maxlength="1000" placeholder="XXXXX-XXXXX" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="${T.entrerCode}"><div class="boutons">${bouton('ok', T.relever, '')}${bouton('retour', T.annuler, 'clair petit')}</div>`, { retour: () => v.remove(), ok: () => { const d = decoder($('input', v).value); if (!d) { Son.jouer('refus'); toast(ancien ? T.codeAncien : T.codeFaux); $('input', v).focus(); return; } champion = null; lancer('code', null, d.graine, d.score, true); } }); $('input', v).focus();
}
function nouveauJoueur(suite = (p) => records(p.id)) {
  let av = AVATARS.find((a) => a !== '0copains' && !S.profils.some((p) => p.avatar === a)) || AVATARS[0]; const v = voile(`<h2>${T.ajouter}</h2><input type="text" enterkeyhint="done" maxlength="12" placeholder="${T.pseudo}" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" aria-label="${T.pseudo}"><p>${T.choisirAvatar}</p><div class="avatars">${AVATARS.map((a) => `<button data-a="av" data-v="${a}" class="${a === av ? 'actif' : ''}" aria-label="${T.qui[nomPerso(+a[0], a.slice(1))][1]}"><canvas ${avatar(a)} data-taille="1.16" data-dy=".08"></canvas></button>`).join('')}</div><div class="boutons">${bouton('ok', T.valider, 'vert')}${bouton('retour', T.annuler, 'clair petit')}</div>`, {
    av: (x, b) => { av = x; v.querySelectorAll('.avatars .actif').forEach((n) => n.classList.remove('actif')); b.classList.add('actif'); Son.voix(+x[0]); }, retour: () => v.remove(), ok: () => { const n = $('input', v).value.trim(); if (!n) { $('input', v).focus(); return; } const p = D.ajouterProfil(n, av); v.remove(); suite(p); },
  }); portraits(v);
}
function reglages() {
  const R = S.reglages, v = voile(`<h2 style="margin-bottom:14px">${T.reglages}</h2><label class="reglage">${T.musique}<span class="glissiere"><input type="range" min="0" max="1" step=".05" value="${R.musique}" data-r="musique"><i></i></span></label><label class="reglage">${T.effets}<span class="glissiere"><input type="range" min="0" max="1" step=".05" value="${R.effets}" data-r="effets"><i></i></span></label>${Portail.actif ? '' : `<div class="reglage"><span id="vib">${T.vibrations}</span><button class="bascule" role="switch" aria-labelledby="vib" aria-checked="${R.vibrations}" data-a="vib"></button></div>`}<div class="reglage langues">${Object.keys(LANGUES).map((l) => `<button data-a="lg" data-v="${l}" class="${langue === l ? 'actif' : ''}" aria-pressed="${langue === l}">${l.toUpperCase()}</button>`).join('')}</div><div class="boutons">${bouton('aide', T.aide, 'clair petit')}${bouton('fermer', T.fermer, 'clair petit')}</div><p class="note" data-a="mesure">${T.credits}</p>${Portail.actif ? '' : `<div class="liensR"><button class="lien" data-a="conf">${T.confidentialite}</button>${V.active() ? `<button class="lien" data-a="signaler">${T.signalerPub}</button>` : ''}</div>`}`, {
    signaler: () => { location.href = `mailto:contacticebergapp@gmail.com?subject=${encodeURIComponent(`Koalaska · ${T.signalerPub}`)}`; }, vib: (_, b) => { R.vibrations = !R.vibrations; b.setAttribute('aria-checked', R.vibrations); sauver(); Son.vibrer(1); }, lg: (l) => { R.langue = l; sauver(); choisirLangue(l); v.remove(); if (ecran === 'accueil') accueil(); else if (J.P?.pause) { fermerVoiles(); J.P.pause = false; pause(); } reglages(); }, fermer: () => v.remove(), aide, mesure: () => { if (Mesure.appui() && V.essayer()) toast(T.videosEssai); }, conf: async () => { try { const d = new DOMParser().parseFromString(await fetch('confidentialite.html').then((r) => r.text()), 'text/html'), w = voile(`<div class="lecture">${(d.getElementById(langue) || d.getElementById('en')).innerHTML}</div><div class="boutons">${bouton('fermer', T.fermer, 'clair petit')}</div>`, { fermer: () => w.remove() }); } catch {} },
  });
  v.querySelectorAll('input').forEach((i) => { const f = () => i.parentNode.style.setProperty('--v', i.value); f(); i.oninput = () => { R[i.dataset.r] = +i.value; f(); Son.reveiller(); if (i.dataset.r === 'musique') Son.rendreMusique(); Son.volumes(); }; i.onchange = () => { sauver(); if (i.dataset.r === 'effets') Son.voix(0); }; });
}
function aide() { const g = J.P?.geste || S.geste, v = voile(`<h2>${T.aide}</h2><div style="text-align:left;margin-top:12px">${mots(g).regles.map((r, i) => `<div class="fiche regle"><span class="rang">${(g === 'glisse' ? [I.geste, I.etoile, I.penche, I.album] : [I.geste, I.penche, I.fleche, I.album])[i]}</span><div class="milieu">${r}</div></div>`).join('')}</div><div class="boutons">${bouton('fermer', T.fermer, 'clair petit')}</div>`, { fermer: () => v.remove() }); }

let enRoute = Promise.resolve(), enCharge = 0;
function chargerCarte(avant) { document.documentElement.style.setProperty('--autour', `url(${new URL(`../assets/cartes/${ici()}_ciel.webp`, import.meta.url).href})`); enCharge++; return enRoute = enRoute.catch(() => {}).then(() => avant?.()).then(() => Promise.all([scene.idCarte === ici() ? null : scene.carte(ici()), chargerLegende(ici())])).then(() => { preparerTout(fond, fond.id, scene.l); repeterMonde(); }).finally(() => { enCharge--; }); }
function repeterMonde() { Glisse.repeterMonde(); if (S.geste === 'pichenette') Pichenette.repeterMonde(); }
const nomsDe = (t) => t ? t.flatMap((L, r) => L.map((x) => nomPerso(r, x))) : [];
let demandee = 0;      // deux demandes coup sur coup : seule la dernière compte
async function chargerTroupe() { const moi = ++demandee, n = D.tirerTroupe(); await Promise.all(n.flatMap((L, r) => L.map((x) => chargerFamille(r, x)))); await chargerFamille(0, D.tenueDe()); const hot = hote(); if (hot) await chargerFamille(hot.rang, hot.look); if (moi !== demandee) return; troupe = n; for (let d; d !== dessins;) await (d = dessins); if (moi !== demandee) return; garderSeulement([LEGENDES[S.carte][0], nomPerso(0, D.tenueDe()), ...(hot ? [nomPerso(hot.rang, hot.look)] : []), ...nomsDe(n), ...nomsDe(J.P?.troupe), ...nomsDe(F.F?.troupe), ...(J.P?.gardes || []).map(([r, l]) => nomPerso(r, l))]); chauffer(n); }
let tourChauffe = 0;
function chauffer(L) { const moi = ++tourChauffe, F = L.flatMap((t, r) => t.map((x) => [r, x])); (function un() { if (moi !== tourChauffe || !F.length) return; prechauffer(...F.shift(), scene?.amb, scene?.pres); setTimeout(un, 60); })(); }
function renouveler(chat) { if (chat || S.familles.length > 2 || S.invites.length) chargerTroupe().catch(() => {}); }

const salut = [];
function olaAccueil(son) { acces = 0; if (salut.length) return; [0, 1, 2].forEach((i) => salut.push({ i, t: .05 + i * .085, son })); if (son) Son.jouer('ola', { v: .6, min: 0 }); }
let danse = 0, pas = 0;
const jouet = { but: 0, x: 0, v: 0, th: 0, om: 0, tenu: false };
function balancer(dt, l) {
  const j = jouet; if (!(dt > 0)) return j;      // deux images à la même heure : rien ne bouge (sinon, division par zéro)
  if (!j.tenu) j.but *= Math.exp(-dt * 2.2); for (let n = Math.max(1, Math.ceil(dt / .008)), h = dt / n, i = 0; i < n; i++) { const v0 = j.v; j.v += ((j.but - j.x) * 260 - j.v * 26) * h; j.x += j.v * h; j.om += (-(j.v - v0) / h / l * .75 - j.th * 34 - j.om * 3.4) * h; j.th = borne(j.th + j.om * h, -.42, .42); if (Math.abs(j.th) >= .42) j.om = 0; }
  const la = Math.abs(j.th); if (la > .24 && !j.cri) { j.cri = true; Son.voix(1, { v: .4, r: 1.15 }); Son.jouer('craque', { v: .4 }); Son.vibrer(1); } else if (la < .06) j.cri = false; return j;
}
let demo = null, cote = 1; const DEMO = { vol: .26, retour: 1.10, fin: 1.54 };
function montrerGeste(s, t = 0) { if (demo?.g === 'pichenette') { demo.suite = true; return; } demo = { g: S.geste, s: s || (cote = -cote), t, bruit: 0 }; acces = 0; }      // un doudou en plein vol finit son tour, le geste suivant se montre après
function pasDemo(i, h, k, l) {
  const d = demo, u = d.t - DEMO.vol, r = borne((d.t - DEMO.retour) / (DEMO.fin - DEMO.retour), 0, 1);
  if (i) return { x: 0, y: u < 0 ? 0 : -Math.min(h, 48 * k * u * u) + h * (2.6 * r - 1.6 * r * r), a: 0 };
  if (u < 0) return { x: d.s * k * .35 * (d.t / DEMO.vol) ** 2, y: 0, a: 0 }; if (r <= 0) return { x: d.s * k * (.35 + 15 * u), y: k * (6 * u - 8.5 * u * u), a: d.s * 8 * u };
  const v = (1 - r) ** 3; return { x: d.s * (l * .5 + h) * v, y: k * 1.6 * r * (1 - r), a: d.s * v * .5 };
}
const CHAPEAU_HAUT = { toque: .60, bonnetnoel: .46, bonnet: .44, cotillon: .55, antennes: .34, casque: .12, hautdeforme: .60, limier: .42, stetson: .36 }, COIFFE_HAUT = { couronne: .24, fleurs: .16, tricorne: .16 };      // la tour de l'accueil laisse la place du chapeau sous le titre
function vitrine(dt) {
  const t = scene.t, th = Math.sin(t * 1.15) * .05 + Math.sin(t * 2.3) * .018, r0 = scene.c.getBoundingClientRect(), bas = $('.bas'), ti = $('.titre'); if (bas && ti && !ui.querySelector('.panneau')) { scene.vH = ti.getBoundingClientRect().bottom - r0.top; scene.vB = bas.getBoundingClientRect().top - r0.top; }
  const h0 = scene.vH ?? scene.h * .28, H = Math.max(120, (scene.vB ?? scene.h * .66) - h0), yS = h0 + H * .655; scene.yEau = yS + H * .10; scene.maj(dt); scene.effacer(); scene.dessinerFond(th); scene.ambiance(); scene.debut();
  const g = scene.g, l = scene.l, w = Math.min(H * .78, l * 1.05); const dm = demo; if (dm && (dm.t += dt) > (dm.g === 'glisse' ? 1.3 : DEMO.fin)) { demo = null; if (dm.g !== 'glisse') { Son.jouer('toc', { v: .35, r: 1.1 }); for (let i = 0; i < 3; i++) scene.etatDe('v' + i).sv -= 4; } if (dm.suite) montrerGeste(); }
  if (demo?.g === 'glisse' && !jouet.tenu) jouet.but = demo.s * l * .19 * Math.sin(demo.t / 1.3 * 6.283); const saute = demo === dm && dm?.g === 'pichenette'; if (saute && !dm.bruit && dm.t > DEMO.vol) { dm.bruit = 1; Son.jouer('pop', { v: .6 }); Son.vibrer(0); } if (saute && dm.bruit === 1 && dm.t > DEMO.vol + .2) { dm.bruit = 2; Son.jouer('toc', { v: .4 }); for (const i of [1, 2]) scene.etatDe('v' + i).sv -= 5; }
  const jo = balancer(dt, l); if (Math.abs(jo.v) > 40 && Math.random() < dt * 24) scene.part({ k: 'goutte', x: (jo.x - Math.sign(jo.v) * w * .5) / scene.s + scene.cam.x, y: .1, vx: -jo.v / scene.s * .25, vy: 1.5 + Math.random() * 2, g: 12, r: .05 + Math.random() * .06, vie: .7, coul: '#eafcff', f: .99 }); g.save(); g.translate(l / 2 + jo.x, yS); g.rotate(-th - jo.v / l * .035); if (scene.banquise) g.drawImage(scene.banquise, -w * .56, -w * .12 * .75, w * 1.12, w * .87);
  const mu = Son.mesure(), temps = mu === null ? 0 : (mu * 4) % 1; danse += ((mu === null ? 0 : 1) - danse) * Math.min(1, dt * 3); if (mu !== null) pas = Math.sin(Math.PI * temps);      // ils se posent sur chaque temps de la musique
  acces += dt; if (acces > 5.5) olaAccueil(false); const tn = D.tenueDe(), hot = hote(), rangs = [2, 1, hot ? hot.rang : 0], th3 = hot ? hot.look : tn, k = H * .625 / rangs.reduce((n, r) => n + ANIMAUX[r].hauteur * .82, (hot && COIFFE_HAUT[th3.t]) || CHAPEAU_HAUT[th3.t] || 0); let y = -H * .012, dec = 0; g.rotate(-th * 1.1);
  const pench = !saute ? 0 : dm.s * .15 * (dm.t < DEMO.vol ? Math.sin(dm.t / DEMO.vol * 1.571) : Math.exp((DEMO.vol - dm.t) * 9));
  rangs.forEach((r, i) => {
    const F = ANIMAUX[r], D1 = F.diametre * k, e = scene.etatDe('v' + i), pli = (jo.th + pench) * (.5 + i * .5), pd = saute ? pasDemo(i, ANIMAUX[rangs[0]].hauteur * k * .82, k, l) : null, o = salut.find((q) => q.i === i); if (o && (o.t -= dt) <= 0) { salut.splice(salut.indexOf(o), 1); e.sv += 9; e.ola = 1.15; e.joie = .5; e.saut = { t: 0, h: i === 2 ? .42 : .14, d: i === 2 ? .36 : .24 }; if (o.son) { Son.noteOla([7, 4, 0][i]); if (i === 2) { Son.voix(r, { delai: .06 }); scene.parfait((jo.x + Math.sin(jo.th * 1.5) * k * 4) / scene.s, (scene.yEau - (yS + y)) / scene.s, 1.9, 2 + Math.random() * 6 | 0); } } }
    scene.vivre(e, { x: 0, y: 0, a: 0 }, dt, { cible: { x: Math.sin(t * .7) * 3, y: 1.5 + Math.cos(t * .5) }, danger: Math.min(1, Math.abs(jo.th) * 2.6), pente: jo.th * 2 }); if (e.saut) { const u = (e.saut.t += dt) / e.saut.d; if (u >= 1) e.saut = null; else dec += e.saut.h * 4 * u * (1 - u) * k; }
    dec += pas * danse * k * (.05 + .02 * i); const h2 = F.hauteur * k * .41; y -= h2; g.save(); if (pd) { g.translate(pd.x, -pd.y); if (!i) { e.humeur = 'joie'; e.bouche = .8; e.bras = 1; } } g.translate(Math.sin(t * 1.3 + i) * k * .03 * i + Math.sin(pli) * -y * .85, y * (1 - (1 - Math.cos(pli)) * .8) - dec); g.rotate(Math.sin(t * 1.3 + i * .7) * .018 * i + pli + (pd ? pd.a : 0)); const te = i === 2 ? th3 : tn; if (i && !(pd && i === 1)) ombrePortee(g, r, te, D1 * 1.04); dessinerAnimal(g, r, te, D1, e); modeler(g, r, te, D1, 0, scene.amb); g.restore(); y -= h2; dec -= e.s * F.hauteur * k * .8;
  }); g.restore();
  scene.fond.vagues(g, t, -4, l + 4, scene.ecranY(0), 3.2 * scene.s, l, 1, 1, 3, 1.1); scene.particules();
}
const PALIERS = [[0, 2.5, 1], [0, 2, .8], [0, 1.7, .68], [0, 1.5, .56], [0, 1.3, .44]], ECRANS = [1 / 144, 1 / 120, 1 / 90, 1 / 60];
const flux = { prevu: null, t: [], n: 0, sur: 0, ref: 0, rates: 0, mal: 0, fige: false }; let fluxDuo = { ...flux, t: [] };      // à deux, on dessine deux mondes : le réglage du duel n'abîme jamais celui du jeu seul
function palier(n, f = flux) { f.n = n; const [demi, dpr, q] = PALIERS[n]; for (const sc of F.F ? F.F.cotes.map((c) => c.scene) : [scene]) { sc.demi = demi; sc.fond.qualite = q; if (n > 1 && f === flux) Film.couper(); if (sc.dprMax !== dpr) { sc.dprMax = dpr; const y = sc.yEau; sc.mesurer(); if (ecran === 'accueil') sc.yEau = y; } } }
const cadence = (hz) => { try { if (!window.IcebergBords?.cadence) return false; window.IcebergBords.cadence(hz); return true; } catch { return false; } };
function surveiller(brut) {
  const f = ecran === 'face' ? fluxDuo : flux, joue = boucle.enJeu; if ((!joue && ecran !== 'accueil') || f.prevu !== null || f.fige || brut > .2 || performance.now() < flux.des) return; f.t.push(brut); f.d = (f.d || 0) + brut; if (f.d < 1.25 || f.t.length < 20) return;      // on juge sur une durée : un téléphone qui rame est aidé aussi vite qu'un autre
  const V = f.t, n = V.length, T = [...V].sort((a, b) => a - b), base = ECRANS.reduce((a, b) => (Math.abs(b - T[n * .1 | 0]) < Math.abs(a - T[n * .1 | 0]) ? b : a)), sautees = V.filter((x, i) => x > base * 1.45 && (x > .0205 || !(V[i - 1] > base * 1.45))).length / n, m = f.d / n, mil = T[n >> 1]; f.t = []; f.d = 0; if (!joue && mil < .024) return;      // l'accueil ne coûte pas autant que le jeu : il ne compte que s'il rame vraiment
  if (f.ref && f.lieu !== joue) ; else if (f.ref && m > f.ref * .95) { if (f.essai !== f.n) { f.essai = f.n; f.rates += f.saut; } if (f.rates > 1) { f.fige = true; return prevoir(f.sur, f); } } else { f.rates = 0; f.sur = f.n; if (f === flux) S.finesse = f.n; }      // alléger n'a rien changé (économie d'énergie, téléphone chaud) : autant garder la belle image
  f.mal = mil > .0205 ? 2 : sautees > .08 ? f.mal + 1 : 0; if (f.mal < 2) { if (!f.mal) { f.ref = 0; if (joue && f.n > 0 && !f.fini && sautees < .02 && (f.bon = (f.bon || 0) + 1) >= 20) { f.bon = 0; f.remonte = true; prevoir(f.n - 1, f); } } return; } f.mal = 0;      // une seule mauvaise seconde (notification, autre app) ne compte pas ; après 25 bonnes, on retente un cran plus beau
  if (f.n > 0 && base < 1 / 75 && cadence(60)) { f.ref = 0; flux.des = performance.now() + 1500; return prevoir(0, f); }
  if (f.n < 4) { f.ref = m; f.lieu = joue; f.essai = -1; f.bon = 0; if (f.remonte) f.fini = true; f.saut = mil > .024 ? 2 : 1; prevoir(Math.min(4, f.n + f.saut), f); if (mil > .040) appliquer(); }      // sous 25 images par seconde, on n'attend pas la fin de la partie
}
const prevoir = (n, f) => { f.prevu = n; };
function appliquer() { for (const f of [flux, fluxDuo]) if (f.prevu !== null && (f === fluxDuo) === (ecran === 'face')) { const n = f.prevu; f.prevu = null; f.t = []; f.d = 0; if (n !== f.n) { palier(n, f); flux.des = performance.now() + 700; } } }
const bat = { p: 1 / 60, L: [], reste: 0 };
function regulier(brut) {
  if (brut > .25 || brut <= 0) { bat.reste = 0; return borne(brut, 0, .05); } bat.L.push(brut); if (bat.L.length > 30) { const T = [...bat.L].sort((a, b) => a - b), m = T[15]; bat.L.length = 0; const S = T.filter((x) => Math.abs(x - m) < m * .3); if (m < .036) bat.p = S.reduce((a, b) => a + b) / S.length; }
  const n = Math.round(brut / bat.p), dt = n * bat.p; if (n < 1 || Math.abs(brut - dt) > bat.p * .35) return Math.min(.05, brut);      // l'écran a changé de cadence : on suit l'heure telle quelle
  bat.reste += brut - dt; const c = borne(bat.reste * .08, -.0004, .0004); bat.reste -= c; return Math.min(.05, dt + c);
}
let avant = 0;
const enMain = (P) => (ecran === 'jeu' ? !!P && !P.pause && !P.attend && P.phase === 'jeu' : ecran === 'face' && !!F.F && !F.F.pause && !['attente', 'fini'].includes(F.F.etape));      // on joue vraiment : ce que les sites de jeux veulent savoir
function boucle(ts) {
  requestAnimationFrame(boucle); const brut = (ts - avant) / 1000; avant = ts; const dt = regulier(brut); if (Portail.actif) Portail.joue(!document.hidden && !V.enVideo() && enMain(J.P)); if (document.hidden || V.enVideo()) return; const T0 = performance.now(), prevue = (heure.t ?? T0) + (brut > .05 ? brut : dt) * 1000; heure.t = Math.abs(T0 - prevue) > 40 ? T0 : prevue + (T0 - prevue) * .06;
  surveiller(brut); const P = J.P, enJeu = ecran === 'jeu' ? !!P && !P.pause : ecran === 'face' && !F.F?.pause && F.F?.etape !== 'fini'; if (!enJeu) appliquer(); if (enJeu !== boucle.enJeu) { boucle.enJeu = enJeu; flux.t = []; fluxDuo.t = []; flux.d = fluxDuo.d = 0; flux.des = performance.now() + 700; try { window.IcebergBords?.jeu(enJeu); } catch {} }      // Android : pendant la partie, les bords de l'écran sont au jeu
  Film.tic(dt, P, (ecran === 'jeu' || ecran === 'fin') && !!P && !P.pause, cliche.du);
  try { if (Film.enGrand() && Film.montrer(dt) !== false) ; else if (ecran === 'face') F.jouer(dt); else if (P && ecran !== 'accueil') { if (P.pause) { scene.t += dt * .5; scene.dt = dt * .5; if (scene.efface || scene.g.vide) J.jeu(0); else scene.dessinerFond(0); } else J.jeu(dt); } else if (ecran === 'accueil') vitrine(dt); if (ecran === 'fin' && !Film.enGrand()) { const c = $('.bilan .photo canvas'); if (c?.cadre) Film.animer(c, c.cadre, dt); } } catch (e) { if ((boucle.vu = (boucle.vu || 0) + 1) < 6) console.error(e); }
  if (fondu.du && !scene.saute) poserCopie();
  if (cliche.du && !scene.saute) { cliche.du = false; try { scene.g.envoyer?.(); fond.g.envoyer?.(); cliche(); } catch (e) { console.error(e); } }      // la photo se prend dans l'image même : après, la carte graphique l'a déjà donnée à l'écran
  if (verifier.dans && T0 > Math.max(verifier.dans, verifier.apres || 0)) { verifier.dans = 0; if (imagesVides()) repartir(); }
  if (scene.g.perdu || fond.g.perdu) { if ((boucle.noir = (boucle.noir || 0) + Math.min(brut, .1)) > 3) secourir(); } else boucle.noir = 0;
  if (Mesure.actif) Mesure.image(brut, performance.now() - T0, { video: V.etat(), palier: flux.n, moteur: scene.g.gl ? 'GL' : '2D', envois: scene.g.gl ? scene.g.stats.envois + fond.g.stats.envois : 0, l: scene.c.width });
}
function verifier() { verifier.dans = performance.now() + 60; }
function repartir() {
  let L = []; try { L = JSON.parse(sessionStorage.getItem('repartis') || '[]').filter((t) => Date.now() - t < 120000); } catch {} if (L.length > 2) return secourir(); try { sessionStorage.setItem('repartis', JSON.stringify([...L, Date.now()])); } catch {}
  S.enCours = ecran === 'jeu' && J.P?.tour.score ? resume(J.P) : null; sauver(); location.reload();
}
function secourir() { try { if (sessionStorage.getItem('secours')) return; sessionStorage.setItem('secours', '1'); } catch {} S.enCours = ecran === 'jeu' && J.P?.tour.score ? resume(J.P) : null; sauver(); location.reload(); }

function brancher() {
  const c = scene.c, actif = () => J.P && ecran === 'jeu' && !J.P.pause, X = (e) => e.clientX - c.getBoundingClientRect().left;
  document.addEventListener('touchstart', () => {}, { passive: true });      // sans écoute du toucher, iPhone n'enfonce pas les boutons (:active)
  addEventListener('pointerdown', () => { appui = performance.now(); Son.reveiller(); }, { capture: true });
  addEventListener('touchend', () => Son.reveiller(), { capture: true, passive: true });      // iPhone : seul un doigt qui se lève a le droit d'ouvrir le son
  const D1 = doigts(), pich = () => J === Pichenette; let doigt = null; outils.tient = (e) => D1.tient(e.pointerId); outils.ecart = () => D1.ecart(); outils.tenir = (e) => { if (!outils.tient(e)) D1.poser(e.pointerId, e.clientX, e.timeStamp); if (pich()) { doigt = e.pointerId; if (actif()) J.toucher(X(e), e.timeStamp); } };      // au doigt : la glace suit le geste, où qu'il commence ; à la souris : elle suit le curseur, sans cliquer
  const poser = (e) => { if (e.button > 0) return; if (ecran === 'accueil') { olaAccueil(true); Son.vibrer(0); jouet.tenu = { id: e.pointerId, x: e.clientX, b: jouet.but }; return; } if (!actif()) return; const tactile = e.pointerType !== 'mouse'; if (!pich()) J.toucher(tactile); if (tactile || pich()) { outils.tenir(e); try { c.setPointerCapture(e.pointerId); } catch {} } }; c.addEventListener('pointerdown', poser); addEventListener('pointerdown', (e) => { if (ecran === 'jeu' && (e.target === document.body || e.target === document.documentElement)) poser(e); });      // sur un écran large, les bandes de côté jouent aussi
  addEventListener('pointermove', (e) => { if (jouet.tenu && e.pointerId === jouet.tenu.id && ecran === 'accueil') { if (S.geste === 'pichenette') { const d = e.clientX - jouet.tenu.x; if (!demo && Math.abs(d) > scene.l * .1) { montrerGeste(Math.sign(d), DEMO.vol); jouet.tenu = false; } return; } const m = scene.l * .24; jouet.but = m * Math.tanh((jouet.tenu.b + e.clientX - jouet.tenu.x) / m); acces = 0; return; } if (pich()) { if (e.pointerId === doigt && actif()) J.glisser(X(e), e.timeStamp); return; } if (e.pointerType === 'mouse') { if (actif() && (e.movementX || e.movementY)) J.viser(X(e)); return; } const d = D1.bouger(e.pointerId, e.clientX, e.timeStamp); if (d && actif()) J.glisser(d); });
  const leve = (e) => { jouet.tenu = false; const dernier = D1.lever(e.pointerId); if (pich()) { if (e.pointerId !== doigt) return; doigt = null; return J.relever(actif() && e.type === 'pointerup' ? X(e) : null, e.timeStamp); } if (dernier) J.relever(actif() && e.type === 'pointerup' ? X(e) : undefined); }; addEventListener('pointerup', leve); addEventListener('pointercancel', leve);
  setInterval(() => lendemain(), 20000); const touches = new Set(), sens = () => pich() || J.clavier((touches.has('ArrowRight') || touches.has('d') ? 1 : 0) - (touches.has('ArrowLeft') || touches.has('q') || touches.has('a') ? 1 : 0));
  const cle = (e) => (e.key?.length === 1 ? e.key.toLowerCase() : e.key); addEventListener('keydown', (e) => { const q = cle(e); if (actif() && /^(Arrow(Left|Right)|[qad])$/.test(q)) { e.preventDefault(); if (pich()) return void (e.repeat || J.clavier(/^(ArrowRight|d)$/.test(q) ? 1 : -1, e.shiftKey ? .18 : .10)); touches.add(q); sens(); } }); addEventListener('keyup', (e) => { if (touches.delete(cle(e))) sens(); }); addEventListener('blur', () => { touches.clear(); sens(); });
  const appuis = new Map(); let seul = true, rendu = -1e9; addEventListener('pointerdown', (e) => { if (e.isPrimary) appuis.clear(); seul = e.isPrimary; appuis.set(e.pointerId, e.target.closest?.('button')); }, true); addEventListener('pointercancel', (e) => appuis.delete(e.pointerId), true);
  addEventListener('pointerup', (e) => { const b = appuis.get(e.pointerId); appuis.delete(e.pointerId); if (seul || !b || document.elementFromPoint(e.clientX, e.clientY)?.closest('button') !== b) return; rendu = performance.now(); b.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1, clientX: e.clientX, clientY: e.clientY })); }, true);
  addEventListener('click', (e) => { if (e.isTrusted && performance.now() - rendu < 400) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  addEventListener('contextmenu', (e) => e.preventDefault()); document.addEventListener('gesturestart', (e) => e.preventDefault());
  addEventListener('keydown', (e) => { if (e.repeat) return; if (Portail.occupe()) return e.preventDefault(); if (Portail.actif && e.target.tagName !== 'INPUT' ? Portail.toucheRetour(e) : e.key === 'Escape') return retourArriere(); if (e.target.tagName === 'INPUT') { if (e.key === 'Enter' && e.target.type === 'text') { e.preventDefault(); const v = e.target.closest('.voile'); e.target.blur(); if (v) ($('[data-a=ok]', v) || (e.target.value.trim() && $('.visages button', v)))?.click?.(); } return; } if ($('.bilan.sourd')) return; if (e.key !== ' ' && e.key !== 'Enter' && e.key !== 'ArrowDown') return; if (actif()) { e.preventDefault(); J.toucher(); } else if (!e.target.closest?.('button') && !$('.voile, .panneau')) { e.preventDefault(); $('.jouer, .bilan .enorme')?.click(); } });
  new ResizeObserver(() => { scene.mesurer(); if (J.P?.eau0 && $('.bilan .basB')) J.P.eau0 = Math.min(scene.yEau, $('.bilan .basB').offsetTop * scene.h / ui.offsetHeight - 6); F.F?.cotes[1].scene.mesurer(); if (Portail.actif) F.ajuster(); }).observe(Portail.actif ? app : c); if (S.finesse) { palier(Math.min(4, S.finesse) - 1); flux.sur = flux.n; }
  document.addEventListener('visibilitychange', () => { Son.suspendre(document.hidden || V.enVideo() || Portail.occupe()); if (document.hidden) { S.enCours = ecran === 'jeu' && J.P?.tour.score ? resume(J.P) : null; sauver(); if (actif()) pause(); F.arreter(); if (Film.enGrand()) $('.film [data-a=fermer]')?.click(); } else { scene.efface = true; verifier(); F.F?.cotes.forEach((c) => { c.scene.efface = true; }); retourVideo(); lendemain(true); } });      // au retour, on redessine tout : iPhone peut avoir vidé la toile pendant l'absence
}
function lendemain(retour) { if ((ecran === 'accueil' || (retour === true && ecran === 'fin' && !DEFI && !V.enVideo())) && jourVu !== D.jourISO() && !$('.panneau, .voile') && !jouet.tenu) accueil(); }
function retourArriere() { const v = [...ui.querySelectorAll('.voile')].at(-1), p = $('.panneau', ui); if (ecran === 'face' && !v) return F.F?.pause || F.F?.etape === 'fini' ? accueil() : F.arreter(); if (ecran === 'jeu' && !v) return J.P?.phase === 'jeu' ? pause() : undefined; if (v) { if (v.matches('.rideau')) return v.dispatchEvent(new PointerEvent('pointerdown')); const b = $('[data-a=reprendre],[data-a=retour],[data-a=fermer]', v); b?.click(); return; } if (p) return Amis.reculer() || $('[data-a=fermer]', p).click(); if (ecran === 'fin') return $('.bilan [data-a=accueil]')?.click(); window.Capacitor?.Plugins?.App?.minimizeApp?.(); }

function reprise() { const r = S.enCours; S.enCours = null; if (r && (r.score > 0 || r.suite) && (!r.joueur || D.profil(r.joueur)) && D.CARTES.some((c) => c.id === r.carte)) try { D.finDePartie(r, false); if (S.pret?.reste <= 0) D.rendre(); } catch (e) { console.warn(e); } }
const fil = (f) => $('#chargement')?.style.setProperty('--f', f);
function poserTitre() {
  const ti = $('.titre'), w = ui.offsetWidth, h = ui.offsetHeight, k = Math.max(w / 1104, h / 2400), p = parseFloat(getComputedStyle($('#chargement img')).objectPosition.split(' ')[1]) / 100; if (!ti?.offsetWidth) return;
  const L = ti.offsetWidth, H = ti.offsetHeight, s = 968 * k / L, d = { translate: `${w / 2 + 1.2 * k - ti.offsetLeft - L / 2}px ${(h - 2400 * k) * p + 328 * k + H * s - ti.offsetTop - H}px`, scale: String(s) };
  ti.animate([d, { ...d, offset: .4, easing: 'cubic-bezier(.3, 0, .2, 1)' }, { translate: '0px 0px', scale: '1' }], 750);
}
async function demarrer() {
  $('#chargement img')?.decode().then(() => requestAnimationFrame(() => requestAnimationFrame(() => window.Capacitor?.Plugins?.SplashScreen?.hide?.()))).catch(() => {}); fil(.12);
  await Portail.ouvrir(); await D.charger(); reprise(); choisirLangue(S.reglages.langue || Portail.langue); Portail.brancherSon(Son.taire); Portail.brancherPub((oui) => { Son.suspendre(oui || document.hidden); if (oui) { if (ecran === 'jeu') pause(); F.arreter(); } }); fond = new Fond($('#fond')); scene = new Scene($('#scene'), fond); await Promise.all([chargerIndex(), ...[police(20), '20px "Lilita One"', '500 16px Fredoka'].map((f) => document.fonts?.load(f).catch(() => {}))]); fil(.35);
  await Promise.all([chargerCarte(), chargerTroupe(), poserTemoins()]); brancher(); Glisse.relier({ ...outils, scene, fond }); Pichenette.relier({ ...outils, guider: pousser, scene, fond }); for (const c of ['#fond', '#scene']) $(c).addEventListener('webglcontextrestored', verifier); accueil(); if (window.Capacitor?.isNativePlatform?.()) { Son.reveiller(); if (document.hidden) Son.suspendre(true); } avant = performance.now(); flux.des = avant + 2500; requestAnimationFrame(boucle);
  fil(.7); const image1 = () => new Promise((ok) => { requestAnimationFrame(ok); setTimeout(ok, 120); }), env = D.envie(), essai = noeud(`<div style="opacity:.011;position:absolute;inset:0">${['r1', 'r2 neuf', 'r3'].map((c, i) => `<div class="colle ${c}" style="left:${14 + i * 80}px"><canvas data-animal="1" data-look='{"f":"copains"}'></canvas></div>`).join('')}${env ? filEnvie({ ...env, pret: true }) : ''}</div>`);
  ui.append(essai); portraits(essai); for (let i = 0; i < Glisse.REPETITIONS; i++) { fil(.7 + .3 * (i + 1) / Glisse.REPETITIONS); await image1(); for (const M of [Glisse, Pichenette]) if (i < M.REPETITIONS) try { M.repeter(i); } catch (e) { console.error(e); } } await image1(); essai.remove();
  const c = $('#chargement'); Portail.chargee(); c.style.opacity = 0; poserTitre(); setTimeout(() => c.remove(), 450); const Cap = window.Capacitor;
  if (Cap?.isNativePlatform?.()) { Cap.Plugins.App?.addListener('backButton', retourArriere); Cap.Plugins.App?.addListener('appStateChange', (e) => { if (!e?.isActive) { if (ecran === 'jeu') pause(); F.arreter(); } });      // centre de contrôle, notifications, Siri, alerte : l'app reste visible, la page ne se cache pas
    Cap.Plugins.App?.addListener('appUrlOpen', (e) => ouvrirLien(e?.url)); Cap.Plugins.App?.getLaunchUrl?.().then((e) => ouvrirLien(e?.url)).catch(() => {}); Cap.Plugins.SplashScreen?.hide(); } else { const d = new URLSearchParams(location.search).get('d'); if (d && (!DEFI || decoder(d))) ouvrirLien('d=' + d, decoder(d)); else if (DEFI) { S.geste = /[?&]g=p\b/.test(location.search) ? 'pichenette' : 'glisse'; lancer('solo', null, undefined, S.geste === 'pichenette' ? +/[?&]n=(\d{1,3})\b/.exec(location.search)?.[1] || 0 : 0, true); } }
  V.brancher(majVideo, () => { if (ecran === 'jeu') pause(); F.arreter(); }); V.auRepos(); B.demarrer(boutiqueNeuve); 
  Amis.relier({ noeud, actions, bouton, voile, panneau, demander, portraits, toast, echappe, nb, nomDon, apercuDon, valeurDe, feter, accueil, ui, son: Son, ecran: () => ecran,
    defier: (graine, cible, nom) => { rivale = cible ? { n: cible, nom, graine } : null; champion = null; lancer('code', null, graine, cible, !!cible); },
    nouvelle: () => { if (ecran === 'accueil' && !$('.panneau, .voile')) accueil(); } });
  C.entrer(S.moi.best, D.jourISO(), D.defiDuJour().best, false, S.moiP.best).then(Amis.rafraichir);
  if (['localhost', '127.0.0.1'].includes(location.hostname)) window.__ice = { reprendreTour, get P() { return J.P; }, get ecran() { return ecran; }, S, flux, scene, fond, lancer, accueil, changerGeste, face, get F() { return F.F; }, Son, D, get J() { return J; }, boutique, trophees, records, partager, photo, Film, coder, decoder, chargerCarte, chargerTroupe, V, poserTemoins, imagesVides };
}
demarrer().catch((e) => { console.error(e); window.Capacitor?.Plugins?.SplashScreen?.hide?.(); $('#chargement .fil').outerHTML = `<p class="oups">${T.oups || 'Oops…'}</p>`; });
