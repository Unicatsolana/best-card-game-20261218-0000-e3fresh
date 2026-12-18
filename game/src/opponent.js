// opponent.js — the rival captain. Its next card is always telegraphed face-up as
// the intent, so every rival choice can be read and countered before it fires.
import { beatsSuit } from './cards.js';

// Score how much the rival wants each card in hand right now: finish the race when
// close, sink you when your hull is low, guard when its own hull is low, otherwise
// take the biggest readable threat so the player has a real counter decision.
export function intentScore(state, card) {
  const rival = state.rival;
  const you = state.you;
  let score = card.value;
  if (card.suit === 'gale') score += rival.distance > 70 ? 14 : 4;
  if (card.suit === 'cannon') score += you.hull <= 8 ? 16 : 6;
  if (card.suit === 'reef') score += rival.hull <= 8 ? 15 : 1;
  if (card.suit === 'lantern') score += you.distance > rival.distance + 15 ? 12 : 3;
  score -= card.cost;
  // A rival that can see your hand avoids telegraphing into an easy counter,
  // unless the card is strong enough to be worth forcing your answer.
  const youCanCounter = you.hand.some((c) => beatsSuit(c.suit, card.suit) && c.cost <= 3);
  if (youCanCounter) score -= 3;
  return score;
}

export function chooseIntent(state) {
  const hand = state.rival.hand;
  if (hand.length === 0) return null;
  let best = hand[0];
  let bestScore = -Infinity;
  for (const card of hand) {
    const score = intentScore(state, card) + state.rng() * 2;
    if (score > bestScore) { bestScore = score; best = card; }
  }
  return best;
}

export function intentThreatLine(state) {
  if (!state.intent) return 'Rival is regrouping';
  const card = state.intent;
  if (card.suit === 'gale') return `Rival will sail +${card.value} toward the harbour`;
  if (card.suit === 'cannon') return `Rival will fire for ${card.value} hull damage`;
  if (card.suit === 'reef') return `Rival will guard +${card.value} shield`;
  return `Rival will steal ${card.value} of your sail`;
}

// The rival crew's second card: the best remaining card after the intent, also
// face-up in the rival hand (badged CREW), so both rival plays can be read.
export function chooseCrewCard(state) {
  const rest = state.rival.hand.filter((c) => !state.intent || c.id !== state.intent.id);
  if (rest.length === 0) return null;
  let best = rest[0];
  let bestScore = -Infinity;
  for (const card of rest) {
    const score = intentScore(state, card);
    if (score > bestScore) { bestScore = score; best = card; }
  }
  return best;
}
