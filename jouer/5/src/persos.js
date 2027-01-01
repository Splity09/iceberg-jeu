export const FAMILLES = {
  copains: ['pingouin', 'lapin', 'renard', 'dino', 'baleine'],
  dinos: ['oeuf', 'tricera', 'stego', 'ptero', 'plesio'],
  banquise: ['macareux', 'phoque', 'ours', 'morse', 'narval'],
  ferme: ['poussin', 'cochon', 'mouton', 'vache', 'hippo'],
  foret: ['herisson', 'ecureuil', 'hibou', 'raton', 'grizzli'],
  stars: ['axolotl', 'loutre', 'pandaroux', 'panda', 'capybara'],
  jungle: ['grenouille', 'singe', 'tigre', 'elephant', 'pieuvre'],
  savane: ['suricate', 'zebre', 'lion', 'girafe', 'rhino'],
  gourmands: ['fraise', 'avocat', 'sushi', 'burger', 'gateau'],
  magie: ['fantome', 'licorne', 'dragon', 'yeti', 'nuage'],
  brainrot: ['coccinella', 'topino', 'bradipronto', 'alce', 'bulldogone'],
  chats: ['miette', 'domino', 'praline', 'moka', 'brioche'],
  koala: ['pingouin', 'lapin', 'koala', 'dino', 'baleine'],      // la mascotte : les copains, avec le koala à la place du renard. Pas une tenue : il tombe chez tous ceux qui jouent avec les copains
};
export const LEGENDAIRES = ['sphinx', 'mammouth', 'robot', 'renne', 'empereur', 'tortue', 'phenix', 'alien', 'bonhomme', 'guimauve', 'kitsune', 'cerf', 'poney', 'diplo', 'dragonnet', 'nounours'];
export const persoDe = (rang, famille) => famille === 'arc' ? 'pelote' : LEGENDAIRES.includes(famille) && rang === 3 ? famille : (FAMILLES[famille] || FAMILLES.copains)[rang];
export const enTenue = (x) => (typeof x === 'string' ? { f: x } : x || { f: 'copains' });
export const nomPerso = (rang, tenue) => { const t = enTenue(tenue), n = persoDe(rang, t.f); return t.s && n !== 'pelote' && !LEGENDAIRES.includes(n) ? `${n}@${t.s}` : n; };
const TETE = [[0, .41, .88, 0], [0, .33, 1, 0], [0, .35, .98, 0], [0, .35, .98, 0], [0, .30, 1.06, 0]], COU = [[0, -.15, .86], [0, -.115, 1.02], [0, -.125, 1], [0, -.125, 1], [0, -.25, .95]];
const TETES = { coccinella: [0, .43, .72, 0], topino: [0, .37, .74, 0], bradipronto: [0, .46, .86, 0], alce: [0, .35, .56, 0], bulldogone: [0, .33, 1, 0], dragonnet: [0, .42, .60, 0], nounours: [.01, .56, .60, 6], diplo: [.01, .50, .78, -5], suricate: [0, .43, .80, 0], zebre: [0, .33, .84, 0], lion: [0, .36, .80, 0], girafe: [0, .36, .56, 0], rhino: [0, .31, .92, 0], fraise: [0, .40, .78, 0], avocat: [0, .37, .66, 0], sushi: [0, .36, .92, 0], burger: [0, .35, 1, 0], gateau: [-.17, .36, .66, -10], sphinx: [0, .40, .68, 0], robot: [0, .36, .74, 0], herisson: [0, .45, .86, 0], ecureuil: [0, .33, .80, 0], hibou: [0, .37, .74, 0], raton: [0, .37, .84, 0], grizzli: [0, .33, .96, 0], bonhomme: [.085, .69, .50, 9], kitsune: [0, .38, .56, 0], cerf: [0, .37, .50, 0], guimauve: [0, .60, .56, 0], mammouth: [0, .44, .70, 0], renne: [0, .37, .52, 0], empereur: [.12, .63, .42, 12], tortue: [-.10, .33, .80, -8], phenix: [0, .36, .60, 0], alien: [0, .33, .62, 0], lapin: [0, .33, .90, 0], oeuf: [0, .47, .80, 0], tricera: [0, .33, .60, 0], plesio: [0, .27, 1, 0], morse: [0, .35, 1, 0], narval: [-.23, .30, .66, -16], licorne: [.20, .34, .56, 16], nuage: [-.23, .30, .66, -16], mouton: [0, .46, .84, 0], vache: [0, .38, .58, 0], hippo: [0, .32, .95, 0], grenouille: [0, .43, .54, 0], singe: [0, .34, .92, 0], elephant: [0, .35, .90, 0], pieuvre: [0, .32, 1, 0], fantome: [0, .39, .86, 0], dragon: [0, .37, .60, 0] };
const COUS = { diplo: [0, -.15, .92], rhino: [0, -.32, .85], fraise: [0, -.12, .84], avocat: [0, -.10, .84], sushi: [0, -.14, .92], burger: [0, -.13, 1], gateau: [0, -.22, .90], robot: [0, -.165, .90], grizzli: [0, -.20, .95], loutre: [0, -.09, .80], capybara: [0, -.29, .62], phoque: [0, -.20, .92], morse: [0, -.30, .85], hippo: [0, -.34, .85], pieuvre: [0, -.16, 1], fantome: [0, -.12, .84] };
const MANDARINE = [[.447, .346, .106], [.563, .488, .104]], OREILLES = Object.fromEntries(Object.entries({ panda: [.368, .439, .137, 34, .034], grizzli: [.411, .368, .132, 35, .018], hippo: [.368, .411, .100, 34, .028], pandaroux: [.388, .467, .152, 23, .052], ours: [.363, .439, .124, 33, .023], tigre: [.354, .425, .124, 34, .016], raton: [.345, .453, .128, 28, .026], guimauve: [.382, .453, .122, 29, .038], koala: [.478, .350, .222, 22, .020] }).map(([n, [x, ...q]]) => [n, [[x, ...q], [-x, ...q]]]));
export const devantChapeau = (nom, piece) => nom === 'capybara' ? MANDARINE : piece === 'casque' ? OREILLES[nom] : null;
const CASQUES = {};
const BANDEAUX = new Set(['fleurs', 'antennes']);      // sur l'empereur, un chapeau coiffe une pointe de la couronne ; un bandeau reste au pied
export const ancreTete = (nom, rang, piece) => piece === 'casque' ? CASQUES[nom] || TETE[rang] : nom === 'grenouille' && piece === 'paille' ? [0, .50, .54, 0] : nom === 'empereur' && BANDEAUX.has(piece) ? [0, .40, .50, 0] : TETES[nom] || TETE[rang],
  ancreCou = (nom, rang, piece) => { const b = COUS[nom] || COU[rang], L = PENDENT[piece]; if (piece === 'bouee') return rang === 4 ? [0, -.19, .95] : [b[0], b[1], Math.max(.8, b[2])]; if (nom === 'loutre' && (L || piece === 'medaille')) return [0, -.055, .60]; if (!L) return b; const z = (b[1] < -.2 ? b[1] * .8 : b[1]) - (piece === 'micro' ? 0 : TROMPES.has(nom) ? .06 : rang < 3 ? .03 : 0); return [b[0], z, Math.min(b[2], Math.max(.56, (z + BAS[rang]) / L))]; };
const TROMPES = new Set(['elephant', 'mammouth']), PENDENT = { bandana: .275, tartan: .335, serviette: .285, micro: .43, grelot: .265 }, BAS = [.55, .48, .49, .49, .43];
