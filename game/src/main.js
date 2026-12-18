// main.js — boot Tidebound Duel, wire input to the engine, and stage the four
// screenshot scenes (?shot=cover|counter|combo|result) from real match states.
import { newMatch, playYourCard, endYourTurn } from './state.js';
import { renderTable } from './render.js';
import { bindInput } from './input.js';
import { SUITS } from './cards.js';
import {
  playCardSound, playCounterSound, playComboSound, playWinSound, playLoseSound,
  burstSparks, shakeTable,
} from './fx.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
let state = newMatch(seed);
const ui = { selectedCardId: null, flash: '', banner: '' };

function draw() {
  renderTable(state, ui);
}

function announce(events, card) {
  ui.flash = events.join('   ·   ');
  if (events.some((e) => e.startsWith('COMBO'))) {
    ui.banner = 'COMBO x3 BROADSIDE!';
    playComboSound();
    shakeTable();
    burstSparks(document.querySelector('.centre'), SUITS[card.suit].shape, SUITS[card.suit].colour, 34);
    setTimeout(() => { ui.banner = ''; draw(); }, 1600);
  } else if (events.some((e) => e.startsWith('COUNTER'))) {
    playCounterSound();
    burstSparks(document.querySelector('.intent-box'), '◆', '#7ee06a', 22);
  } else if (card) {
    playCardSound(card.suit);
    if (card.suit === 'cannon') shakeTable();
  }
  if (state.winner === 'you') { playWinSound(); burstSparks(document.querySelector('.banner'), '★', '#ffb02e', 40); }
  if (state.winner === 'rival') playLoseSound();
}

function playCard(cardId) {
  const before = state.intentCountered;
  const result = playYourCard(state, cardId);
  if (!result.ok) {
    ui.flash = result.why === 'not enough wind' ? 'Not enough wind — end the turn or pick a cheaper card.' : result.why;
    draw();
    return;
  }
  ui.selectedCardId = null;
  draw();
  announce(result.events, result.card);
  if (!before && state.intentCountered) ui.flash = result.events.join('   ·   ');
  draw();
}

function endTurn() {
  const result = endYourTurn(state);
  if (!result.ok) return;
  ui.flash = result.events.join('   ·   ');
  draw();
  if (state.winner === 'rival') playLoseSound();
}

function startDuel() {
  if (state.phase === 'title') state.phase = 'play';
  ui.flash = 'Rival intent is face-up. Counter it, or start a suit chain.';
  draw();
}

function restart() {
  state = newMatch(Math.floor(Math.random() * 100000));
  state.phase = 'play';
  ui.flash = '';
  ui.banner = '';
  ui.selectedCardId = null;
  draw();
}

// --- Screenshot scenes: curated real match states, rendered by the same code ---
let shotId = 9000;
function shotCard(suit, value, cost, name, text) {
  return { id: shotId++, suit, value, cost, name, text };
}

function stageCoverMatch() {
  state.phase = 'play';
  state.turn = 7;
  state.you.distance = 62; state.you.hull = 14; state.you.shield = 4;
  state.rival.distance = 54; state.rival.hull = 11; state.rival.shield = 0;
  state.wind = 3;
  state.chainSuit = 'gale'; state.chainCount = 1;
  state.rival.hand = [
    shotCard('cannon', 5, 2, 'Broadside', 'Hull -5'),
    shotCard('gale', 9, 2, 'Full Canvas', 'Sail +9'),
    shotCard('lantern', 5, 2, 'False Beacon', 'Steal sail 5'),
    shotCard('reef', 6, 2, 'Hidden Reef', 'Shield +6, repair 2'),
    shotCard('cannon', 8, 3, 'Keelbreaker', 'Hull -8'),
  ];
  state.intent = state.rival.hand[0];
  state.crewCard = state.rival.hand[1];
  state.you.hand = [
    shotCard('reef', 6, 2, 'Hidden Reef', 'Shield +6, repair 2'),
    shotCard('gale', 13, 3, 'Storm Run', 'Sail +13'),
    shotCard('cannon', 5, 2, 'Broadside', 'Hull -5'),
    shotCard('lantern', 3, 1, 'Signal Lamp', 'Steal sail 3, draw 1'),
    shotCard('gale', 6, 1, 'Tailwind', 'Sail +6'),
  ];
  ui.selectedCardId = state.you.hand[0].id;
  state.you.discard = new Array(11); state.rival.discard = new Array(12);
  state.log = ['YOU sail +9 (distance 62)', 'Rival telegraphs Broadside — counter with ◆ REEF'];
}

function stageCounterChoice() {
  stageCoverMatch();
  state.turn = 8;
  state.you.distance = 68; state.rival.distance = 61;
  state.you.hull = 12; state.rival.hull = 9;
  state.intent = state.rival.hand[4]; // Keelbreaker, hull -8
  ui.selectedCardId = state.you.hand[0].id; // Hidden Reef counters cannon
  ui.banner = '◆ REEF COUNTERS ●';
  ui.flash = 'Choosing counter: Hidden Reef ◆ cancels Keelbreaker ● Hull -8, steals wind +1, sail +2';
  state.log = ['⚠ Keelbreaker telegraphed: hull -8 unless countered'];
}

function stageCombo() {
  stageCoverMatch();
  state.turn = 9;
  state.you.distance = 79; state.rival.distance = 63;
  state.you.hull = 12; state.rival.hull = 5; state.rival.shield = 0;
  state.wind = 0;
  state.chainSuit = 'cannon'; state.chainCount = 3;
  state.intentCountered = true;
  state.you.hand = [
    shotCard('gale', 13, 3, 'Storm Run', 'Sail +13'),
    shotCard('lantern', 7, 3, 'Harbour Lights', 'Steal sail 7, hull -2'),
    shotCard('reef', 9, 3, 'Stone Harbour', 'Shield +9, repair 3'),
  ];
  ui.banner = 'COMBO x3 BROADSIDE!';
  ui.flash = 'COMBO x3: three ● CANNON chained — rival hull -4, you sail +4';
  state.log = ['YOU fire Broadside: hull -5', 'COMBO x3 BROADSIDE! Rival hull -4, you sail +4'];
}

function stageResult() {
  stageCoverMatch();
  state.turn = 11;
  state.you.distance = 100; state.you.hull = 9;
  state.rival.distance = 71; state.rival.hull = 0;
  state.winner = 'you';
  state.winReason = 'You reached the harbour first — rival hull smashed to 0';
  state.phase = 'over';
  state.log = ['COMBO x3 BROADSIDE! Rival hull -4', '🏆 VICTORY — harbour taken on turn 11'];
}

const shot = params.get('shot');
if (shot === 'cover') stageCoverMatch();
else if (shot === 'counter') stageCounterChoice();
else if (shot === 'combo') stageCombo();
else if (shot === 'result') stageResult();

bindInput({
  onPlayCard: playCard,
  onPlayIndex: (i) => { const c = state.you.hand[i]; if (c) playCard(c.id); },
  onEndTurn: endTurn,
  onStart: startDuel,
  onRestart: restart,
  onPrimary: () => {
    if (state.phase === 'title') startDuel();
    else if (state.phase === 'over') restart();
    else endTurn();
  },
  onHoverCard: (id) => { ui.selectedCardId = id; },
});

draw();
if (shot === 'combo') {
  burstSparks(document.querySelector('.centre'), '●', '#ff5a4e', 30);
}
