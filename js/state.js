// state.js — lo stato iniziale di una partita nuova.
// Tutto ciò che va salvato vive dentro questo oggetto (solo dati semplici, niente funzioni).

import { CONFIG } from './config.js';
import { generaNomeSvedese } from './nomi.js';

export function creaStatoIniziale() {
  const nomiProdotti = {};
  const magazzino = {};
  for (const id of Object.keys(CONFIG.prodotti)) {
    nomiProdotti[id] = generaNomeSvedese();
    magazzino[id] = 0;
  }

  return {
    versione: CONFIG.versioneSalvataggio,
    tempo: 0,                    // secondi di gioco trascorsi
    soldi: CONFIG.soldiIniziali,
    legna: 0,
    assi: 0,
    segheria: { inLavorazione: false, progresso: 0 },
    falegnameria: { prodotto: 'sedia', inLavorazione: null, progresso: 0 },
    magazzino,                   // { sedia: 0, tavolino: 0 }
    showroom: [],                // un elemento per posto espositivo: id del prodotto oppure null
    negozio: {
      clienti: [],
      fila: [],                  // id dei clienti in fila, in ordine
      cassa: { clienteId: null, progresso: 0 },
      prossimoCliente: CONFIG.clienti.primoClienteDopo,
      prossimoId: 1,
    },
    upgrade: {},                 // { idUpgrade: livello }
    nomiProdotti,
    venditeRecenti: [],          // [tempo, importo] per il guadagno al secondo
    statistiche: { venduti: 0, clientiPersi: 0, guadagnoTotale: 0, tocchi: 0 },
    ultimoSalvataggio: Date.now(),
  };
}
