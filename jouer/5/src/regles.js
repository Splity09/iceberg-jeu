export const LARGEUR_VUE = 8.6;

const formes = [
  { id: 'petit', d: 1.62, l: 0.94, h: 1.08 },
  { id: 'moyen', d: 1.84, l: 1.12, h: 0.92 },
  { id: 'grand', d: 2.02, l: 1.08, h: 0.96 },
  { id: 'gros', d: 2.24, l: 1.08, h: 0.96 },
  { id: 'geant', d: 3.70, l: 1.16, h: 0.88 },
];
export const ANIMAUX = formes.map((f, rang) => ({ ...f, rang, diametre: f.d, largeur: f.d * f.l, hauteur: f.d * f.h }));
export const GEANT = 4, ETAGE = 10;          // Pichenette et duel : un géant tous les ETAGE doudous
export const ETAGES = [10, 12, 14, 16], etageDe = (k) => ETAGES[Math.min(k, ETAGES.length - 1)];
export const ARC = 50;                        // à mi-chemin : l'arc-en-ciel, blanc tant qu'on ne l'a pas atteint
export const LUNE = 100;                      // le but absolu

export const GLACE = { demiLargeur: 3.6, surface: 1.35, pivot: -1.2 };
export const BASE = 1;                        // le doudou qui attend déjà sur l'iceberg
export const DEPART = { rodage: 3, debout: [[0, 1], [50, 2], [75, 3], [100, 4]], dur: [0.22, 0.24], plein: [52, 60], calee: [0.30, 0.40], elan: 0.7, enForme: 90, commune: 30, eveil: [60, 80, 0.7] };      // `elan` : dureté de départ ajoutée à qui est en pleine forme (`enForme` de moyenne) ; `commune` : la forme supposée au défi du jour et aux défis d'amis, la même pour tous ; `eveil` [forme, pleine forme, part] : qui sait jouer a sa première frayeur vers dix secondes au lieu de vingt, parce que sa tour penche plus tôt « trop » (cette part du chemin jusqu'à la lune, voir TOUR.mur). Une seule fois : dès qu'elle est rattrapée, il ne reste que la hauteur. Jamais pour un débutant
export const deboutPour = (forme) => DEPART.debout.reduce((n, [r, k]) => (forme >= r ? k : n), 1);
export const SENSATIONS = true && !(typeof location !== 'undefined' && /[?&]sensations=0\b/.test(location.search));
export const SENS = { ecrase: [.19, .28, .30], tenu: [.040, .058, .075], rebond: 14, vague: [.032, .84], poids: [.80, .90, 1, 1.12, 1.4], etire: .10, sourire: .38, justesse: .30, rechute: 1 };
export const TEMPS = 60 / 108;                // un temps de la musique : chaque doudou arrive pile sur un temps

export const DEBUT = { jusqua: 5, rates: 3, limite: 0.52, ressort: 1.1, face: 5, rare: 17, invite: 999, averse: 3, glisse: 1.1, poids: 1.5, seuil: 0.22, ecart: 1.1 };      // `averse`, `glisse`, `poids`, `seuil` (voir TOUR), `ecart` (multiplie VAGUE.ecart) : l'histoire de la toute première montée (`novice` dans tour.js) : une petite averse de trois, un gros qui arrive en glissade (m/s) et couche la tour de tout son élan, la baleine qui la sauve. Avant, une averse de six menait tout droit à la baleine : neuf débutants sur dix n'avaient pas eu peur avant 20 s. `rare`, `invite` : dans la toute première partie, rien d'autre que les étoiles, la baleine et la créature avant ce score. Une découverte à la fois
export const TOUR = { doigt: 70, repit: 0.8, vmax: 26, bord: 3.15, raide: 5.6, lourd: 0.10, frein: 0.42, entrain: [0.93, 1.03], bras: 2.2, levier: 0.24, seuil: [0.25, 0.10], chute: 0.66, bascule: [0.20, 3.0], mur: 2.2, petite: 8, charge: 0.42, choc: 0.16, rate: [0.80, 0.55], panique: 1.1, paniqueMax: 2.8, fuite: [0.6, 1.0], monte: 1.5, caleeDe: 5, fouet: [3.5, 0.6, 0.6, 0.45, 0.3, 0.6, 8], suspens: [0.55, 0.5, 3] };      // `fouet` [tolérés, oubliés par seconde, force, …, élan] : claquer d'un bord à l'autre déchaîne la tour, elle file de plus en plus vite passé le bord. Balayer l'écran sans regarder ne tient plus, une vraie frayeur rattrapée n'y change rien. `suspens` [vitesse, secondes, calme] : après `calme` secondes sans danger, la première bascule reste un instant en suspens ; on voit toujours venir la chute. `mur` : le record est un mur, pas une loterie. `seuil`, `bascule` et `fuite` vont du sol à la lune en suivant (hauteur / LUNE) puissance `mur` : presque rien jusqu'à 40, puis de plus en plus, sans palier. Avant, tout s'arrêtait de durcir vers 40 : on tombait n'importe où entre 40 et 130, une partie sur deux finissait sous la moitié du record. `petite` : une tour de moins de tant de doudous n'en subit que sa part ; sans cela, on tombait juste après la baleine sans rien y comprendre. `bascule` : force maximale qui emporte la tour une fois trop penchée. Très faible au début : on a peur dès les premières secondes, la tour reste suspendue et se rattrape de justesse ; plus haut, elle ne pardonne plus. C'est elle qui sépare ceux qui rattrapent bien des autres, `rate` (la secousse d'un raté, [en duel et dans la toute première montée, ensuite]) ne sépare que les chanceux : elle est plus douce. Une petite tour bouge moins, sur ses `caleeDe` premiers doudous (voir DEPART.calee). `fuite` : une fois trop penchée, elle ne s'éloigne jamais plus vite (rad/s) : quoi qu'il arrive, on voit la chute venir et on a le temps de se glisser dessous. Aucune force cachée ne pousse la tour en solo : si elle penche, c'est le doigt ou un doudou raté
export const CHUTE = { allure: [0.62, 1.60], loin: 2.9, duree: [3.4, 2.3], ecart: [2.6, 1.6], lents: 3, plus: 0.5, haut: 12, champ: 2.75, cran: 2 ** (1 / 12), crans: 5, hateDes: 40, hate: 0.006, hateMin: 0.50, sursis: 0.15, nage: 9, nageMax: 12, fige: [2.4, 0.35, 1.7] };       // `nage` : la baleine vient chercher la tour ; `hate` : passé `hateDes` doudous, ils arrivent de plus en plus serrés, sans fin (plus vite = plus dur, avec TOUR.mur)
export const VAGUE = { ecart: [0.90, 0.55], allure: [0.55, 1.15], duree: [0.90, 0.80], pardon: [0.30, 1.30], lancee: 0.15, rafale: 3, bond: [2.4, 1.4], suspens: [2, 1.5], plonge: 1.6, nage: 1.5, repos: [0.5, 0] };      // sans le grand vol, `repos` et `suspens` longs laissaient deux secondes vides après chaque baleine : le jeu paraissait lent
export const AMPLEUR = { bornes: [0.82, 1.25], seul: 0.93, milieu: 0.075, pente: 6, effet: 4 };
export const POSE = { calmeDe: 0.8, parfait: 0.32, prise: 0.60, tasse: 0.80, serre: 0.55, tient: 0.80 };
export const PRISE = { soude: [0.4, 2.8], des: 2, cran: 0.7, couche: 0.22, penche: 0.5 };
export const CHAINE = { portee: 0.60, attente: 0.10, chute: 0.62, passe: 0.085, calme: 0.5 };
export const AUDACE = { loin: 1.1, delai: 0.30, des: 0.50, oubli: 0.6 };
export const AVANCE = 2;
export const ETOILES = 5, AVERSE = { cher: 5, tailles: [6, 7, 8, 8], ecart: 0.5, champ: 2.0, pas: [0.75, 0.50], tient: 0.35, souple: [1.15, 0.6, 0.95], reste: 0.25 };
export const OUVERTURES = { premieres: ['habituelle', 'baleine', 'pluie', 'guirlande', 'invites', 'rare'], fil: 3, sortes: ['habituelle', 'pluie', 'guirlande', 'invites', 'rare', 'baleine'], etoiles: 4, tot: 2, ecart: 1.5, vif: [2.2, 1.6] };
export const ouvertureDe = (graine) => OUVERTURES.sortes[Math.floor(hasard(graine ^ 0x1c9e7d3)() * OUVERTURES.sortes.length)];
export const GUIRLANDE = { des: 16, tous: 13, nombre: 4, ecart: 1, large: 1.35, pas: 1.05, redresse: 0.35 };
export const INVITES = { des: 12, tous: 5, genres: ['ombrelle', 'presse', 'danseur'] };
export const CHOIX = { des: 4, premiere: 9, tous: [2, 2], bande: [3, 5], pres: 1, loin: [2.1, 4.0], avant: 0.5, retour: 0.4, suite: 0.12, poids: 8, enPlus: 2, tient: 0.78 };
export const FACE = { seuil: [0.32, 0.21], entrain: [0.55, 0.72], calee: 0.60, voir: 0.55, bascule: [0.15, 0.65], etage: 8, dur: 0.10, monte: 30, hate: [8, 0.012, 0.5], etoiles: 7, force: 1.70, elan: 0.50, vol: 1.40, vise: 0.45, courbe: 1.5, large: 1.30, boule: 0.70, manches: 2, deborde: 8 };
export const BOUCLE = { actif: !/[?&]boucle=0/.test(globalThis.location?.search || ''), gros: { glisse: 1.1, force: [1.2, 1.0], tient: [0.3, 0.6] }, copains: { pres: 7, mi: 0.55, par: 2, nuages: 5, pieces: 5 }, relance: { montre: 0.50, repond: 0.70 } };
export const NET = { actif: !/[?&]net=0/.test(globalThis.location?.search || ''), force: [5, 26], elan: [0.42, 0.80], frein: 0.012, chute: 0.64, seuil: [0.25, 0.08], mur: 2.0, bornes: [0.3, 1.7], dos: [0.8, 1.1], gros: [0.40, 0.65], mou: 7, debut: [0.42, 0.55], casse: 0.22, abat: [4.5, 8], lache: [0.44, 0.16], fouet: 3 };
export const PERCHE = { sous: 3, min: 10 };
export const RARES = { des: 6, tous: 20, chances: [.05, .27] };

export function poidsPioche(n) { const t = Math.min(1, n / 60); return [0.24 + 0.16 * t, 0.28 + 0.02 * t, 0.28 - 0.08 * t, 0.20 - 0.10 * t]; }

export function hasard(graine) {
  let a = graine >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function creerPioche(graine, genres = INVITES.genres.length, ouverture = '') {
  const alea = hasard(graine), sac = hasard(graine ^ 0x2f6e2b1), rar = hasard(graine ^ 0x71c3a95); let rareA = RARES.des + Math.floor(rar() * 4), n = -BASE, a = -1, b = -1, prochain = INVITES.des + Math.floor(sac() * 3), avant = ''; if (ouverture === 'rare') rareA = OUVERTURES.tot; if (ouverture === 'invites') prochain = OUVERTURES.tot;
  return () => {
    n++; const sort = alea(); if (n <= 0) { alea(); return { rang: ouverture === 'baleine' ? GEANT : 2, sort, genre: '' }; }
    const p = poidsPioche(n); if (a === b && a >= 0) p[a] = 0; let x = alea() * p.reduce((s, v) => s + v, 0), r = 0; for (let i = 0; i < 4; i++) if ((x -= p[i]) < 0) { r = i; break; }
    b = a; a = r; let genre = '';
    if (n >= rareA) { const h = rar(); rareA = n + RARES.tous + Math.floor(rar() * 9); return { rang: r, sort, genre: 'rare', rare: h < RARES.chances[0] ? 3 : h < RARES.chances[1] ? 2 : 1 }; }
    if (n >= prochain) { do genre = INVITES.genres[Math.floor(sac() * genres)]; while (genre === avant && genres > 1); avant = genre; prochain = n + INVITES.tous - 1 + Math.floor(sac() * 3); } return { rang: r, sort, genre };
  };
}
