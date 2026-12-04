// icone.js — icone disegnate da noi (SVG inline) per ciò che non ha un'emoji adatta,
// più le emoji delle risorse. Tutto fatto in casa, niente asset presi da internet.

const SVG_ASSE = `<svg viewBox="0 0 32 32" class="icona-svg" aria-hidden="true">
  <rect x="3" y="11" width="26" height="10" rx="2" fill="#c98f55" stroke="#7a4f27" stroke-width="1.5"/>
  <path d="M7 14h9M11 18h12" stroke="#9a6534" stroke-width="1.2" stroke-linecap="round"/>
</svg>`;

const SVG_TAVOLINO = `<svg viewBox="0 0 32 32" class="icona-svg" aria-hidden="true">
  <rect x="3" y="10" width="26" height="5" rx="2" fill="#c98f55" stroke="#7a4f27" stroke-width="1.5"/>
  <rect x="6" y="15" width="3.5" height="11" rx="1" fill="#a8723f" stroke="#7a4f27" stroke-width="1.2"/>
  <rect x="22.5" y="15" width="3.5" height="11" rx="1" fill="#a8723f" stroke="#7a4f27" stroke-width="1.2"/>
  <rect x="9.5" y="19" width="13" height="2.5" fill="#a8723f"/>
</svg>`;

export const ICONE = {
  legna: '🪵',
  asse: SVG_ASSE,
  soldi: '🪙',
  sedia: '🪑',
  tavolino: SVG_TAVOLINO,
};

export function icona(nome) { return ICONE[nome] ?? '❓'; }
