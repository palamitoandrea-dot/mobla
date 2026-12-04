// effetti.js — animazioni leggere: numeri che saltano fuori, scosse, rimbalzi.

const strato = () => document.getElementById('effetti');

// Mostra un testo (es. "+1 🪵") che sale e svanisce nel punto (x, y) dello schermo
export function numeroVolante(testo, x, y, classe = '') {
  const el = document.createElement('div');
  el.className = 'volante ' + classe;
  el.innerHTML = testo;
  // Un po' di casualità così i numeri non si sovrappongono tutti
  el.style.left = `${x + (Math.random() * 30 - 15)}px`;
  el.style.top = `${y - 10}px`;
  strato().appendChild(el);
  el.addEventListener('animationend', () => el.remove());
}

// Centro di un elemento sullo schermo
export function centroDi(el) {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

// Riavvia un'animazione CSS su un elemento (es. il rimbalzo dei soldi)
export function animaClasse(el, classe) {
  el.classList.remove(classe);
  void el.offsetWidth; // forza il browser a "dimenticare" l'animazione precedente
  el.classList.add(classe);
}
