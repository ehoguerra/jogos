/* Rolê — baralho comum de 52 cartas (regras, sem tela). Carta = v * 4 + n, com v 0 a 12 (A, 2, 3 … 10, J, Q, K) e n 0 a 3 (ouros, espadas, copas, paus). Curinga = 52 ou mais. */
(function (root) {
  'use strict';
  const VAL = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'], NAIPE = ['ouros', 'espadas', 'copas', 'paus'], POR = ['Ás', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'Valete', 'Dama', 'Rei'];
  const v = c => c >> 2, n = c => c & 3, curinga = c => c >= 52, nome = c => curinga(c) ? 'Curinga' : `${POR[v(c)]} de ${NAIPE[n(c)]}`, curto = c => curinga(c) ? 'Curinga' : VAL[v(c)], vermelha = c => !curinga(c) && !(n(c) & 1);
  // quantos baralhos juntos e quantos curingas por baralho; embaralhe com shuffle(S, …) do core.js
  const novo = (baralhos = 1, curingas = 0) => { const L = []; for (let b = 0; b < baralhos; b++) { for (let c = 0; c < 52; c++) L.push(c); for (let k = 0; k < curingas; k++) L.push(52 + k); } return L; };
  const X = { VAL, NAIPE, POR, v, n, curinga, nome, curto, vermelha, novo };
  if (typeof module !== 'undefined' && module.exports) module.exports = X; else root.RMBaralho = X;
})(typeof self !== 'undefined' ? self : this);
