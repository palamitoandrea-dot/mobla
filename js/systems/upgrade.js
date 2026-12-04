// upgrade.js — livelli, costi e acquisto degli upgrade.
// I numeri stanno in config.js; qui c'è solo come si usano.

import { CONFIG } from '../config.js';
import { emetti } from '../eventi.js';

const PER_ID = Object.fromEntries(CONFIG.upgrade.map((u) => [u.id, u]));

export function datiUpgrade(id) { return PER_ID[id]; }

export function livello(stato, id) { return stato.upgrade[id] ?? 0; }

export function alMassimo(stato, id) { return livello(stato, id) >= PER_ID[id].max; }

export function costo(stato, id) {
  const u = PER_ID[id];
  return Math.ceil(u.costoBase * Math.pow(u.crescita, livello(stato, id)));
}

export function puoComprare(stato, id) {
  return !alMassimo(stato, id) && stato.soldi >= costo(stato, id);
}

export function compra(stato, id) {
  if (!puoComprare(stato, id)) return false;
  stato.soldi -= costo(stato, id);
  stato.upgrade[id] = livello(stato, id) + 1;
  emetti('upgrade', { id, livello: stato.upgrade[id] });
  return true;
}

// Effetto totale di un upgrade "somma": valore × livello
export function bonusSomma(stato, id) { return PER_ID[id].valore * livello(stato, id); }

// Effetto totale di un upgrade "moltiplica": valore ^ livello (es. 0,85^3)
export function bonusMoltiplica(stato, id) { return Math.pow(PER_ID[id].valore, livello(stato, id)); }

// Un prodotto è disponibile se lo è di base o se è stato comprato l'upgrade che lo sblocca
export function prodottoSbloccato(stato, idProdotto) {
  if (CONFIG.prodotti[idProdotto].sbloccato) return true;
  return CONFIG.upgrade.some((u) => u.sblocca === idProdotto && livello(stato, u.id) > 0);
}
