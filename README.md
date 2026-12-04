# MÖBLÅ 🪑

Idle tycoon nel browser: gestisci MÖBLÅ, mobilificio "svedese" del tutto immaginario.
Tagli la legna, la segheria fa le assi, la falegnameria fa i mobili e i clienti li comprano alla cassa.
Pensato per il telefono in verticale, funziona anche da computer.

Solo HTML, CSS e JavaScript (moduli ES): nessuna installazione e nessun passaggio di build.

## Provarlo sul tuo computer

I moduli JavaScript non funzionano aprendo `index.html` con doppio clic (il browser li blocca),
serve un piccolo server locale. Il modo più semplice, dalla cartella del progetto:

```bash
python3 -m http.server 8000
```

poi apri <http://localhost:8000> nel browser.
In alternativa, con Node installato: `npx serve .`

Per provarlo sul telefono nella stessa rete Wi-Fi, apri `http://<indirizzo-IP-del-computer>:8000`.

### Pannello debug

Aggiungi `?debug` all'indirizzo (es. `http://localhost:8000/?debug`): in basso a sinistra compare
un pulsante 🐞 con velocità x10, soldi extra, legna e assi extra, salvataggio immediato e reset.
Dalla console del browser lo stato è leggibile in `window.moblo.stato`.

## Pubblicarlo su GitHub Pages

1. Il repository deve essere **pubblico** (GitHub Pages gratuito non funziona sui repository privati).
2. Su GitHub apri il repository → **Settings** → **Pages**.
3. In "Build and deployment" scegli **Source: Deploy from a branch**, branch **main**, cartella **/ (root)**, e salva.
4. Dopo un minuto il gioco è online all'indirizzo `https://<tuo-utente>.github.io/<nome-repo>/`.

Ogni modifica caricata sul branch `main` aggiorna il sito da sola.

## Dove si trova cosa

```
index.html            pagina unica
css/style.css         stile (palette nostra: crema, terracotta, salvia, legno)
js/
  config.js           ⭐ TUTTI i numeri di bilanciamento: costi, tempi, prezzi, crescite
  main.js             avvio: carica la partita e collega tutto
  state.js            stato di una partita nuova
  save.js             salvataggio in localStorage, versioni e migrazioni, reset
  loop.js             game loop a tick fisso (10 tick/s, indipendente dagli FPS)
  eventi.js           piccolo sistema di eventi tra logica e grafica
  nomi.js             generatore di nomi svedesi inventati
  systems/            la logica del gioco, senza grafica
    bosco.js          legna a tocco e boscaioli
    segheria.js       legna → assi
    falegnameria.js   assi → mobili
    negozio.js        magazzino, showroom, clienti, fila e cassa
    upgrade.js        livelli, costi e acquisti
  ui/                 tutto ciò che si vede
    render.js         disegna lo stato e collega i pulsanti
    effetti.js        numeri volanti e animazioni
    formato.js        numeri grandi (1,2K · 3,4M · 5,6B)
    icone.js          icone SVG fatte in casa
    debug.js          pannello ?debug
```

## Ritoccare il bilanciamento

Apri `js/config.js`: ogni numero è commentato. Il costo di un upgrade è
`costoBase × crescita^livello`; gli upgrade "moltiplica" applicano `valore^livello`
(es. 0,85 = 15% più veloce a ogni livello).

## Salvataggio

La partita si salva da sola ogni 10 secondi e quando chiudi o nascondi la pagina.
Se in futuro cambia la forma dei dati salvati, si alza `versioneSalvataggio` in `config.js`
e si aggiunge una funzione in `MIGRAZIONI` dentro `save.js`, così le partite vecchie non si perdono.
