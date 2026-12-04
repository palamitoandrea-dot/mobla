// loop.js — game loop a tick fisso.
// La logica avanza sempre a passi uguali (1/tickPerSecondo di secondo), qualunque sia l'FPS:
// un accumulatore raccoglie il tempo reale passato e lo "spende" in tick interi.
// Il disegno invece avviene una volta per frame.

import { CONFIG } from './config.js';

let velocita = 1; // moltiplicatore usato dal pannello debug (x10)

export function impostaVelocita(v) { velocita = v; }
export function leggiVelocita() { return velocita; }

export function avviaLoop(aggiorna, disegna) {
  const passo = 1 / CONFIG.tickPerSecondo;
  let accumulatore = 0;
  let ultimo = performance.now();

  function frame(ora) {
    // Tempo reale dall'ultimo frame, con un tetto (scheda in background, telefono in standby…)
    let delta = Math.min((ora - ultimo) / 1000, CONFIG.maxRecuperoSecondi);
    ultimo = ora;
    accumulatore += delta * velocita;

    while (accumulatore >= passo) {
      aggiorna(passo);
      accumulatore -= passo;
    }

    disegna();
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}
