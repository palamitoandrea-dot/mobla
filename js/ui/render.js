// render.js — collega i comandi all'interfaccia e ridisegna lo schermo partendo dallo stato.
// Regola: si scrive nel DOM solo quando un valore cambia davvero (più fluido sul telefono).

import { CONFIG } from '../config.js';
import { ascolta } from '../eventi.js';
import { leggiVelocita } from '../loop.js';
import { formatta } from './formato.js';
import { icona } from './icone.js';
import { numeroVolante, centroDi, animaClasse } from './effetti.js';
import { tappaAlbero, legnaPerTap, legnaAlSecondo } from '../systems/bosco.js';
import { tappaSegheria, secondiPerAsse } from '../systems/segheria.js';
import { tappaFalegnameria, scegliProdotto, falegnameriaBloccata } from '../systems/falegnameria.js';
import { capienzaMagazzino, pezziInMagazzino, guadagnoAlSecondo, prezzo } from '../systems/negozio.js';
import { compra, costo, puoComprare, alMassimo, livello, prodottoSbloccato } from '../systems/upgrade.js';
import { resetta } from '../save.js';

const $ = (id) => document.getElementById(id);
const V = CONFIG.valuta;
const C = CONFIG.clienti;

// Scrive testo/HTML/stile solo se è cambiato rispetto all'ultima volta
function testo(el, valore) { if (el._t !== valore) { el._t = valore; el.textContent = valore; } }
function html(el, valore) { if (el._h !== valore) { el._h = valore; el.innerHTML = valore; } }
function larghezza(el, frazione) {
  const v = `${Math.round(Math.max(0, Math.min(1, frazione)) * 1000) / 10}%`;
  if (el._w !== v) { el._w = v; el.style.width = v; }
}

let stato;

// ====================================================================
// Inizializzazione: costruisce le parti fisse e collega i comandi
// ====================================================================
export function inizializzaUI(s) {
  stato = s;

  // --- Albero: pointerdown per una risposta immediata al tocco ---
  $('albero').addEventListener('pointerdown', (e) => {
    tappaAlbero(stato);
    animaClasse($('albero'), 'scossa');
    numeroVolante(`+${formatta(legnaPerTap(stato))} 🪵`, e.clientX, e.clientY);
  });

  // --- Macchine: un tocco accelera il pezzo in lavorazione ---
  $('segheria').addEventListener('pointerdown', (e) => {
    if (tappaSegheria(stato)) {
      animaClasse($('segheria'), 'premuta');
      numeroVolante('⚡', e.clientX, e.clientY, 'piccolo');
    }
  });
  $('falegnameria').addEventListener('pointerdown', (e) => {
    if (e.target.closest('.scelta-prodotto')) return; // i pulsanti prodotto non accelerano
    if (tappaFalegnameria(stato)) {
      animaClasse($('falegnameria'), 'premuta');
      numeroVolante('⚡', e.clientX, e.clientY, 'piccolo');
    }
  });

  // --- Scelta del prodotto in falegnameria ---
  const scelta = $('sceltaProdotto');
  for (const [id, p] of Object.entries(CONFIG.prodotti)) {
    const b = document.createElement('button');
    b.className = 'btn-prodotto';
    b.dataset.prodotto = id;
    b.innerHTML = `<span class="ico">${icona(id)}</span><span class="nome">${p.nome}</span>`;
    b.addEventListener('click', () => scegliProdotto(stato, id));
    scelta.appendChild(b);
  }

  html($('ricettaSegheria'), `${CONFIG.segheria.legnaPerAsse} 🪵 → 1 ${icona('asse')}`);
  html($('iconaAssi'), icona('asse'));

  // --- Lista upgrade ---
  const lista = $('listaUpgrade');
  for (const u of CONFIG.upgrade) {
    const b = document.createElement('button');
    b.className = 'upgrade';
    b.dataset.id = u.id;
    b.innerHTML = `
      <span class="upg-emoji">${u.emoji}</span>
      <span class="upg-testo"><b>${u.nome}</b><small>${u.descrizione}</small></span>
      <span class="upg-lato"><span class="upg-livello"></span><span class="upg-costo"></span></span>`;
    b.addEventListener('click', () => {
      if (compra(stato, u.id)) {
        animaClasse(b, 'comprato');
        const { x, y } = centroDi(b);
        numeroVolante(`Lv ${livello(stato, u.id)}!`, x, y, 'livello');
      }
    });
    lista.appendChild(b);
  }

  // --- Schede ---
  document.querySelectorAll('.scheda-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.scheda-btn').forEach((b) => b.classList.toggle('attiva', b === btn));
      document.querySelectorAll('.scheda').forEach((s) => s.classList.toggle('attiva', s.id === `scheda-${btn.dataset.scheda}`));
    });
  });

  // --- Reset con doppia conferma (niente popup bloccanti) ---
  const reset = $('btnReset');
  let confermaTimer = null;
  reset.addEventListener('click', () => {
    if (reset.classList.contains('conferma')) { resetta(); return; }
    reset.classList.add('conferma');
    reset.textContent = 'Sicuro? Tocca di nuovo per cancellare tutto';
    clearTimeout(confermaTimer);
    confermaTimer = setTimeout(() => {
      reset.classList.remove('conferma');
      reset.textContent = 'Ricomincia da zero';
    }, 3000);
  });

  // --- Effetti legati agli eventi della logica ---
  ascolta('vendita', ({ importo }) => {
    const { x, y } = centroDi($('bancoCassa'));
    numeroVolante(`+${formatta(importo)} ${V}`, x, y - 20, 'soldi');
    animaClasse($('soldi'), 'rimbalzo');
  });
  ascolta('mobile', ({ prodotto }) => {
    if (!$('scheda-filiera').classList.contains('attiva')) return;
    const { x, y } = centroDi($('falegnameria'));
    numeroVolante(`+1 ${icona(prodotto)}`, x, y - 10, 'piccolo');
  });
}

// ====================================================================
// Disegno di ogni frame
// ====================================================================
export function disegna() {
  disegnaTestata();
  disegnaFiliera();
  disegnaNegozio();
  disegnaUpgrade();
}

function disegnaTestata() {
  testo($('soldi'), `${formatta(stato.soldi)} ${V}`);
  testo($('alSecondo'), `${formatta(guadagnoAlSecondo(stato), 1)} ${V}/s`);
}

function disegnaFiliera() {
  // Bosco
  testo($('legna'), formatta(stato.legna));
  const auto = legnaAlSecondo(stato);
  testo($('legnaInfo'), auto > 0
    ? `+${formatta(legnaPerTap(stato))} a tocco · +${formatta(auto, 1)}/s dai boscaioli`
    : `+${formatta(legnaPerTap(stato))} a tocco. Tocca l'albero!`);
  const nBoscaioli = livello(stato, 'boscaiolo');
  testo($('boscaioli'), '🧔'.repeat(Math.min(nBoscaioli, 8)) + (nBoscaioli > 8 ? ` ×${nBoscaioli}` : ''));

  // Segheria
  const seg = stato.segheria;
  larghezza($('barraSegheria'), seg.inLavorazione ? seg.progresso : 0);
  testo($('statoSegheria'), seg.inLavorazione
    ? `${formatta(secondiPerAsse(stato), 1)}s per asse`
    : 'Ferma: serve legna');
  $('segheria').classList.toggle('ferma', !seg.inLavorazione);
  testo($('assi'), formatta(stato.assi));

  // Falegnameria
  const fal = stato.falegnameria;
  const scelto = CONFIG.prodotti[fal.prodotto];
  html($('ricettaFalegnameria'), `${scelto.assi} ${icona('asse')} → 1 ${icona(fal.prodotto)}`);
  larghezza($('barraFalegnameria'), fal.inLavorazione ? fal.progresso : 0);
  const bloccata = falegnameriaBloccata(stato);
  testo($('statoFalegnameria'),
    bloccata ? 'Ferma: magazzino pieno!'
      : fal.inLavorazione ? `Costruisco: ${CONFIG.prodotti[fal.inLavorazione].nome.toLowerCase()}`
        : 'Ferma: servono assi');
  $('falegnameria').classList.toggle('ferma', !fal.inLavorazione || bloccata);
  $('falegnameria').classList.toggle('allarme', bloccata);
  for (const b of $('sceltaProdotto').children) {
    const id = b.dataset.prodotto;
    const sbloccato = prodottoSbloccato(stato, id);
    b.classList.toggle('attivo', id === fal.prodotto);
    b.classList.toggle('bloccato', !sbloccato);
    b.disabled = !sbloccato;
  }

  // Magazzino
  const pezzi = pezziInMagazzino(stato);
  const capienza = capienzaMagazzino(stato);
  testo($('capienza'), `${pezzi}/${capienza}`);
  larghezza($('barraMagazzino'), pezzi / capienza);
  $('barraMagazzino').classList.toggle('pieno', pezzi >= capienza);
  html($('scorteMagazzino'), Object.entries(stato.magazzino)
    .filter(([id]) => prodottoSbloccato(stato, id))
    .map(([id, n]) => `<span class="scorta">${icona(id)} ${n}</span>`).join(''));
}

// ---------- Negozio: posti espositivi e clienti che camminano ----------

const elementiClienti = new Map(); // id cliente -> elemento DOM

function disegnaNegozio() {
  const showroom = $('showroom');

  // Posti espositivi (si ricostruiscono solo se cambia il numero)
  while (showroom.children.length < stato.showroom.length) {
    const p = document.createElement('div');
    p.className = 'posto';
    showroom.appendChild(p);
  }
  stato.showroom.forEach((prodotto, i) => {
    const p = showroom.children[i];
    const chiave = prodotto ?? '';
    if (p.dataset.prodotto === chiave) return;
    p.dataset.prodotto = chiave;
    p.classList.toggle('vuoto', !prodotto);
    p.innerHTML = prodotto
      ? `<div class="mobile">${icona(prodotto)}</div>
         <div class="cartellino"><b>${stato.nomiProdotti[prodotto]}</b><span>${formatta(prezzo(prodotto))} ${V}</span></div>`
      : `<div class="mobile">·</div><div class="cartellino"><b>vuoto</b></div>`;
    if (prodotto) animaClasse(p, 'arrivato');
  });

  // Cassa
  const cassa = stato.negozio.cassa;
  larghezza($('barraCassa'), cassa.clienteId !== null ? cassa.progresso : 0);
  testo($('infoNegozio'), `Venduti ${formatta(stato.statistiche.venduti)} · Persi ${formatta(stato.statistiche.clientiPersi)}`);

  disegnaClienti();
}

// Calcola dove deve stare un cliente (in pixel dentro il negozio)
function posizioneCliente(cliente, scena, misure) {
  const { W, H, posti, cassaX, cassaY } = misure;
  switch (cliente.fase) {
    case 'entra':
    case 'guarda': {
      const posto = posti[cliente.posto] ?? posti[0];
      return posto ? { x: posto.x, y: posto.y } : { x: W / 2, y: H / 2 };
    }
    case 'fila': {
      const indice = stato.negozio.fila.indexOf(cliente.id);
      return { x: cassaX - 34 * (indice + 1), y: cassaY };
    }
    case 'cassa':
      return { x: cassaX, y: cassaY };
    case 'esce':
      // I clienti felici escono dopo la cassa, quelli arrabbiati tornano indietro
      return cliente.umore === '😊' ? { x: W + 40, y: cassaY } : { x: -40, y: H - 26 };
    default:
      return { x: 20, y: H - 26 };
  }
}

function misureNegozio(scena) {
  const r = scena.getBoundingClientRect();
  const posti = [...$('showroom').children].map((p) => {
    const q = p.getBoundingClientRect();
    return { x: q.left - r.left + q.width / 2, y: q.bottom - r.top + 16 };
  });
  const banco = $('bancoCassa').getBoundingClientRect();
  return {
    W: r.width,
    H: r.height,
    posti,
    cassaX: banco.left - r.left - 20,
    cassaY: banco.top - r.top + banco.height / 2,
  };
}

function disegnaClienti() {
  const scena = $('negozio');
  const contenitore = $('clienti');
  const misure = misureNegozio(scena);
  const velocita = leggiVelocita();
  const presenti = new Set();

  for (const c of stato.negozio.clienti) {
    presenti.add(c.id);
    let el = elementiClienti.get(c.id);
    if (!el) {
      el = document.createElement('div');
      el.className = 'cliente';
      el.innerHTML = `<span class="faccia">${c.emoji}</span><span class="porta"></span><span class="fumetto"></span>`;
      // Parte dall'ingresso, senza animazione
      el.style.transitionDuration = '0s';
      el.style.transform = `translate(${-20}px, ${misure.H - 26 - 16}px)`;
      contenitore.appendChild(el);
      void el.offsetWidth;
      elementiClienti.set(c.id, el);
    }

    // Destinazione e durata del movimento
    const { x, y } = posizioneCliente(c, scena, misure);
    const trasformazione = `translate(${Math.round(x - 16)}px, ${Math.round(y - 16)}px)`;
    if (el._pos !== trasformazione) {
      el._pos = trasformazione;
      const durata = c.fase === 'entra' ? C.secondiCamminata
        : c.fase === 'esce' ? C.secondiUscita : 0.5;
      el.style.transitionDuration = `${durata / velocita}s`;
      el.style.transform = trasformazione;
    }

    // Mobile in mano e umore
    html(el.children[1], c.prodotto ? icona(c.prodotto) : '');
    let fumetto = '';
    if (c.fase === 'esce') fumetto = c.umore;
    else if (c.fase === 'fila' && c.attesa > C.pazienzaFila * 0.5) fumetto = c.attesa > C.pazienzaFila * 0.8 ? '😤' : '⏳';
    else if (c.fase === 'guarda') fumetto = '🤔';
    else if (c.fase === 'entra' && c.timer < C.secondiCamminata * 0.4 && !stato.showroom.some(Boolean)) fumetto = '❓';
    html(el.children[2], fumetto);
    el.classList.toggle('arrabbiato', c.fase === 'esce' && c.umore !== '😊');
    el.classList.toggle('cammina', c.fase === 'entra' || c.fase === 'esce');
  }

  // Rimuove gli elementi dei clienti che non ci sono più
  for (const [id, el] of elementiClienti) {
    if (!presenti.has(id)) { el.remove(); elementiClienti.delete(id); }
  }
}

// ---------- Upgrade ----------

function disegnaUpgrade() {
  let comprabili = 0;
  for (const b of $('listaUpgrade').children) {
    const id = b.dataset.id;
    const max = alMassimo(stato, id);
    const ok = puoComprare(stato, id);
    if (ok) comprabili++;
    b.classList.toggle('disponibile', ok);
    b.classList.toggle('massimo', max);
    b.disabled = !ok;
    testo(b.querySelector('.upg-livello'), max ? 'MAX' : `Lv ${livello(stato, id)}`);
    testo(b.querySelector('.upg-costo'), max ? '✓' : `${formatta(costo(stato, id))} ${V}`);
  }
  const badge = $('badgeUpgrade');
  badge.hidden = comprabili === 0;
  testo(badge, String(comprabili));

  const st = stato.statistiche;
  testo($('statistiche'),
    `Tempo giocato ${Math.floor(stato.tempo / 60)} min · Guadagno totale ${formatta(st.guadagnoTotale)} ${V} · Tocchi ${formatta(st.tocchi)}`);
}
