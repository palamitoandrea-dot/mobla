// save.js — salvataggio in localStorage con numero di versione e migrazioni.

import { CONFIG } from './config.js';
import { creaStatoIniziale } from './state.js';

// Migrazioni: la chiave è la versione DI PARTENZA. Ogni funzione porta il salvataggio
// alla versione successiva. Esempio per il futuro:
//   1: (s) => { s.reputazione = 50; s.versione = 2; return s; },
const MIGRAZIONI = {};

let resetInCorso = false;

const ePlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

// Unisce un salvataggio vecchio con lo stato iniziale attuale:
// i campi nuovi prendono il valore di default, quelli salvati vengono mantenuti.
function unisci(base, salvato) {
  const risultato = { ...base };
  for (const chiave of Object.keys(salvato)) {
    if (ePlainObject(base[chiave]) && ePlainObject(salvato[chiave])) {
      risultato[chiave] = unisci(base[chiave], salvato[chiave]);
    } else {
      risultato[chiave] = salvato[chiave];
    }
  }
  return risultato;
}

export function carica() {
  let testo = null;
  try {
    testo = localStorage.getItem(CONFIG.chiaveSalvataggio);
  } catch {
    return null; // localStorage non disponibile (es. navigazione privata molto restrittiva)
  }
  if (!testo) return null;

  try {
    let dati = JSON.parse(testo);
    let versione = dati.versione ?? 1;
    while (versione < CONFIG.versioneSalvataggio) {
      const migra = MIGRAZIONI[versione];
      if (!migra) break;
      dati = migra(dati);
      versione = dati.versione;
    }
    dati.versione = CONFIG.versioneSalvataggio;
    return unisci(creaStatoIniziale(), dati);
  } catch (errore) {
    console.warn('Salvataggio illeggibile, si riparte da zero.', errore);
    return null;
  }
}

export function salva(stato) {
  if (resetInCorso) return;
  try {
    stato.ultimoSalvataggio = Date.now();
    localStorage.setItem(CONFIG.chiaveSalvataggio, JSON.stringify(stato));
  } catch (errore) {
    console.warn('Impossibile salvare', errore);
  }
}

// Salva periodicamente e quando la pagina viene nascosta o chiusa.
export function avviaAutosave(stato) {
  setInterval(() => salva(stato), CONFIG.autosaveSecondi * 1000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') salva(stato);
  });
  window.addEventListener('pagehide', () => salva(stato));
  window.addEventListener('beforeunload', () => salva(stato));
}

export function resetta() {
  resetInCorso = true;
  try { localStorage.removeItem(CONFIG.chiaveSalvataggio); } catch { /* niente da fare */ }
  location.reload();
}
