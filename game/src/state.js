// state.js — the match engine: distance race to the harbour, hull, shield, wind,
// the face-up rival intent you can counter, and the same-suit combo chain.
import { buildDeck, beatsSuit } from './cards.js';
import { chooseIntent, chooseCrewCard } from './opponent.js';

export const HARBOUR_DISTANCE = 100;
export const START_HULL = 20;
export const HAND_SIZE = 5;
export const WIND_PER_TURN = 3;

export function seededRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function freshCaptain(name) {
  return { name, distance: 0, hull: START_HULL, shield: 0, hand: [], deck: [], discard: [] };
}

export function newMatch(seed = Date.now() % 100000) {
  const rng = seededRng(seed);
  const state = {
    rng,
    turn: 1,
    phase: 'title', // title | play | rival | over
    you: freshCaptain('YOU'),
    rival: freshCaptain('RIVAL CAPTAIN'),
    wind: WIND_PER_TURN,
    intent: null,        // rival's next card, always face-up
    crewCard: null,      // rival crew's second card, also face-up in hand
    intentCountered: false,
    chainSuit: null,     // suit of your last card this turn
    chainCount: 0,       // same-suit chain length; 3 fires the combo broadside
    log: [],
    winner: null,
    winReason: '',
    lastEvent: '',
  };
  state.you.deck = buildDeck(rng);
  state.rival.deck = buildDeck(rng);
  drawCards(state, state.you, HAND_SIZE);
  drawCards(state, state.rival, HAND_SIZE);
  state.intent = chooseIntent(state);
  state.crewCard = chooseCrewCard(state);
  return state;
}

export function drawCards(state, captain, count) {
  for (let i = 0; i < count; i++) {
    if (captain.deck.length === 0) {
      captain.deck = captain.discard.splice(0);
      for (let k = captain.deck.length - 1; k > 0; k--) {
        const j = Math.floor(state.rng() * (k + 1));
        [captain.deck[k], captain.deck[j]] = [captain.deck[j], captain.deck[k]];
      }
    }
    if (captain.deck.length > 0 && captain.hand.length < 7) {
      captain.hand.push(captain.deck.pop());
    }
  }
}

function dealHullDamage(target, amount) {
  const absorbed = Math.min(target.shield, amount);
  target.shield -= absorbed;
  target.hull = Math.max(0, target.hull - (amount - absorbed));
  return amount - absorbed;
}

// Apply one card's printed effect for `actor` against `foe`. Returns a log line.
export function applyCardEffect(state, actor, foe, card, comboBonus = 0) {
  const v = card.value + comboBonus;
  let line = '';
  if (card.suit === 'gale') {
    actor.distance = Math.min(HARBOUR_DISTANCE, actor.distance + v);
    line = `${actor.name} sails +${v} (distance ${actor.distance})`;
    if (card.name === 'Trim Sails') drawCards(state, actor, 1);
  } else if (card.suit === 'cannon') {
    const through = dealHullDamage(foe, v);
    line = `${actor.name} fires ${card.name}: hull -${through}`;
    if (card.name === 'Chain Shot') foe.distance = Math.max(0, foe.distance - 3);
  } else if (card.suit === 'reef') {
    actor.shield += v;
    line = `${actor.name} raises shield +${v} (shield ${actor.shield})`;
    if (card.name === 'Hidden Reef') actor.hull = Math.min(START_HULL, actor.hull + 2);
    if (card.name === 'Stone Harbour') actor.hull = Math.min(START_HULL, actor.hull + 3);
    if (card.name === 'Cross Current') foe.distance = Math.max(0, foe.distance - 5);
  } else if (card.suit === 'lantern') {
    const stolen = Math.min(foe.distance, v);
    foe.distance -= stolen;
    actor.distance = Math.min(HARBOUR_DISTANCE, actor.distance + stolen);
    line = `${actor.name} steals ${stolen} sail with ${card.name}`;
    if (card.name === 'Signal Lamp') drawCards(state, actor, 1);
    if (card.name === 'Spyglass') { drawCards(state, actor, 2); if (actor === state.you) state.wind += 1; }
    if (card.name === 'Harbour Lights') dealHullDamage(foe, 2);
  }
  return line;
}

export function checkWinner(state) {
  if (state.winner) return state.winner;
  if (state.rival.hull <= 0) return finishMatch(state, 'you', 'Rival hull smashed to 0');
  if (state.you.hull <= 0) return finishMatch(state, 'rival', 'Your hull smashed to 0');
  if (state.you.distance >= HARBOUR_DISTANCE) return finishMatch(state, 'you', 'You reached the harbour first');
  if (state.rival.distance >= HARBOUR_DISTANCE) return finishMatch(state, 'rival', 'Rival reached the harbour first');
  return null;
}

function finishMatch(state, winner, reason) {
  state.winner = winner;
  state.winReason = reason;
  state.phase = 'over';
  state.lastEvent = winner === 'you' ? 'VICTORY' : 'DEFEAT';
  return winner;
}

// Play a card from your hand. Countering the face-up intent cancels it and steals
// its wind; chaining three of one suit fires a combo broadside (+4 hull, +4 sail).
export function playYourCard(state, cardId) {
  if (state.phase !== 'play' || state.winner) return { ok: false, why: 'not your turn' };
  const index = state.you.hand.findIndex((c) => c.id === cardId);
  if (index < 0) return { ok: false, why: 'card not in hand' };
  const card = state.you.hand[index];
  if (card.cost > state.wind) return { ok: false, why: 'not enough wind' };

  state.you.hand.splice(index, 1);
  state.you.discard.push(card);
  state.wind -= card.cost;

  const events = [];
  // Countering is a real trade: the card is spent blocking, so its own printed
  // effect does not fire — you buy safety and stolen wind with the card itself.
  const countering = state.intent && !state.intentCountered && beatsSuit(card.suit, state.intent.suit);
  if (countering) {
    state.intentCountered = true;
    state.wind += 1;
    state.you.distance = Math.min(HARBOUR_DISTANCE, state.you.distance + 2);
    events.push(`COUNTER! ${card.name} cancels rival ${state.intent.name} — steal wind +1, sail +2`);
  }

  if (state.chainSuit === card.suit) state.chainCount += 1;
  else { state.chainSuit = card.suit; state.chainCount = 1; }

  if (!countering) events.push(applyCardEffect(state, state.you, state.rival, card));

  if (state.chainCount >= 3) {
    dealHullDamage(state.rival, 4);
    state.you.distance = Math.min(HARBOUR_DISTANCE, state.you.distance + 4);
    events.push('COMBO x3 BROADSIDE! Rival hull -4, you sail +4');
    state.chainCount = 0;
    state.chainSuit = null;
  }

  state.log.push(...events);
  state.lastEvent = events[events.length - 1];
  checkWinner(state);
  return { ok: true, card, events, countered: state.intentCountered, combo: events.some((e) => e.startsWith('COMBO')) };
}

// End your turn: the rival plays its face-up intent (unless countered), draws,
// and telegraphs the next intent. Then your wind refills and you draw back up.
export function endYourTurn(state) {
  if (state.phase !== 'play' || state.winner) return { ok: false };
  const events = [];
  state.phase = 'rival';
  if (state.intent && !state.intentCountered) {
    const idx = state.rival.hand.findIndex((c) => c.id === state.intent.id);
    if (idx >= 0) state.rival.hand.splice(idx, 1);
    state.rival.discard.push(state.intent);
    events.push(applyCardEffect(state, state.rival, state.you, state.intent));
  } else if (state.intent) {
    events.push(`Rival ${state.intent.name} was countered — it never fires`);
    const idx = state.rival.hand.findIndex((c) => c.id === state.intent.id);
    if (idx >= 0) state.rival.hand.splice(idx, 1);
    state.rival.discard.push(state.intent);
  }
  if (state.crewCard && state.crewCard !== state.intent) {
    const cidx = state.rival.hand.findIndex((c) => c.id === state.crewCard.id);
    if (cidx >= 0) {
      state.rival.hand.splice(cidx, 1);
      state.rival.discard.push(state.crewCard);
      events.push('Crew: ' + applyCardEffect(state, state.rival, state.you, state.crewCard));
    }
  }
  checkWinner(state);
  if (!state.winner) {
    drawCards(state, state.rival, HAND_SIZE - state.rival.hand.length);
    state.turn += 1;
    state.wind = WIND_PER_TURN;
    state.chainSuit = null;
    state.chainCount = 0;
    state.intentCountered = false;
    drawCards(state, state.you, HAND_SIZE - state.you.hand.length);
    state.intent = chooseIntent(state);
    state.crewCard = chooseCrewCard(state);
    state.phase = 'play';
    events.push(`Turn ${state.turn}: rival telegraphs ${state.intent.name}`);
  }
  state.log.push(...events);
  state.lastEvent = events[events.length - 1] || '';
  return { ok: true, events };
}

export function playableCards(state) {
  return state.you.hand.filter((c) => c.cost <= state.wind);
}
