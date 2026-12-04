// formato.js — numeri grandi leggibili: 950 · 1,2K · 3,4M · 5,6B · 7,8T …

const SUFFISSI = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];

// decimali: quante cifre decimali mostrare sotto 10 (utile per i valori al secondo)
export function formatta(n, decimali = 0) {
  if (!Number.isFinite(n)) return '∞';
  if (n < 0) return '-' + formatta(-n, decimali);

  if (n < 1000) {
    if (n < 10 && decimali > 0) {
      const fattore = 10 ** decimali;
      return String(Math.floor(n * fattore) / fattore).replace('.', ',');
    }
    return String(Math.floor(n));
  }

  let i = 0;
  while (n >= 1000 && i < SUFFISSI.length - 1) { n /= 1000; i++; }
  // Arrotondo per difetto: meglio "999K" che un falso "1000K"
  const valore = n >= 100 ? Math.floor(n) : Math.floor(n * 10) / 10;
  return String(valore).replace('.', ',') + SUFFISSI[i];
}
