// cards.js — the four suits, the counter wheel, and the deck Tidebound Duel is dealt from.
// A suit is told apart by colour AND shape, never by text alone: gale is a teal
// triangle-sail, cannon a red disc, reef a green diamond, lantern an amber star.

export const SUITS = {
  gale:    { name: 'GALE',    shape: '▲', colour: '#19c8b9', dark: '#0a5f57', verb: 'SAIL' },
  cannon:  { name: 'CANNON',  shape: '●', colour: '#ff5a4e', dark: '#7c1d16', verb: 'FIRE' },
  reef:    { name: 'REEF',    shape: '◆', colour: '#7ee06a', dark: '#2e6b22', verb: 'GUARD' },
  lantern: { name: 'LANTERN', shape: '★', colour: '#ffb02e', dark: '#8a5200', verb: 'STEAL' },
};

// The counter wheel: playing the suit that beats the rival's face-up intent cancels
// that intent and steals its wind. Reef blocks cannon, cannon shreds gale sails,
// gale snuffs lantern, lantern charts a way through reef.
export const COUNTERS = { cannon: 'reef', gale: 'cannon', lantern: 'gale', reef: 'lantern' };

export function counterSuitFor(intentSuit) {
  return COUNTERS[intentSuit];
}

export function beatsSuit(playedSuit, intentSuit) {
  return COUNTERS[intentSuit] === playedSuit;
}

// Card faces: value is the big readable number, cost is wind pips (1-3 per turn pool).
const FACES = [
  // gale — sail toward the harbour (distance to 100 wins)
  { suit: 'gale', value: 6, cost: 1, name: 'Tailwind', text: 'Sail +6' },
  { suit: 'gale', value: 9, cost: 2, name: 'Full Canvas', text: 'Sail +9' },
  { suit: 'gale', value: 13, cost: 3, name: 'Storm Run', text: 'Sail +13' },
  { suit: 'gale', value: 4, cost: 1, name: 'Trim Sails', text: 'Sail +4, draw 1' },
  // cannon — hull damage (hull to 0 wins)
  { suit: 'cannon', value: 3, cost: 1, name: 'Warning Shot', text: 'Hull -3' },
  { suit: 'cannon', value: 5, cost: 2, name: 'Broadside', text: 'Hull -5' },
  { suit: 'cannon', value: 8, cost: 3, name: 'Keelbreaker', text: 'Hull -8' },
  { suit: 'cannon', value: 4, cost: 2, name: 'Chain Shot', text: 'Hull -4, rival sail -3' },
  // reef — guard, repair, and slow the rival
  { suit: 'reef', value: 4, cost: 1, name: 'Shallow Water', text: 'Shield +4' },
  { suit: 'reef', value: 6, cost: 2, name: 'Hidden Reef', text: 'Shield +6, repair 2' },
  { suit: 'reef', value: 5, cost: 2, name: 'Cross Current', text: 'Rival sail -5, shield +3' },
  { suit: 'reef', value: 9, cost: 3, name: 'Stone Harbour', text: 'Shield +9, repair 3' },
  // lantern — steal wind, draw, peek-and-punish
  { suit: 'lantern', value: 3, cost: 1, name: 'Signal Lamp', text: 'Steal sail 3, draw 1' },
  { suit: 'lantern', value: 5, cost: 2, name: 'False Beacon', text: 'Steal sail 5' },
  { suit: 'lantern', value: 2, cost: 1, name: 'Spyglass', text: 'Draw 2, +1 wind' },
  { suit: 'lantern', value: 7, cost: 3, name: 'Harbour Lights', text: 'Steal sail 7, hull -2' },
];

let nextCardId = 1;

export function makeCard(face) {
  return { id: nextCardId++, ...face };
}

export function buildDeck(rng) {
  const deck = [];
  for (const face of FACES) {
    deck.push(makeCard(face));
    deck.push(makeCard(face));
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function cardEffectLine(card) {
  return `${SUITS[card.suit].shape} ${card.value} · ${card.text}`;
}
