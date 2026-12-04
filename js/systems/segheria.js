// segheria.js — trasforma la legna in assi, da sola. Un tocco accelera il pezzo in lavorazione.

import { CONFIG } from '../config.js';
import { emetti } from '../eventi.js';
import { bonusMoltiplica } from './upgrade.js';

export function secondiPerAsse(stato) {
  return CONFIG.segheria.secondiPerAsse * bonusMoltiplica(stato, 'lama');
}

export function aggiornaSegheria(stato, dt) {
  const seg = stato.segheria;
  let tempo = dt; // tempo da "spendere" in questo tick

  // Il ciclo permette più assi in un tick se la segheria diventa velocissima
  while (tempo > 0) {
    if (!seg.inLavorazione) {
      if (stato.legna < CONFIG.segheria.legnaPerAsse) return; // ferma: manca legna
      stato.legna -= CONFIG.segheria.legnaPerAsse;
      seg.inLavorazione = true;
    }
    const durata = secondiPerAsse(stato);
    const mancante = (1 - seg.progresso) * durata;
    if (tempo < mancante) {
      seg.progresso += tempo / durata;
      return;
    }
    tempo -= mancante;
    seg.progresso = 0;
    seg.inLavorazione = false;
    stato.assi += 1;
    emetti('asse');
  }
}

export function tappaSegheria(stato) {
  const seg = stato.segheria;
  if (!seg.inLavorazione) return false;
  seg.progresso = Math.min(0.999, seg.progresso + CONFIG.segheria.secondiBonusTap / secondiPerAsse(stato));
  return true;
}
