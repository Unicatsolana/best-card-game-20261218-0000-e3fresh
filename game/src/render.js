// render.js — the table: title banner, both hands face-up, the harbour race track,
// hull bars, the rival's telegraphed intent, and the win / loss verdict panels.
import { SUITS, counterSuitFor, beatsSuit } from './cards.js';
import { HARBOUR_DISTANCE, START_HULL } from './state.js';
import { intentThreatLine } from './opponent.js';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function cardElement(card, options = {}) {
  const suit = SUITS[card.suit];
  const node = el('button', `card suit-${card.suit}${options.small ? ' card-small' : ''}`);
  node.type = 'button';
  node.dataset.cardId = String(card.id);
  node.style.setProperty('--suit', suit.colour);
  node.style.setProperty('--suit-dark', suit.dark);
  if (options.disabled) node.classList.add('card-disabled');
  if (options.counter) node.classList.add('card-counter');
  if (options.intent) node.classList.add('card-intent');
  if (options.selected) node.classList.add('card-selected');

  const top = el('div', 'card-top');
  top.append(el('span', 'card-value', String(card.value)));
  top.append(el('span', 'card-shape', suit.shape));
  const pips = el('span', 'card-cost', '●'.repeat(card.cost));
  pips.title = `cost ${card.cost} wind`;
  top.append(pips);
  node.append(top);

  node.append(el('div', 'card-art', suit.shape));
  node.append(el('div', 'card-name', card.name));
  node.append(el('div', 'card-suitline', `${suit.name} · ${suit.verb}`));
  node.append(el('div', 'card-text', card.text));
  if (options.keyHint) node.append(el('div', 'card-key', options.keyHint));
  if (options.counter) node.append(el('div', 'card-badge', 'COUNTERS INTENT'));
  if (options.intent) node.append(el('div', 'card-badge badge-intent', 'RIVAL INTENT'));
  if (options.crew) node.append(el('div', 'card-badge badge-crew', 'CREW PLAYS TOO'));
  return node;
}

function hullBar(captain, label) {
  const wrap = el('div', 'hull-wrap');
  const head = el('div', 'hull-head');
  head.append(el('span', 'hull-label', label));
  head.append(el('span', 'hull-num', `HULL ${captain.hull}/${START_HULL}`));
  if (captain.shield > 0) head.append(el('span', 'shield-num', `◆ SHIELD ${captain.shield}`));
  const bar = el('div', 'hull-bar');
  const fill = el('div', 'hull-fill');
  fill.style.width = `${(captain.hull / START_HULL) * 100}%`;
  if (captain.hull <= 6) fill.classList.add('hull-low');
  bar.append(fill);
  if (captain.shield > 0) {
    const sh = el('div', 'shield-fill');
    sh.style.width = `${Math.min(30, captain.shield * 3)}%`;
    bar.append(sh);
  }
  wrap.append(head, bar);
  return wrap;
}

function raceTrack(state) {
  const wrap = el('div', 'race');
  const head = el('div', 'race-head');
  head.append(el('span', '', '⚓ HARBOUR RACE — first to 100 wins'));
  head.append(el('span', 'race-turn', `TURN ${state.turn}`));
  wrap.append(head);
  for (const [captain, cls, ship] of [[state.rival, 'lane-rival', '⛵'], [state.you, 'lane-you', '⛵']]) {
    const lane = el('div', `lane ${cls}`);
    lane.append(el('span', 'lane-name', captain === state.you ? 'YOU' : 'RIVAL'));
    const track = el('div', 'track');
    const fill = el('div', 'track-fill');
    fill.style.width = `${(captain.distance / HARBOUR_DISTANCE) * 100}%`;
    track.append(fill);
    const boat = el('span', 'boat', ship);
    boat.style.left = `calc(${(captain.distance / HARBOUR_DISTANCE) * 100}% - 14px)`;
    track.append(boat);
    track.append(el('span', 'harbour-flag', '🏁'));
    lane.append(track);
    lane.append(el('span', 'lane-dist', `${captain.distance}/100`));
    wrap.append(lane);
  }
  return wrap;
}

function intentPanel(state) {
  const panel = el('div', 'intent-panel');
  if (!state.intent) {
    panel.append(el('div', 'intent-title', 'RIVAL INTENT — regrouping'));
    return panel;
  }
  const counter = SUITS[counterSuitFor(state.intent.suit)];
  const title = el('div', 'intent-title',
    state.intentCountered ? '✔ INTENT COUNTERED — it will not fire' : '⚠ RIVAL INTENT — next card, face-up');
  panel.append(title);
  panel.append(el('div', 'intent-threat', intentThreatLine(state)));
  const hint = el('div', 'intent-hint');
  hint.innerHTML = state.intentCountered
    ? 'Wind stolen. Keep chaining your suit for a combo.'
    : `Play <b style="color:${counter.colour}">${counter.shape} ${counter.name}</b> → <b>CANCEL</b> it + steal wind`;
  panel.append(hint);
  if (state.crewCard) {
    panel.append(el('div', 'intent-crew',
      `Crew also plays ${SUITS[state.crewCard.suit].shape} ${state.crewCard.name} — counter only stops the intent`));
  }
  return panel;
}

export function renderTable(state, ui) {
  const root = document.getElementById('table');
  root.innerHTML = '';

  // Header: title + the one-line goal, always on the match screen (cover shot).
  const header = el('header', 'banner');
  const titleBox = el('div', 'title-box');
  titleBox.append(el('h1', 'game-title', 'TIDEBOUND DUEL'));
  titleBox.append(el('div', 'game-sub', 'Counter the face-up intent · chain 3 of a suit for a combo broadside'));
  header.append(titleBox);
  const goal = el('div', 'goal-box');
  goal.append(el('div', 'goal-win', '🏆 WIN: reach harbour 100 or smash rival hull to 0'));
  goal.append(el('div', 'goal-lose', '💀 LOSE: rival reaches 100 or your hull hits 0'));
  header.append(goal);
  root.append(header);

  // Rival row: hull + face-up hand (the intent card is ringed in place).
  const rivalRow = el('section', 'captain-row rival-row');
  const rivalSide = el('div', 'captain-side');
  rivalSide.append(hullBar(state.rival, 'RIVAL CAPTAIN'));
  rivalSide.append(el('div', 'deck-count', `deck ${state.rival.deck.length} · discard ${state.rival.discard.length}`));
  rivalRow.append(rivalSide);
  const rivalHand = el('div', 'hand rival-hand');
  for (const card of state.rival.hand) {
    rivalHand.append(cardElement(card, {
      small: true,
      intent: state.intent && card.id === state.intent.id,
      crew: state.crewCard && card.id === state.crewCard.id,
      disabled: true,
    }));
  }
  rivalRow.append(rivalHand);
  root.append(rivalRow);

  // Centre: race track + intent card large + chain/wind meters.
  const centre = el('section', 'centre');
  centre.append(raceTrack(state));
  const intentBox = el('div', 'intent-box');
  if (state.intent) intentBox.append(cardElement(state.intent, { intent: true, disabled: true }));
  intentBox.append(intentPanel(state));
  centre.append(intentBox);
  const meters = el('div', 'meters');
  const wind = el('div', 'meter wind-meter');
  wind.append(el('div', 'meter-label', 'YOUR WIND'));
  wind.append(el('div', 'meter-value', '●'.repeat(Math.max(0, state.wind)) + '○'.repeat(Math.max(0, 3 - state.wind))));
  wind.append(el('div', 'meter-note', `${state.wind} to spend this turn`));
  meters.append(wind);
  const chain = el('div', 'meter chain-meter');
  chain.append(el('div', 'meter-label', 'COMBO CHAIN'));
  const chainSuit = state.chainSuit ? SUITS[state.chainSuit] : null;
  chain.append(el('div', 'meter-value chain-value',
    chainSuit ? `${chainSuit.shape} x${state.chainCount}` : '— x0'));
  chain.append(el('div', 'meter-note', '3 of one suit = broadside'));
  if (state.chainCount >= 2) chain.classList.add('meter-hot');
  meters.append(chain);
  centre.append(meters);
  root.append(centre);

  // Your row: hull + playable hand, counter cards badged, keys 1-5.
  const youRow = el('section', 'captain-row you-row');
  const youSide = el('div', 'captain-side');
  youSide.append(hullBar(state.you, 'YOU'));
  youSide.append(el('div', 'deck-count', `deck ${state.you.deck.length} · discard ${state.you.discard.length}`));
  const endBtn = el('button', 'end-turn', 'END TURN ▸');
  endBtn.type = 'button';
  endBtn.id = 'end-turn';
  youSide.append(endBtn);
  youSide.append(el('div', 'keys-note', 'click a card or press 1–5 · Space ends turn'));
  youRow.append(youSide);
  const yourHand = el('div', 'hand your-hand');
  state.you.hand.forEach((card, i) => {
    const isCounter = state.intent && !state.intentCountered && beatsSuit(card.suit, state.intent.suit);
    yourHand.append(cardElement(card, {
      disabled: card.cost > state.wind || state.phase !== 'play',
      counter: isCounter,
      selected: ui.selectedCardId === card.id,
      keyHint: String(i + 1),
    }));
  });
  youRow.append(yourHand);
  root.append(youRow);

  // Log strip: last events, readable at thumbnail size.
  const log = el('footer', 'log-strip');
  const recent = state.log.slice(-2);
  log.textContent = recent.length ? recent.join('   ·   ') : 'Your move: counter the intent, or start a suit chain.';
  if (ui.flash) log.textContent = ui.flash;
  root.append(log);

  if (ui.banner) root.append(el('div', 'combo-banner', ui.banner));
  if (state.phase === 'title') root.append(titleOverlay(state));
  if (state.phase === 'over') root.append(verdictOverlay(state));
}

function titleOverlay(state) {
  const overlay = el('div', 'overlay title-overlay');
  const panel = el('div', 'overlay-panel');
  panel.append(el('div', 'overlay-kicker', 'A CARD DUEL ON THE OPEN SEA'));
  panel.append(el('h2', 'overlay-title', 'TIDEBOUND DUEL'));
  panel.append(el('p', 'overlay-text',
    'Race your rival to the harbour at 100, or smash their hull to 0. ' +
    'Their next card is always face-up: counter its suit to cancel it and steal its wind, ' +
    'or chain three of your own suit to fire a combo broadside.'));
  const wheel = el('div', 'suit-wheel');
  for (const suit of Object.values(SUITS)) {
    const chip = el('div', 'suit-chip');
    chip.style.setProperty('--suit', suit.colour);
    chip.textContent = `${suit.shape} ${suit.name} ${suit.verb}`;
    wheel.append(chip);
  }
  panel.append(wheel);
  panel.append(el('div', 'wheel-line', '◆ REEF blocks ● CANNON · ● CANNON shreds ▲ GALE · ▲ GALE snuffs ★ LANTERN · ★ LANTERN charts ◆ REEF'));
  const start = el('button', 'big-button', '⚓ SET SAIL — START DUEL');
  start.type = 'button';
  start.id = 'start-duel';
  panel.append(start);
  panel.append(el('div', 'overlay-note', 'Mouse or keys 1–5 to play a card · Space to end turn · R to restart'));
  overlay.append(panel);
  return overlay;
}

// Verdict: the win panel and the loss panel side by side, so one screen shows
// both endings — your result lit, the road not taken dimmed beneath it.
function verdictOverlay(state) {
  const won = state.winner === 'you';
  const overlay = el('div', 'overlay verdict-overlay');
  const panel = el('div', 'overlay-panel verdict-panel');
  panel.append(el('h2', `verdict-title ${won ? 'verdict-win' : 'verdict-lose'}`,
    won ? '🏆 VICTORY — HARBOUR TAKEN' : '💀 DEFEAT — HARBOUR LOST'));
  panel.append(el('p', 'overlay-text', `${state.winReason} · Turn ${state.turn}`));
  const split = el('div', 'verdict-split');
  const winSide = el('div', `verdict-side side-win${won ? ' side-lit' : ' side-dim'}`);
  winSide.append(el('div', 'side-head', '🏆 WIN SCREEN'));
  winSide.append(el('div', 'side-line', `YOU — distance ${state.you.distance}/100 · hull ${state.you.hull}/${START_HULL}`));
  winSide.append(el('div', 'side-line', won ? 'Your flag flies over the harbour.' : 'Win by reaching 100 or hull 0.'));
  const loseSide = el('div', `verdict-side side-lose${won ? ' side-dim' : ' side-lit'}`);
  loseSide.append(el('div', 'side-head', '💀 LOSS SCREEN'));
  loseSide.append(el('div', 'side-line', `RIVAL — distance ${state.rival.distance}/100 · hull ${state.rival.hull}/${START_HULL}`));
  loseSide.append(el('div', 'side-line', won ? 'Rival hull smashed / left behind.' : 'The rival took the harbour.'));
  split.append(winSide, loseSide);
  panel.append(split);
  const again = el('button', 'big-button', '↻ SAIL AGAIN — REMATCH');
  again.type = 'button';
  again.id = 'rematch';
  panel.append(again);
  overlay.append(panel);
  return overlay;
}
