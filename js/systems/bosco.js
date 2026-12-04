// bosco.js — raccolta della legna: a tocchi sull'albero e con i boscaioli automatici.

import { CONFIG } from '../config.js';
import { emetti } from '../eventi.js';
import { bonusSomma } from './upgrade.js';

export function legnaPerTap(stato) {
  return CONFIG.bosco.legnaPerTap + bonusSomma(stato, 'ascia');
}

export function legnaAlSecondo(stato) {
  return bonusSomma(stato, 'boscaiolo');
}

export function tappaAlbero(stato) {
  const quantita = legnaPerTap(stato);
  stato.legna += quantita;
  stato.statistiche.tocchi++;
  emetti('legna', { quantita });
}

export function aggiornaBosco(stato, dt) {
  stato.legna += legnaAlSecondo(stato) * dt;
}
