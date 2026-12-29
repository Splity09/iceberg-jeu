export let actif = false;
let n = 0, dernier = 0, boite = null, L = [], C = [], total = 0, lentes = 0, pire = 0;
const quant = (T, p) => [...T].sort((a, b) => a - b)[Math.floor((T.length - 1) * p)];
export function appui() {      // vrai au cinquième appui : les vidéos d'essai (pubs.js)
  const t = performance.now(); n = t - dernier < 700 ? n + 1 : 1; dernier = t; if (n < 10) return n === 5; n = 0; actif = !actif; boite?.remove(); boite = null; if (!actif) return;
  total = lentes = pire = 0; L = []; C = []; boite = document.createElement('div'); boite.id = 'mesure'; boite.textContent = '...'; document.querySelector('#app').append(boite);
  boite.addEventListener('click', () => { const a = sessionStorage.getItem('secours'); a ? sessionStorage.removeItem('secours') : sessionStorage.setItem('secours', '1'); location.reload(); });      // toucher la boîte change de moteur, pour comparer, jusqu'à la fermeture de l'app
}
export function image(brut, calcul, o) {
  const ms = brut * 1000; if (ms > 400) return; L.push(ms); C.push(calcul); total++; if (ms > 21) lentes++; pire = Math.max(pire, ms); if (L.length < 90) return;
  boite.textContent = `${(1000 / quant(L, .5)).toFixed(0)} i/s  p95 ${quant(L, .95).toFixed(1)}  pire ${Math.max(...L).toFixed(0)} ms\ncalcul ${quant(C, .5).toFixed(1)}  p95 ${quant(C, .95).toFixed(1)} ms\nlentes ${lentes}/${total}  pire ${pire.toFixed(0)}\n${o.moteur}  finesse ${o.palier}  ${o.l} px  ${o.envois} envois\n${o.video}`; L = []; C = [];
}
