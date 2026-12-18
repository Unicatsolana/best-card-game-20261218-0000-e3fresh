// input.js — mouse and keyboard: click a card or press 1-5, Space ends the turn,
// Enter starts, R restarts. Hovering a counter card previews the cancel.
import { unlockSound } from './fx.js';

export function bindInput(handlers) {
  document.addEventListener('pointerdown', () => unlockSound(), { once: true });

  document.addEventListener('click', (event) => {
    const card = event.target.closest('.your-hand .card');
    if (card && !card.classList.contains('card-disabled')) {
      handlers.onPlayCard(Number(card.dataset.cardId));
      return;
    }
    if (event.target.id === 'end-turn') handlers.onEndTurn();
    if (event.target.id === 'start-duel') handlers.onStart();
    if (event.target.id === 'rematch') handlers.onRestart();
  });

  document.addEventListener('mouseover', (event) => {
    const card = event.target.closest('.your-hand .card');
    handlers.onHoverCard(card ? Number(card.dataset.cardId) : null);
  });

  document.addEventListener('keydown', (event) => {
    unlockSound();
    if (event.key >= '1' && event.key <= '5') handlers.onPlayIndex(Number(event.key) - 1);
    else if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      handlers.onPrimary();
    } else if (event.key === 'r' || event.key === 'R') handlers.onRestart();
  });
}
