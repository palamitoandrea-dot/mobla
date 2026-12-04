// config.js — TUTTI i numeri di bilanciamento del gioco.
// Ritocca qui costi, tempi, prezzi e curve di crescita: la logica legge solo da questo file.
// Regola generale: i tempi sono in secondi di gioco, i soldi nella valuta indicata sotto.

export const CONFIG = {
  // --- Generale -----------------------------------------------------------
  versioneSalvataggio: 1,        // alzala quando cambia la forma del salvataggio (e aggiungi una migrazione in save.js)
  chiaveSalvataggio: 'moblo-salvataggio',
  tickPerSecondo: 10,            // tick della logica al secondo, indipendenti dagli FPS
  maxRecuperoSecondi: 300,       // se la scheda torna attiva dopo una pausa, recupera al massimo questi secondi
  autosaveSecondi: 10,           // salvataggio automatico ogni N secondi reali
  valuta: 'kr',                  // corone "svedesi", ovviamente
  soldiIniziali: 0,
  finestraGuadagnoSecondi: 60,   // su quanti secondi calcolare il guadagno al secondo mostrato in alto

  // --- Bosco --------------------------------------------------------------
  bosco: {
    legnaPerTap: 1,              // legna per ogni tocco sull'albero (prima degli upgrade)
  },

  // --- Segheria: legna -> assi ---------------------------------------------
  segheria: {
    legnaPerAsse: 3,
    secondiPerAsse: 1.5,
    secondiBonusTap: 0.35,       // ogni tocco sulla segheria anticipa la lavorazione di questi secondi
  },

  // --- Falegnameria: assi -> mobili ----------------------------------------
  falegnameria: {
    secondiBonusTap: 0.35,
  },

  // --- Prodotti -------------------------------------------------------------
  // assi: assi necessarie · secondi: tempo di produzione · prezzo: prezzo di vendita
  // sbloccato: false = va sbloccato con l'upgrade che ha "sblocca" uguale al suo id
  prodotti: {
    sedia:    { nome: 'Sedia',    assi: 3, secondi: 3.5, prezzo: 15, sbloccato: true },
    tavolino: { nome: 'Tavolino', assi: 5, secondi: 5,   prezzo: 34, sbloccato: false },
  },

  // --- Magazzino e showroom -------------------------------------------------
  magazzino: { capienzaBase: 8 },
  showroom:  { postiBase: 3 },

  // --- Clienti --------------------------------------------------------------
  clienti: {
    primoClienteDopo: 4,         // secondi prima del primo cliente in una partita nuova
    intervalloBase: 4.5,           // secondi medi tra un cliente e l'altro
    variazione: 0.4,             // ±40% casuale sull'intervallo
    maxNelNegozio: 12,           // oltre questo numero non entra nessuno
    secondiCamminata: 1.6,       // dall'ingresso allo showroom
    secondiGuardare: 1.6,        // tempo davanti al mobile prima di andare in fila
    pazienzaFila: 14,            // secondi in fila prima di andarsene arrabbiato
    maxFila: 4,                  // se la fila è già così lunga, il cliente rinuncia subito
    secondiUscita: 1.6,
    emoji: ['🧑', '👩', '👨', '👵', '👴', '🧔', '👩‍🦰', '🧑‍🦱', '👱', '👨‍🦳', '🧕', '👩‍🦳', '🧑‍🦲'],
  },

  // --- Cassa ----------------------------------------------------------------
  cassa: { secondiServizio: 2.2 },

  // --- Upgrade --------------------------------------------------------------
  // costo = costoBase × crescita^livello (arrotondato per eccesso)
  // valore: per gli upgrade "somma" si aggiunge a ogni livello, per quelli "moltiplica" si moltiplica a ogni livello
  upgrade: [
    { id: 'ascia',      emoji: '🪓', nome: 'Ascia affilata',    descrizione: '+1 legna per tocco',             tipo: 'somma',      valore: 1,    costoBase: 10,  crescita: 1.6,  max: 25 },
    { id: 'boscaiolo',  emoji: '🧔', nome: 'Boscaiolo',         descrizione: '+0,5 legna/s, anche senza toccare', tipo: 'somma',   valore: 0.5,  costoBase: 18,  crescita: 1.42, max: 60 },
    { id: 'lama',       emoji: '⚙️', nome: 'Lama nuova',        descrizione: 'Segheria 15% più veloce',        tipo: 'moltiplica', valore: 0.85, costoBase: 22,  crescita: 1.6,  max: 15 },
    { id: 'banco',      emoji: '🔨', nome: 'Banco da lavoro',   descrizione: 'Falegnameria 15% più veloce',    tipo: 'moltiplica', valore: 0.85, costoBase: 30,  crescita: 1.6,  max: 15 },
    { id: 'scaffali',   emoji: '📦', nome: 'Scaffali extra',    descrizione: '+6 posti in magazzino',          tipo: 'somma',      valore: 6,    costoBase: 35,  crescita: 1.7,  max: 20 },
    { id: 'volantini',  emoji: '📰', nome: 'Volantini',         descrizione: 'Clienti 15% più frequenti',      tipo: 'moltiplica', valore: 0.85, costoBase: 25,  crescita: 1.55, max: 20 },
    { id: 'cassiere',   emoji: '🧾', nome: 'Cassiere allenato', descrizione: 'Cassa 15% più veloce',           tipo: 'moltiplica', valore: 0.85, costoBase: 40,  crescita: 1.6,  max: 15 },
    { id: 'espositore', emoji: '🏷️', nome: 'Espositore',        descrizione: '+1 posto nello showroom',        tipo: 'somma',      valore: 1,    costoBase: 60,  crescita: 1.9,  max: 5 },
    { id: 'tavolino',   emoji: '📐', nome: 'Progetto tavolino', descrizione: 'Sblocca il tavolino: vale più del doppio', tipo: 'sblocco', sblocca: 'tavolino', costoBase: 90, crescita: 1, max: 1 },
  ],
};
