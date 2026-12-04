// debug.js — pannello nascosto per provare il gioco in fretta.
// Si attiva aggiungendo ?debug all'indirizzo (es. index.html?debug).

import { CONFIG } from '../config.js';
import { impostaVelocita, leggiVelocita } from '../loop.js';
import { resetta, salva } from '../save.js';

export function inizializzaDebug(stato) {
  if (!new URLSearchParams(location.search).has('debug')) return;

  const pannello = document.getElementById('debug');
  pannello.hidden = false;
  pannello.innerHTML = `
    <button class="debug-titolo" data-azione="apri">🐞 debug</button>
    <div class="debug-corpo">
      <button data-azione="velocita">Velocità x1</button>
      <button data-azione="soldi">+1.000 ${CONFIG.valuta}</button>
      <button data-azione="soldiTanti">+1M ${CONFIG.valuta}</button>
      <button data-azione="legna">+100 🪵</button>
      <button data-azione="assi">+50 assi</button>
      <button data-azione="salva">Salva ora</button>
      <button data-azione="reset" class="pericolo">Reset</button>
    </div>`;

  pannello.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    switch (b.dataset.azione) {
      case 'apri': pannello.classList.toggle('aperto'); break;
      case 'velocita': {
        const nuova = leggiVelocita() === 1 ? 10 : 1;
        impostaVelocita(nuova);
        b.textContent = `Velocità x${nuova}`;
        break;
      }
      case 'soldi': stato.soldi += 1000; break;
      case 'soldiTanti': stato.soldi += 1e6; break;
      case 'legna': stato.legna += 100; break;
      case 'assi': stato.assi += 50; break;
      case 'salva': salva(stato); break;
      case 'reset': resetta(); break;
    }
  });
}
