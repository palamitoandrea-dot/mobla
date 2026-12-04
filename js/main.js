// main.js — punto di partenza: carica la partita, collega interfaccia e loop.

import { creaStatoIniziale } from './state.js';
import { carica, avviaAutosave } from './save.js';
import { avviaLoop } from './loop.js';
import { aggiornaBosco } from './systems/bosco.js';
import { aggiornaSegheria } from './systems/segheria.js';
import { aggiornaFalegnameria } from './systems/falegnameria.js';
import { aggiornaNegozio, sistemaShowroom } from './systems/negozio.js';
import { inizializzaUI, disegna } from './ui/render.js';
import { inizializzaDebug } from './ui/debug.js';

const stato = carica() ?? creaStatoIniziale();
sistemaShowroom(stato);

// Un tick di logica: l'ordine segue la filiera
function aggiorna(dt) {
  stato.tempo += dt;
  aggiornaBosco(stato, dt);
  aggiornaSegheria(stato, dt);
  aggiornaFalegnameria(stato, dt);
  aggiornaNegozio(stato, dt);
}

inizializzaUI(stato);
inizializzaDebug(stato);
avviaAutosave(stato);
avviaLoop(aggiorna, disegna);

// Accesso comodo dalla console del browser per le prove: window.moblo.stato
window.moblo = { stato };
