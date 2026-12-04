// eventi.js — un piccolissimo "bus" di eventi.
// La logica annuncia cosa succede (es. una vendita) e l'interfaccia ascolta per mostrare effetti,
// così i sistemi non devono sapere nulla del DOM.

const ascoltatori = new Map();

export function ascolta(nome, funzione) {
  if (!ascoltatori.has(nome)) ascoltatori.set(nome, []);
  ascoltatori.get(nome).push(funzione);
}

export function emetti(nome, dati = {}) {
  const lista = ascoltatori.get(nome);
  if (lista) for (const f of lista) f(dati);
}
