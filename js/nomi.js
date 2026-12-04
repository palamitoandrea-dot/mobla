// nomi.js — generatore di nomi "svedesi" inventati per i prodotti (es. BJÖRKLUND, SNÖRP).
// Nella Fase 3 verrà arricchito; per ora dà un nome a ogni linea di prodotto.

const INIZI = ['BJ', 'SN', 'KL', 'FR', 'GL', 'STR', 'SK', 'TR', 'VR', 'H', 'L', 'M', 'N', 'P', 'R', 'S', 'T', 'V', 'D', 'G', 'K', 'FL', 'BR'];
const VOCALI = ['Ö', 'Å', 'Ä', 'O', 'U', 'I', 'E', 'A', 'Y'];
const CENTRI = ['RK', 'LL', 'ND', 'RP', 'GG', 'ST', 'SK', 'LM', 'RN', 'KT', 'MB', 'FF', 'NN', 'RG', 'LT'];
const FINALI = ['', 'A', 'E', 'UND', 'BERG', 'ÖN', 'IG', 'SA', 'LA', 'STA', 'LUND', 'VIK', 'ELL', 'Y'];

const scegli = (lista) => lista[Math.floor(Math.random() * lista.length)];

export function generaNomeSvedese() {
  for (let tentativo = 0; tentativo < 20; tentativo++) {
    let nome = scegli(INIZI) + scegli(VOCALI) + scegli(CENTRI);
    if (Math.random() < 0.5) nome += scegli(VOCALI) + scegli(FINALI);
    else nome += scegli(FINALI);
    if (nome.length >= 4 && nome.length <= 10) return nome;
  }
  return 'SNÖRP';
}
