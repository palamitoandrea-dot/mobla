// negozio.js — magazzino, showroom, clienti e cassa.
//
// Percorso di un cliente (campo "fase"):
//   entra   → cammina dall'ingresso verso un posto dello showroom
//   guarda  → ha preso un mobile e ci pensa un attimo
//   fila    → aspetta alla cassa (se aspetta troppo se ne va arrabbiato)
//   cassa   → sta pagando
//   esce    → se ne va (felice o arrabbiato) e poi sparisce

import { CONFIG } from '../config.js';
import { emetti } from '../eventi.js';
import { bonusSomma, bonusMoltiplica } from './upgrade.js';

const C = CONFIG.clienti;

// ---------- Magazzino ----------

export function capienzaMagazzino(stato) {
  return CONFIG.magazzino.capienzaBase + bonusSomma(stato, 'scaffali');
}

export function pezziInMagazzino(stato) {
  return Object.values(stato.magazzino).reduce((a, b) => a + b, 0);
}

export function magazzinoPieno(stato) {
  return pezziInMagazzino(stato) >= capienzaMagazzino(stato);
}

// ---------- Showroom ----------

export function postiShowroom(stato) {
  return CONFIG.showroom.postiBase + bonusSomma(stato, 'espositore');
}

// Allinea il numero di posti espositivi agli upgrade comprati
export function sistemaShowroom(stato) {
  while (stato.showroom.length < postiShowroom(stato)) stato.showroom.push(null);
}

// Riempie i posti vuoti prendendo dal magazzino il prodotto più abbondante
function rifornisciShowroom(stato) {
  for (let i = 0; i < stato.showroom.length; i++) {
    if (stato.showroom[i] !== null) continue;
    let migliore = null;
    for (const [id, quanti] of Object.entries(stato.magazzino)) {
      if (quanti > 0 && (migliore === null || quanti > stato.magazzino[migliore])) migliore = id;
    }
    if (migliore === null) return;
    stato.magazzino[migliore] -= 1;
    stato.showroom[i] = migliore;
  }
}

// Un cliente che rinuncia rimette a posto il mobile
function rimettiAPosto(stato, idProdotto) {
  const vuoto = stato.showroom.indexOf(null);
  if (vuoto >= 0) stato.showroom[vuoto] = idProdotto;
  else stato.magazzino[idProdotto] += 1;
}

// ---------- Clienti e cassa ----------

export function prezzo(idProdotto) { return CONFIG.prodotti[idProdotto].prezzo; }

export function intervalloClienti(stato) {
  return C.intervalloBase * bonusMoltiplica(stato, 'volantini');
}

export function secondiCassa(stato) {
  return CONFIG.cassa.secondiServizio * bonusMoltiplica(stato, 'cassiere');
}

function nuovoCliente(stato) {
  const n = stato.negozio;
  n.clienti.push({
    id: n.prossimoId++,
    emoji: C.emoji[Math.floor(Math.random() * C.emoji.length)],
    fase: 'entra',
    timer: C.secondiCamminata,
    posto: Math.floor(Math.random() * stato.showroom.length), // dove si dirige
    prodotto: null,
    attesa: 0,
    umore: null,
  });
}

function faiUscire(stato, cliente, felice, motivo) {
  cliente.fase = 'esce';
  cliente.timer = C.secondiUscita;
  cliente.umore = felice ? '😊' : (motivo === 'vuoto' ? '😞' : '😡');
  if (!felice) {
    if (cliente.prodotto) rimettiAPosto(stato, cliente.prodotto);
    cliente.prodotto = null;
    stato.statistiche.clientiPersi++;
    emetti('clientePerso', { motivo, cliente });
  }
}

// Sceglie il mobile: preferibilmente quello del posto verso cui stava camminando
function prendiMobile(stato, cliente) {
  let indice = stato.showroom[cliente.posto] ? cliente.posto : -1;
  if (indice < 0) {
    const pieni = stato.showroom.map((p, i) => (p ? i : -1)).filter((i) => i >= 0);
    if (pieni.length === 0) return false;
    indice = pieni[Math.floor(Math.random() * pieni.length)];
  }
  cliente.prodotto = stato.showroom[indice];
  cliente.posto = indice;
  stato.showroom[indice] = null;
  return true;
}

function incassa(stato, cliente) {
  const importo = prezzo(cliente.prodotto);
  stato.soldi += importo;
  stato.statistiche.venduti++;
  stato.statistiche.guadagnoTotale += importo;
  stato.venditeRecenti.push([stato.tempo, importo]);
  emetti('vendita', { importo, prodotto: cliente.prodotto, cliente });
}

export function aggiornaNegozio(stato, dt) {
  const n = stato.negozio;
  sistemaShowroom(stato);
  rifornisciShowroom(stato);

  // Arrivo di nuovi clienti
  n.prossimoCliente -= dt;
  if (n.prossimoCliente <= 0) {
    const casuale = 1 + (Math.random() * 2 - 1) * C.variazione;
    n.prossimoCliente = intervalloClienti(stato) * casuale;
    if (n.clienti.length < C.maxNelNegozio) nuovoCliente(stato);
  }

  // Ogni cliente avanza nella sua fase
  for (const cliente of n.clienti) {
    switch (cliente.fase) {
      case 'entra':
        cliente.timer -= dt;
        if (cliente.timer <= 0) {
          if (prendiMobile(stato, cliente)) {
            cliente.fase = 'guarda';
            cliente.timer = C.secondiGuardare;
          } else {
            faiUscire(stato, cliente, false, 'vuoto');
          }
        }
        break;

      case 'guarda':
        cliente.timer -= dt;
        if (cliente.timer <= 0) {
          if (n.fila.length >= C.maxFila) {
            faiUscire(stato, cliente, false, 'fila');
          } else {
            cliente.fase = 'fila';
            cliente.attesa = 0;
            n.fila.push(cliente.id);
          }
        }
        break;

      case 'fila':
        cliente.attesa += dt;
        if (cliente.attesa > C.pazienzaFila) {
          n.fila = n.fila.filter((id) => id !== cliente.id);
          faiUscire(stato, cliente, false, 'pazienza');
        }
        break;

      case 'esce':
        cliente.timer -= dt;
        break;
    }
  }

  // La cassa serve il primo della fila
  const cassa = n.cassa;
  if (cassa.clienteId === null && n.fila.length > 0) {
    cassa.clienteId = n.fila.shift();
    cassa.progresso = 0;
    const c = n.clienti.find((x) => x.id === cassa.clienteId);
    if (c) c.fase = 'cassa';
  }
  if (cassa.clienteId !== null) {
    const c = n.clienti.find((x) => x.id === cassa.clienteId);
    if (!c) {
      cassa.clienteId = null;
    } else {
      cassa.progresso += dt / secondiCassa(stato);
      if (cassa.progresso >= 1) {
        incassa(stato, c);
        faiUscire(stato, c, true);
        cassa.clienteId = null;
        cassa.progresso = 0;
      }
    }
  }

  // Via i clienti usciti e le vendite troppo vecchie
  n.clienti = n.clienti.filter((c) => !(c.fase === 'esce' && c.timer <= 0));
  const limite = stato.tempo - CONFIG.finestraGuadagnoSecondi;
  while (stato.venditeRecenti.length && stato.venditeRecenti[0][0] < limite) stato.venditeRecenti.shift();
}

// Guadagno medio al secondo nell'ultima finestra di tempo
export function guadagnoAlSecondo(stato) {
  const finestra = Math.min(CONFIG.finestraGuadagnoSecondi, Math.max(stato.tempo, 1));
  const totale = stato.venditeRecenti.reduce((a, v) => a + v[1], 0);
  return totale / finestra;
}
