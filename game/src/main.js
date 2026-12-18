// main.js — Emberveil's state machine and input: title → rounds (Coven telegraph → player
// commit → resolve) → win/loss screen → rematch. Clicks and the keyboard both drive it.

import { newMatch, aiCommit, playerPlay, resolveRound } from './rules.js';
import { covenCommit } from './ai.js';
import { Board } from './board.js';
import { titleScreen, endScreen, hideOverlay, flashBanner } from './screens.js';
import { pulseTelegraph, revealCoven, shakeBoard, popChips, clearGutters, wait } from './animate.js';
import { sfx, toggleSound } from './audio.js';
import { makeShotState } from './shots.js';

const board = new Board(pickCard, pickLane);
let state = null;
let busy = false;

function rerender() {
  board.render(state);
}

function pickCard(i) {
  if (!state || busy || state.phase !== 'playerPlay') return;
  const card = state.hands.you[i];
  if (!card || card.def.cost > state.ember.you) return;
  state.selected = state.selected === i ? -1 : i;
  sfx.pick();
  rerender();
}

function pickLane(lane) {
  if (!state || busy || state.phase !== 'playerPlay' || state.selected < 0) return;
  const ok = playerPlay(state, state.selected, lane);
  if (!ok) return;
  sfx.commit();
  rerender();
}

async function runResolve() {
  busy = true;
  state.phase = 'resolve';
  rerender();
  document.getElementById('phase-note').textContent = 'The Veil falls — lanes clash!';
  sfx.clash();
  await revealCoven(state, rerender);
  const before = { you: state.life.you, foe: state.life.foe };
  const report = resolveRound(state);
  rerender();
  board.renderResolve(report);
  await popChips();
  const dmgYou = before.you - state.life.you;
  const dmgFoe = before.foe - state.life.foe;
  if (dmgYou > 0) { sfx.damage(); shakeBoard('you'); flashBanner(`Your Citadel −${dmgYou}`, 'banner-bad'); }
  if (dmgFoe > 0) { sfx.damage(); shakeBoard('foe'); flashBanner(`Coven Citadel −${dmgFoe}`, 'banner-good'); }
  if (before.foe - state.life.foe < 0 || before.you - state.life.you < 0) sfx.mend();
  rerender();
  await wait(650);
  clearGutters();
  if (state.phase === 'over') return showEnd();
  busy = false;
  startRound();
}

async function startRound() {
  rerender();
  flashBanner(`Round ${Math.min(state.round, 8)}`, '');
  await wait(700);
  aiCommit(state, covenCommit);
  await pulseTelegraph();
  busy = false;
  rerender();
}

function showEnd() {
  const { winner, reason } = state.outcome;
  const scoreLine = `Citadels — You ${state.life.you} · Coven ${state.life.foe}`;
  winner === 'you' ? sfx.win() : winner === 'foe' ? sfx.loss() : sfx.mend();
  endScreen(winner, reason, scoreLine, () => beginMatch(Date.now() >>> 0));
}

function beginMatch(seed) {
  state = newMatch(seed);
  hideOverlay();
  clearGutters();
  document.getElementById('board-root').classList.remove('hidden');
  startRound();
}

// Keyboard: 1–5 pick, Q/W/E lanes, Enter commit (auto-resolve), Esc cancel.
document.addEventListener('keydown', (e) => {
  if (!state || busy) {
    if (state && state.phase === 'over' && e.key === 'Enter') showEnd();
    return;
  }
  if (e.key >= '1' && e.key <= '5') pickCard(Number(e.key) - 1);
  else if (e.key === 'q' || e.key === 'Q') pickLane(0);
  else if (e.key === 'w' || e.key === 'W') pickLane(1);
  else if (e.key === 'e' || e.key === 'E') pickLane(2);
  else if (e.key === 'Enter' && state.phase === 'playerPlay') {
    if (state.lanes.some((l) => l.you.length || l.foe.length)) runResolve();
  }
  else if (e.key === 'Escape') { state.selected = -1; rerender(); }
});

document.getElementById('sound-btn').addEventListener('click', (e) => {
  e.stopPropagation();
  e.currentTarget.classList.toggle('muted', !toggleSound());
});

// ?shot=<name> sets a deterministic scene for the maker's screenshots.
const shot = new URLSearchParams(location.search).get('shot');
if (shot && shot !== 'title') {
  const s = makeShotState(shot);
  if (shot === 'resolve') {
    state = s;
    document.getElementById('board-root').classList.remove('hidden');
    rerender();
    board.renderResolve(state.lastResolve);
  } else {
    state = s;
    document.getElementById('board-root').classList.remove('hidden');
    rerender();
    if (state.phase === 'over') {
      const { winner, reason } = state.outcome;
      endScreen(winner, reason, `Citadels — You ${state.life.you} · Coven ${state.life.foe}`, () => {});
    }
  }
} else {
  titleScreen(() => beginMatch(Date.now() >>> 0));
}
