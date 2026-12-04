// falegnameria.js — trasforma le assi nel mobile scelto e lo manda in magazzino.
// Se il magazzino è pieno, il pezzo finito aspetta sul banco.

import { CONFIG } from '../config.js';
import { emetti } from '../eventi.js';
import { bonusMoltiplica, prodottoSbloccato } from './upgrade.js';
import { magazzinoPieno } from './negozio.js';

export function secondiProduzione(stato, idProdotto) {
  return CONFIG.prodotti[idProdotto].secondi * bonusMoltiplica(stato, 'banco');
}

export function scegliProdotto(stato, idProdotto) {
  if (!prodottoSbloccato(stato, idProdotto)) return false;
  stato.falegnameria.prodotto = idProdotto;
  return true;
}

// true se c'è un pezzo finito che non entra in magazzino
export function falegnameriaBloccata(stato) {
  const fal = stato.falegnameria;
  return fal.inLavorazione !== null && fal.progresso >= 1;
}

export function aggiornaFalegnameria(stato, dt) {
  const fal = stato.falegnameria;
  let tempo = dt;

  while (tempo > 0) {
    if (fal.inLavorazione === null) {
      const p = CONFIG.prodotti[fal.prodotto];
      if (stato.assi < p.assi) return; // ferma: mancano assi
      stato.assi -= p.assi;
      fal.inLavorazione = fal.prodotto;
      fal.progresso = 0;
    }

    if (fal.progresso < 1) {
      const durata = secondiProduzione(stato, fal.inLavorazione);
      const mancante = (1 - fal.progresso) * durata;
      if (tempo < mancante) {
        fal.progresso += tempo / durata;
        return;
      }
      tempo -= mancante;
      fal.progresso = 1;
    }

    // Pezzo finito: va in magazzino se c'è posto, altrimenti aspetta
    if (magazzinoPieno(stato)) return;
    stato.magazzino[fal.inLavorazione] += 1;
    emetti('mobile', { prodotto: fal.inLavorazione });
    fal.inLavorazione = null;
    fal.progresso = 0;
  }
}

export function tappaFalegnameria(stato) {
  const fal = stato.falegnameria;
  if (fal.inLavorazione === null || fal.progresso >= 1) return false;
  const durata = secondiProduzione(stato, fal.inLavorazione);
  fal.progresso = Math.min(0.999, fal.progresso + CONFIG.falegnameria.secondiBonusTap / durata);
  return true;
}
