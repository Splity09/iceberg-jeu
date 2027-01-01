import { AMBIANCE } from './fond.js';

const TEINTES = {
  copains: ['#ffdcae', '#e6894d', '#87392a'], banquise: ['#d3eefd', '#55a5dd', '#1c4c88'], ferme: ['#ffeaa8', '#e3a93a', '#7d4a14'], foret: ['#f7dcaa', '#bb7a3f', '#5b3214'], stars: ['#ffdbe0', '#e8879d', '#8c2f56'], jungle: ['#e6f5a9', '#69b153', '#1d573a'],
  dinos: ['#d4f6ea', '#45aca0', '#125059'], savane: ['#ffe6ab', '#e6a03e', '#86430f'], gourmands: ['#ffe1ce', '#ef8573', '#8e2d48'], magie: ['#f0dbff', '#a27fe0', '#402a86'], chats: ['#ffe3c2', '#ee8f67', '#b8433f'], brainrot: ['#d9fbe0', '#39b8a6', '#4a1f7a'],
  nature: ['#ffecd0', '#d3a06a', '#6f4024'], bonbon: ['#ffe7f1', '#f093bc', '#8d316c'], arcenciel: ['#e2f4ff', '#62afea', '#274a99'], nuit: ['#cfc9ff', '#6f69d6', '#221d63'], or: ['#fff3c4', '#dda034', '#74400e'],
  pasteque: ['#ffe0dc', '#ef6f75', '#1f5e3a'], flamme: ['#ffe39a', '#f07a35', '#7a1c22'], sirene: ['#d2fbf3', '#3fb9b6', '#2b3585'], neon: ['#ffc9f6', '#c84fd0', '#231552'], vache: ['#ffffff', '#a9c3d6', '#33465e'],
  hiver: ['#e4f4ff', '#6fb0e2', '#235086'], noelkit: ['#ffe4d2', '#d9604f', '#205a3e'], fete: ['#fff0b5', '#f09a55', '#8a2c6a'], pirate: ['#dcefee', '#4c9aa6', '#173a56'], cowboy: ['#ffe2b5', '#d98f4d', '#7a3520'], detective: ['#f1e6c8', '#a89a63', '#3f4a34'], gourmand: ['#ffe6da', '#f0907c', '#933650'],
  musique: ['#cdf3ff', '#3d9fd6', '#26256e'], fleurs: ['#ffe2e9', '#ef8fa8', '#8a2f5e'], plage: ['#dffaf2', '#4cc0c4', '#17607f'], magicien: ['#ecd9ff', '#8f62c8', '#3a1c62'], espace: ['#dcf7c0', '#5f8fd0', '#1c1f63'], royal: ['#ffefb6', '#c4537c', '#54174f'], viking: ['#e3eef3', '#7fa3b8', '#6b3424'], licornekit: ['#ffe9fb', '#d99be6', '#5f3a9a'], requin: ['#d6f0fb', '#5a9ec4', '#1c3f63'],
  p1: ['#fff0b8', '#eeb03c', '#8a4d10'], p2: ['#ffdbe4', '#ea6f96', '#8c2350'], p3: ['#e6d8ff', '#8d6bd8', '#3a2580'], p4: ['#ffe3ac', '#e8793a', '#7c2418'], tout: ['#fff0b8', '#f0a53a', '#8f3d1c'],
}, SECOURS = ['copains', 'banquise', 'stars', 'jungle', 'magie', 'or'];
export function teinte(id) {
  const m = AMBIANCE[id]; if (m) return [m.lum?.cle || m.mer[0], m.sous[0], sombre(m.sous[1])]; if (TEINTES[id]) return TEINTES[id];
  let n = 0; for (const c of id) n = n * 31 + c.charCodeAt(0) >>> 0; return TEINTES[SECOURS[n % SECOURS.length]];
}
function sombre(h) { const v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), l = (v[0] * .3 + v[1] * .59 + v[2] * .11) / 255, k = l > .24 ? .24 / l : 1; return `rgb(${v.map((x) => Math.round(x * k)).join()})`; }
export const couleurs = (id) => { const [a, b, c] = teinte(id); return `--a:${a};--b:${b};--c:${c}`; };

const GRANDES = new Set(['aurore', 'automne', 'bleu', 'bonbons', 'chambre', 'couchant', 'desert', 'foire', 'jurassique', 'lagon', 'lanternes', 'lune', 'noel', 'sakura', 'ville', 'volcan']);
export const affiche = (id) => `url(assets/cartes/${id}_${GRANDES.has(id) ? 'affiche' : 'vignette'}.webp)`;

const VEDETTE = {
  nature: ['copains', 0], bonbon: ['copains', 2], arcenciel: ['copains', 2], nuit: ['copains', 0], or: ['copains', 2], pasteque: ['copains', 3], flamme: ['copains', 2], sirene: ['banquise', 1], neon: ['copains', 0], vache: ['banquise', 2],
  hiver: ['banquise', 2], noelkit: ['copains', 0], fete: ['copains', 3], pirate: ['copains', 2], cowboy: ['copains', 1], detective: ['banquise', 0], gourmand: ['copains', 2], musique: ['copains', 0], fleurs: ['copains', 1], plage: ['banquise', 1], magicien: ['banquise', 0], espace: ['copains', 3], royal: ['copains', 2], viking: ['banquise', 2], licornekit: ['copains', 1], requin: ['banquise', 1],
};
export const vedetteDe = (id) => VEDETTE[id] || ['copains', 2];
