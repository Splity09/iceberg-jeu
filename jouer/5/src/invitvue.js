import { LIEN, T } from './textes.js';
import { I } from './icones.js';
import * as A from './amis.js';
import * as R from './invitations.js';
import { X } from './invittextes.js';

let B = null, vuMerci = false, plusTard = false, aCharger = null;      // plusTard : des paquets attendent encore mais il a fermé ; l'accueil ne les remet plus devant avant la prochaine ouverture du jeu
const q = (s, r = document) => r.querySelector(s), attendre = (ms) => new Promise((ok) => setTimeout(ok, ms)), calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const actif = () => !!B && !B.ferme;
export const lire = R.lire;
const adresse = (code) => `${LIEN}?d=${code}`;
const doudou = (c, humeur = 'joie', taille = 1.3) => `<canvas data-animal="${R.FAMILLE.liste().indexOf(c)}" data-look='{"f":"${R.FAMILLE.id}"}' data-humeur="${humeur}" data-taille="${taille}"></canvas>`;
const nomDe = (c) => T.qui[c.id][1];

const enVue = () => actif() && !plusTard && R.attente() > 0;
let chaudes = null;      // les images du paquet, déjà décodées quand il se montre sur l'accueil : l'appui répond tout de suite
const chauffer = () => { chaudes ||= [...COUCHES.map((k) => `paquet_${k}`), 'rayons'].map((k) => { const i = new Image(); i.src = `assets/ui/${k}.webp`; i.decode().catch(() => {}); return i; }); };
export const entree = (plein, rouge) => (enVue() ? (setTimeout(chauffer, 700), `<button class="paquetR" data-a="paquetAmi" aria-label="${X().paquets(R.attente())}"><img src="assets/ui/ic_paquet.webp" alt=""></button>`) : actif() && !A.disponible() && plein ? `<button class="rondBt" data-a="inviter" aria-label="${X().inviter}"><canvas data-animal="0" data-tenue="copains" data-humeur="joie" data-taille="1.16" data-dy=".08"></canvas>${rouge ? '<b class="point"> </b>' : '<i class="plusI" aria-hidden="true">+</i>'}</button>` : '');
export const point = (plein) => actif() && !enVue() && (plein || A.disponible()) && (R.attente() > 0 || (R.merciDu() && !vuMerci));      // le point rouge de ce bouton : un paquet remis à plus tard, ou un merci à dire (jusqu'à ce qu'il ouvre la page)

const rangee = (neuf = null, lien = true) => { const suite = R.prochain(); return `<div class="rangeeI">${R.FAMILLE.liste().map((c, i) => { const a = B.aMoi(c), cl = `${a ? 'a' : ''}${c === neuf ? ' neuf' : ''}${!neuf && suite.c === c ? ' suite' : ''}`, d = `${doudou(c, a || suite.c === c ? 'joie' : 'calme', 1.2)}${a ? `<i>${I.ok}</i>` : `<b>${i + 1}</b>`}`; return lien ? `<button class="${cl}" data-a="carte" data-v="${i}" aria-label="${nomDe(c)}">${d}</button>` : `<span class="${cl}">${d}</span>`; }).join('')}</div>`; };
const vitrine = (n) => { const g = R.prochain(); return `<div class="vitrineI">${n ? '<img class="fermeI" src="assets/ui/ic_paquet.webp" alt="" data-a="ouvrir">' : `<div class="boiteI"><img src="assets/ui/paquet_boite.webp" alt=""><div class="dansI">${g.q === 'doudou' ? doudou(g.c, 'joie', 1.24) : '<img src="assets/ui/bourse1.webp" alt="">'}</div><img src="assets/ui/paquet_devant.webp" alt=""></div>`}</div>`; };
const corps = () => { const x = X(), n = R.attente(), plein = R.M().n >= R.MAX; return `<div class="pageI">${vitrine(n)}<p>${plein ? x.plein : x.regle}</p>${rangee()}${plein ? '' : `<p class="note puisI">${x.puis(`${I.piece}<b>${B.nb(R.PIECES)}</b>`, R.MAX)}${A.disponible() ? ` ${x.centre}` : ''}</p>`}<div class="boutons">${n ? B.bouton('ouvrir', x.ouvrir, 'vert') : ''}${R.merciDu() ? B.bouton('merci', x.merci, n ? 'clair petit' : 'vert') : ''}${B.bouton('inviter', x.inviter, n || R.merciDu() ? 'clair petit' : '', n || R.merciDu() ? '' : I.partage)}</div></div>`; };
export function ouvrir() {
  if (!actif()) return; vuMerci = true; const dessiner = () => { const d = q('.defile', n); d.innerHTML = corps(); B.portraits(d); };
  const n = B.panneau(X().titre, corps(), { inviter: () => B.envoyer(X().invitation(adresse(R.invitation()))), merci: () => direMerci(dessiner), ouvrir: () => ouvrirPaquet(dessiner), carte: (v) => B.carte(R.FAMILLE.liste()[v], dessiner) }); n.classList.add('amis', 'inviteP');
}
export const ligne = () => (actif() ? `<button class="ligneI" data-a="invitations" aria-label="${R.attente() ? X().paquets(R.attente()) : X().titre}"><img src="assets/ui/ic_paquet.webp" alt=""><span><b>${R.attente() ? X().paquets(R.attente()) : X().titre}</b><span class="minisI">${R.FAMILLE.liste().map((c) => `<span>${doudou(c, 'joie', 1.12)}</span>`).join('')}</span></span>${I.retour}</button>` : '');
export const surCarte = (c) => (actif() && R.prochain().c === c && R.M().n < R.MAX ? `<button class="lien" data-a="inviter">${T.ou} <img class="ic" src="assets/ui/ic_paquet.webp" alt=""> ${X().inviter}</button>` : '');
export const depuisAmis = () => (R.attente() ? ouvrirPaquet(ouvrir) : ouvrir());

async function remercier(b) { if (b) b.disabled = true; const ok = await B.envoyer(X().remercie(adresse(R.merci()))); if (b) b.disabled = false; if (ok === 'parti') { R.merciParti(); B.toast(X().parti); } return ok === 'parti'; }
export function direMerci(apres) {
  const x = X(), v = B.voile(`<h2>${x.merciTitre}</h2><img class="grosI" src="assets/ui/ic_paquet.webp" alt=""><p>${x.merciTexte}</p><div class="boutons">${B.bouton('envoyer', x.envoyer, 'vert')}${B.bouton('retour', T.fermer, 'clair petit')}</div>`, { retour: () => v.remove(), envoyer: async (_, b) => { if (await remercier(b)) { v.remove(); apres?.(); } } }, 'merciI');
}

export function lien(d) {
  if (!actif()) return; const r = R.recevoirLien(d), ou = B.ecran(); if (ou !== 'accueil' && ou !== 'fin') return;      // en pleine partie, rien ne s'affiche : le paquet attend l'accueil
  if (r === 'paquet') { plusTard = false; B.fermerVoiles(); ouvrirPaquet(); } else if (r === 'merci') { B.fermerVoiles(); direMerci(); } else B.toast(X()[r], '', 3600);
}

const charger = () => { if (aCharger === true) aCharger = B.charger().catch(() => {}); return aCharger; };
const COUCHES = ['boite', 'devant', 'couvercle', 'ruban', 'noeud', 'brin'], COULEURS = ['#ffca48', '#f0463d', '#55a6f2', '#fff4dc', '#57b979', '#ff8fb0'];
export async function ouvrirPaquet(apres) {
  if (!actif() || q('.ouvreP')) return; const g = R.dedans(); if (!g) return; const x = X(), c = g.q === 'doudou' ? g.c : null, bref = calme();
  const im = (k) => `<img class="${k}P" src="assets/ui/paquet_${k}.webp" alt="" draggable="false">`, dit = c ? T.chatGagne(nomDe(c)) : `+${B.nb(g.x)}`;
  const n = B.actions(B.noeud(`<div class="voile ouvreP" role="dialog" aria-modal="true" aria-label="${x.arrive}"><div class="sceneP"><i class="eclatP"></i><i class="solP"></i><div class="colisP">${im('boite')}<div class="sautP">${c ? doudou(c, 'joie', 1.24) : '<img src="assets/ui/bourse1.webp" alt="">'}</div>${COUCHES.slice(1).map(im).join('')}<span class="etiqP">${B.echappe(g.nom || x.pourToi)}</span></div></div><div class="finP"></div></div>`), {
    retour: () => fermer(), suivant: () => { n.remove(); ouvrirPaquet(apres); }, merci: async (_, b) => { if (await remercier(b)) fermer(); }, jouer: (_, b) => { b.disabled = true; B.jouerAvec(c, () => n.isConnected); },
  }), colis = q('.colisP', n), saut = q('.sautP', n), F = Object.fromEntries(COUCHES.map((k) => [k, q(`.${k}P`, n)])); q('#ui').append(n);
  const fermer = async () => { if (n.sort) return; n.sort = true; if (R.attente()) plusTard = true; await Promise.race([charger(), attendre(1500)]); if (!n.isConnected) return; n.remove(); if (apres) apres(); else if (B.ecran() === 'accueil') B.accueil(); }, bouge = (e, K, o) => e.animate(K, { fill: 'both', ...o }), fini = (a) => a.finished.catch(() => {});
  let passer = () => {}, doigt = null, etape = 'arrive', sens = 0, tours = 0; const souffle = (ms) => new Promise((ok) => { let t = 0; const suite = () => { clearTimeout(t); passer = () => {}; ok(); }, voir = () => { if (doigt) t = setTimeout(voir, 60); else suite(); }; passer = suite; t = setTimeout(voir, ms); });
  n.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; doigt = { x: e.clientX, y: e.clientY, d: 0 }; try { n.setPointerCapture(e.pointerId); } catch {} });
  n.addEventListener('pointermove', (e) => {
    if (!doigt) return; const dx = e.clientX - doigt.x, dy = e.clientY - doigt.y; if (etape === 'secoue') { const s = Math.sign(dx - doigt.d); if (Math.abs(dx - doigt.d) > 7) { doigt.d = dx; if (s && s !== sens) { sens = s; tours++; B.son.jouer('ola' + (tours % 3), { v: .4 }); B.son.vibrer(0); if (tours > 4) { doigt = null; passer(); return; } } } colis.style.transform = `translate(${Math.max(-46, Math.min(46, dx * .5))}px, ${Math.max(-14, Math.min(14, dy * .12))}px) rotate(${Math.max(-13, Math.min(13, dx * .13))}deg)`; }
    if (etape === 'tire') { const d = Math.max(0, Math.min(110, dy)); F.brin.style.transform = `translateY(${d * .5}px)`; F.noeud.style.transform = `scale(${1 - d * .0022}, ${1 + d * .001})`; if (d > 78) { doigt = null; passer(); } }
  });
  const leve = () => { if (!doigt) return; doigt = null; passer(); }; n.addEventListener('pointerup', leve); n.addEventListener('pointercancel', leve);
  B.portraits(n); const pret = B.dessins();      // le doudou est peint pendant que le paquet tombe
  colis.style.visibility = 'hidden'; await Promise.race([Promise.all([...n.querySelectorAll('.colisP > img')].map((i) => i.decode().catch(() => {}))), attendre(700)]); if (!n.isConnected) return; colis.style.visibility = ''; chaudes = null;
  B.son.jouer('pop', { v: .5 }); bouge(colis, bref ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: 'translateY(-130%) rotate(-7deg)' }, { transform: 'none', offset: .62, easing: 'ease-out' }, { transform: 'scale(1.08, .88) translateY(5%)', offset: .76 }, { transform: 'scale(.97, 1.04)', offset: .9 }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.5, 0, .9, .6)', fill: 'none' }); setTimeout(() => { if (n.isConnected) { B.son.jouer('pose3', { v: .5 }); B.son.vibrer(1); } }, bref ? 0 : 320);
  await souffle(560); await Promise.race([pret, attendre(1500)]); if (!n.isConnected) return;
  etape = 'secoue'; const remue = bref ? null : bouge(colis, [0, -9, 8, -10, 9, -5, 0].map((r) => ({ transform: `translateX(${r * .9}px) rotate(${r}deg)` })), { duration: 700, delay: 60, easing: 'ease-in-out', fill: 'none' }); B.son.jouer('ola0', { v: .32, delai: .1 }); B.son.jouer('ola1', { v: .32, delai: .4 }); if (c) B.son.voix(R.FAMILLE.liste().indexOf(c), { v: .22, delai: .3 }); n.addEventListener('pointerdown', () => remue?.cancel(), { once: true });
  await souffle(780); if (!n.isConnected) return; remue?.cancel(); if (colis.style.transform) { const t = colis.style.transform; colis.style.transform = ''; bouge(colis, [{ transform: t }, { transform: 'none' }], { duration: 160, fill: 'none', easing: 'ease-out' }); }
  etape = 'tire'; const appel = bref ? null : bouge(F.brin, [{ transform: 'none' }, { transform: 'translateY(4.5%)' }, { transform: 'none' }], { duration: 430, iterations: 2, easing: 'ease-in-out', fill: 'none' }); n.addEventListener('pointerdown', () => appel?.cancel(), { once: true });
  await souffle(760); if (!n.isConnected) return; appel?.cancel(); etape = 'ouvre'; doigt = null; B.son.jouer('zip', { v: .7 }); B.son.vibrer(1);
  const dy = F.brin.style.transform || 'none', dn = F.noeud.style.transform || 'none'; F.brin.style.transform = F.noeud.style.transform = ''; let vite = false; const E = [];      // E : tout ce qu'un dernier appui termine d'un coup
  n.addEventListener('pointerdown', () => { vite = true; E.forEach((a) => a.finish()); }, { once: true });
  E.push(bouge(F.brin, [{ transform: dy, opacity: 1 }, { transform: 'translateY(34%) rotate(5deg)', opacity: 1, offset: .5 }, { transform: 'translateY(95%) rotate(14deg)', opacity: 0 }], { duration: 400, easing: 'ease-in' }), bouge(F.noeud, [{ transform: dn, opacity: 1 }, { transform: 'scale(.74, 1.1)', offset: .35 }, { transform: 'scale(.30, .7) translateY(22%)', opacity: 1, offset: .7 }, { transform: 'scale(.12, .5) translateY(60%)', opacity: 0 }], { duration: 330, easing: 'ease-in' }), bouge(F.ruban, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(6%)', opacity: 1, offset: .4 }, { transform: 'translateY(64%)', opacity: 0 }], { duration: 420, easing: 'ease-in' }), bouge(q('.etiqP', n), [{ opacity: 1 }, { opacity: 0, transform: 'rotate(-7deg) translateY(90px)' }], { duration: 380, easing: 'ease-in' }));
  await Promise.race([fini(E[0]), attendre(300)]); if (!n.isConnected) return;
  const recu = R.ouvrir(); if (!recu) { n.remove(); return; } if (c) aCharger = true; eclore();
  function eclore() {
    B.son.jouer(c ? 'rarePris' : 'libre', { v: .8 }); if (c) B.son.voix(R.FAMILLE.liste().indexOf(c), { v: .8, delai: .22 }); else B.son.jouer('piece', { v: .6, delai: .2 }); B.son.vibrer(2); n.classList.add('ouvert');
    if (bref) { F.couvercle.style.display = 'none'; saut.classList.add('dehors'); return finale(); }
    E.push(bouge(F.couvercle, [{ transform: 'none', opacity: 1 }, { transform: 'translate(14%, -62%) rotate(24deg)', opacity: 1, offset: .45, easing: 'ease-in' }, { transform: 'translate(64%, -30%) rotate(96deg)', opacity: 0 }], { duration: 720, easing: 'cubic-bezier(.2, .8, .5, 1)' }), bouge(colis, [{ transform: 'none' }, { transform: 'scale(1.10, .86) translateY(7%)', offset: .18 }, { transform: 'scale(.95, 1.06)', offset: .5 }, { transform: 'none' }], { duration: 460, easing: 'ease-out', fill: 'none' }));
    const o = bouge(saut, [{ transform: 'translateY(0) scale(.62)' }, { transform: 'translateY(-138%) scale(1.02, 1.1) rotate(-6deg)', offset: .42, easing: 'cubic-bezier(.45, 0, .85, .6)' }, { transform: 'translateY(-58%) scale(1.11, .90)', offset: .72 }, { transform: 'translateY(-72%) scale(.98, 1.03)', offset: .86 }, { transform: 'translateY(-68%) scale(1)' }], { duration: 900, easing: 'cubic-bezier(.15, .85, .4, 1)' }); E.push(o, bouge(q('.eclatP', n), [{ transform: 'scale(.2) rotate(-24deg)', opacity: 0 }, { transform: 'scale(1) rotate(0deg)', opacity: 1, offset: .5 }, { transform: 'scale(1.03) rotate(9deg)', opacity: 1 }], { duration: 1300, easing: 'ease-out' }));
    const s = q('.sceneP', n), h = colis.offsetHeight; for (let i = 0; i < 22; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 1.9, d = h * (.55 + Math.random() * .6), p = B.noeud(`<i class="boutP" style="background:${COULEURS[i % 6]};${i % 3 ? '' : 'border-radius:50%;'}"></i>`), X1 = Math.cos(a) * d, Y1 = Math.sin(a) * d, r = Math.random() * 700 - 350; s.append(p); const v = p.animate([{ transform: 'translate(0, 0) scale(.4)', opacity: 1 }, { transform: `translate(${X1 * .8}px, ${Y1}px) rotate(${r * .6}deg)`, opacity: 1, offset: .42, easing: 'ease-in' }, { transform: `translate(${X1 * 1.15}px, ${h * (.35 + Math.random() * .4)}px) rotate(${r}deg)`, opacity: 0 }], { duration: 1000 + Math.random() * 500, easing: 'cubic-bezier(.1, .7, .4, 1)', fill: 'both' }); E.push(v); v.finished.then(() => p.remove()).catch(() => {}); }
    if (vite) E.forEach((a) => a.finish()); Promise.race([fini(o), attendre(680)]).then(() => { if (n.isConnected) { saut.classList.add('dehors'); finale(); } });
  }
  function finale() {
    if (etape === 'fini') return; etape = 'fini'; const reste = R.attente(), du = !reste && R.merciDu(), f = q('.finP', n);
    f.innerHTML = `<h2>${c ? dit : `${I.piece}+${B.nb(recu.x)}`}</h2>${c ? B.refrain(c) : ''}${rangee(c, false)}<div class="boutons">${reste ? B.bouton('suivant', x.suivant, 'vert') : du ? B.bouton('merci', x.merci, 'vert') : c ? B.bouton('jouer', T.jouerChat, 'vert') : ''}${B.bouton('retour', T.fermer, 'clair petit')}</div>`; f.classList.add('la'); B.portraits(f); if (!reste) setTimeout(() => { if (n.isConnected) charger(); }, 700);
  }
}

function amisLus() { if (!actif() || !A.etat.lus) return; if (R.regarder(A.etat.amis, A.etat.lus)) { plusTard = false; if (R.attente()) B.nouvelle(); } }
export function relier(briques) { B = briques; if (actif() && A.disponible()) A.quand(amisLus); }
