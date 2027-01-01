import { S, sauver, jourISO, UNS } from './donnees.js';
import { T, langue } from './textes.js';
import { feteDuJour } from './fetes.js';
const K = { pirate: { t: 'tricorne', y: 'cachoeil', c: 'foulard' }, royal: { t: 'couronne', c: 'medaille' }, baron: { t: 'couronne', y: 'monocle', c: 'medaille' }, fete: { t: 'cotillon', y: 'etoiles', c: 'papillon' }, disco: { y: 'etoiles', c: 'papillon' }, hiver: { t: 'bonnet', c: 'echarpe_laine' }, ski: { t: 'bonnet', y: 'ski', c: 'echarpe_laine' }, fleurs: { t: 'fleurs', c: 'collier' }, amour: { t: 'fleurs', y: 'coeurs', c: 'collier' }, espace: { t: 'antennes', c: 'comete' }, astro: { t: 'antennes', y: 'visiere', c: 'comete' }, noel: { t: 'bonnetnoel', c: 'grelot' }, sapin: { t: 'bonnetnoel', y: 'sapins', c: 'grelot' }, gouter: { y: 'donuts', c: 'serviette' }, chef: { t: 'toque', y: 'donuts' }, dj: { t: 'casque', y: 'solaires', c: 'micro' }, chante: { t: 'casque', c: 'micro' } };
const v = (id, rang, f, rare, look, fr, en) => ({ id, rang, rare, look: { f, ...look }, nom: [fr, en] });
export const VEDETTES = [
  v('palme', 0, 'copains', 1, K.pirate, 'Capitaine Palme', 'Captain Flipper'), v('prince', 0, 'jungle', 1, K.royal, 'Prince Grenouille', 'Frog Prince'), v('frimas', 0, 'dinos', 1, K.hiver, 'Bébé Frimas', 'Baby Frost'),
  v('plume', 0, 'banquise', 2, K.disco, 'Macareux Disco', 'Disco Puffin'), v('bouh', 0, 'magie', 2, K.baron, 'Baron Bouh', 'Baron Boo'), v('soleil', 0, 'ferme', 3, { s: 'or', ...K.royal }, 'Poussin d’or', 'Golden Chick'),
  v('perle', 1, 'banquise', 1, K.fete, 'Phoque en fête', 'Party Seal'), v('paquerette', 1, 'ferme', 1, K.fleurs, 'Cochon Pâquerette', 'Daisy Piggy'), v('banane', 1, 'jungle', 1, K.disco, 'Singe Disco', 'Disco Monkey'),
  v('bonbon', 1, 'copains', 2, { s: 'bonbon', ...K.amour }, 'Lapin Bonbon', 'Candy Bunny'), v('corne', 1, 'dinos', 2, K.pirate, 'Barbe-Corne', 'Hornbeard'), v('arcenciel', 1, 'magie', 3, { s: 'arcenciel', c: 'collier' }, 'Licorne Arc\u2060-\u2060en\u2060-\u2060ciel', 'Rainbow Unicorn'),
  v('flocon', 2, 'banquise', 1, K.ski, 'Ours Flocon', 'Snowflake Bear'), v('nuage', 2, 'ferme', 1, K.fleurs, 'Mouton Fleuri', 'Flower Sheep'), v('fiesta', 2, 'dinos', 1, K.fete, 'Stégo Fiesta', 'Fiesta Stego'),
  v('comete', 2, 'copains', 2, K.astro, 'Renard Comète', 'Comet Fox'), v('minuit', 2, 'jungle', 2, { s: 'nuit', c: 'comete' }, 'Tigre de minuit', 'Midnight Tiger'), v('tresor', 2, 'magie', 3, { s: 'or', ...K.royal }, 'Dragon d’or', 'Golden Dragon'),
  v('rexou', 3, 'copains', 1, K.fete, 'Rex la Fête', 'Party Rex'), v('sabre', 3, 'banquise', 1, K.pirate, 'Morse le Corsaire', 'Walrus the Corsair'), v('amour', 3, 'jungle', 1, K.amour, 'Éléphant d’amour', 'Lovely Elephant'),
  v('lunaire', 3, 'ferme', 2, K.espace, 'Vache Lunaire', 'Moon Cow'), v('fusee', 3, 'dinos', 2, { s: 'arcenciel', ...K.astro }, 'Ptéro Fusée', 'Rocket Ptero'), v('voielactee', 3, 'magie', 3, { s: 'nuit', ...K.royal }, 'Yéti des étoiles', 'Starry Yeti'),
  v('piquant', 0, 'foret', 1, K.gouter, 'Donut Piquant', 'Prickly Donut'), v('noisette', 1, 'foret', 1, K.sapin, 'Casse-Noisette', 'Nutcracker'), v('pandanoel', 3, 'stars', 1, K.noel, 'Panda Noël', 'Santa Panda'),
  v('bulle', 0, 'stars', 2, K.dj, 'DJ Bulle', 'DJ Bubble'), v('toquee', 1, 'stars', 2, K.chef, 'Loutre Toquée', 'Otterly Yummy'), v('veilleur', 2, 'foret', 2, { s: 'nuit', ...K.chante }, 'Hibou de nuit', 'Night Owl'),
];
const fe = (fete, rang, f, look, fr, en) => ({ ...v('f_' + fete, rang, f, 2, look, fr, en), fete });
export const FESTIFS = [
  fe('nouvelan', 1, 'savane', { t: 'cotillon', c: 'noeud' }, 'Drôle de Zèbre', 'Happy New Zebra'), fe('valentin', 1, 'stars', { t: 'serretete' }, 'Loutre Mon Cœur', 'Significant Otter'), fe('paques', 0, 'ferme', { t: 'coquille', c: 'collier' }, 'Poussin Coquille', 'Humpty Chick'),
  fe('vacances', 3, 'savane', { t: 'paille', y: 'flamants', c: 'bouee' }, 'Girafe des Plages', 'Giraffe Afloat'), fe('halloween', 3, 'foret', { t: 'sorciere' }, 'Raton la Frousse', 'Trash or Treat'), fe('noel', 2, 'koala', { t: 'bonnetnoel', c: 'barbe' }, 'Père Koala', 'Koala Claus'),
];
export const TOUS = [...VEDETTES, ...FESTIFS];
export const vedette = (id) => TOUS.find((x) => x.id === id), prises = (x) => (x.fete ? S.fetes[x.id]?.length : S.album[x.id]) || 0, nomDe = (x) => T.vedette?.[x.id] || x.nom[langue === 'fr' ? 0 : 1];
export const combien = () => VEDETTES.filter((x) => S.album[x.id]).length;
export const CADRES = [[1, 5, 15], [1, 4, 12], [1, 3, 8]];
export const cadreDe = (x, n = prises(x)) => (x.fete ? [1, 2, 3] : CADRES[x.rare - 1]).filter((k) => n >= k).length;      // un doudou de fête ne s'attrape qu'une fois l'an : argent la deuxième année, or la troisième
export const enOr = () => VEDETTES.filter((x) => cadreDe(x) === 3).length;
export function choisir(rang, rare, deja = []) {
  const L = VEDETTES.filter((x) => x.rang === rang && !deja.includes(x.id) && (x.rare === 1 || S.album[x.id])), P = L.filter((x) => x.rare === rare), T = P.length ? P : L.length ? L : VEDETTES.filter((x) => x.rang === rang && (x.rare === 1 || S.album[x.id])), N = T.filter((x) => !S.album[x.id]);
  const O = T.filter((x) => cadreDe(x) < 3), Q = N.length ? (combien() < 4 || Math.random() < .2 ? N : T) : O.length && Math.random() < .5 ? O : T; return Q[Math.floor(Math.random() * Q.length)];
}
export const festif = (d) => { const f = feteDuJour(d), x = f && FESTIFS.find((q) => q.fete === f.id); return x && !S.fetes[x.id]?.includes(f.an) ? x : null; };
export function duJour() {
  const d = jourISO(), f = festif(), la = S.jour?.d === d && vedette(S.jour.id); if (la && (f ? la === f : S.jour.pris || !la.fete)) return S.jour;
  if (f) { S.jour = { d, id: f.id, pris: false }; sauver(); return S.jour; } const neufs = VEDETTES.filter((x) => !S.album[x.id]), manque = neufs.length ? neufs : VEDETTES.filter((x) => cadreDe(x) < 3), L = manque.length ? manque : VEDETTES, dim = new Date().getDay() === 0, P = L.filter((x) => dim ? x.rare === 3 : x.rare < 3), Q = P.length ? P : L;
  S.jour = { d, id: Q[Math.floor(Math.random() * Q.length)].id, pris: false }; sauver(); return S.jour;
}
export function legendaireDemain() { const demain = new Date(); demain.setDate(demain.getDate() + 1); if (demain.getDay() !== 0 || festif(demain)) return false; const N = VEDETTES.filter((x) => !S.album[x.id]), M = N.length ? N : VEDETTES.filter((x) => cadreDe(x) < 3); return (M.length ? M : VEDETTES).some((x) => x.rare === 3); }
export function ranger(id) { if (S.jour?.id === id) { if (!S.jour.pris) S.hote = { id, q: tenue() }; S.jour.pris = true; } const x = vedette(id), avant = cadreDe(x); if (x.fete) noterFete(x); else S.album[id] = (S.album[id] || 0) + 1; const c = cadreDe(x), neuf = c > avant ? c : 0; if (neuf && !S.albumNeuf.includes(id)) S.albumNeuf.push(id); sauver(); return neuf; }
function noterFete(x) { const j = S.jour?.id === x.id ? new Date(S.jour.d + 'T12:00') : new Date(), f = feteDuJour(j), an = f?.id === x.fete ? f.an : j.getFullYear(), L = S.fetes[x.id] || []; if (!L.includes(an)) S.fetes[x.id] = [...L, an]; }
const tenue = () => JSON.stringify([S.familles[0], S.look]);
export const installer = (id) => { S.hote = { id, q: tenue() }; sauver(); };
export const hote = () => { if (!S.hote || S.hote.q !== tenue()) return null; const f = Object.keys(UNS).find((k) => UNS[k].some((c) => c.id === S.hote.id)); return !f ? vedette(S.hote.id) : { id: S.hote.id, rang: UNS[f].findIndex((c) => c.id === S.hote.id), look: { f, ...S.look } }; };
export const enTour = (rang) => { const L = TOUS.filter((x) => x.rang === rang && prises(x)); return L.length ? [L[Math.floor(Math.random() * L.length)].look] : []; };
