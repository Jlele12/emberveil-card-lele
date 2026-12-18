// rules.js — the Emberveil rules engine: a match of up to 8 rounds over three lanes.
// Each round both Wardens commit servants to lanes with their Ember; at the end of the
// round every lane resolves and the winner pushes damage toward the loser's Citadel.
// Win by shattering the foe's Citadel (10 life), or by holding more life after round 8.

import { buildDeck } from './cards.js';
import { makeRng, shuffle } from './rng.js';

export const LANES = 3;
export const MAX_ROUNDS = 8;
export const START_LIFE = 10;
export const HAND_SIZE = 5;

export const ROUND_EMBER = [2, 2, 3, 3, 4, 4, 5, 5]; // Ember each round grants

/** Start a fresh match with a seed for reproducible deals. */
export function newMatch(seed = Date.now()) {
  const rng = makeRng(seed);
  const state = {
    seed,
    rng,
    round: 1,
    phase: 'aiCommit', // aiCommit → playerPlay → resolve → roundEnd → over
    life: { you: START_LIFE, foe: START_LIFE },
    decks: { you: shuffle(buildDeck(), rng), foe: shuffle(buildDeck(), rng) },
    hands: { you: [], foe: [] },
    lanes: [0, 1, 2].map(() => ({ you: [], foe: [] })), // committed card instances
    ember: { you: ROUND_EMBER[0], foe: ROUND_EMBER[0] },
    selected: -1, // hand index the player has picked up
    log: [],
    outcome: null, // { winner: 'you'|'foe'|'tie', reason }
    lastResolve: null, // per-lane resolve report for the UI to animate
  };
  drawUp(state, 'you');
  drawUp(state, 'foe');
  return state;
}

/** Draw until a side holds HAND_SIZE cards (or its deck runs dry). */
export function drawUp(state, side) {
  while (state.hands[side].length < HAND_SIZE && state.decks[side].length > 0) {
    state.hands[side].push(state.decks[side].pop());
  }
}

/** Ember granted at the start of round `r` (1-based). */
export function emberForRound(r) {
  return ROUND_EMBER[Math.min(r - 1, ROUND_EMBER.length - 1)];
}

/** The AI commits its servants first: this is telegraphed, face-down, to the player. */
export function aiCommit(state, chooseAiCommit) {
  const picks = chooseAiCommit(state);
  for (const { handIndex, lane } of picks) {
    const card = state.hands.foe[handIndex];
    if (!card) continue;
    state.hands.foe.splice(handIndex, 1);
    state.lanes[lane].foe.push(card);
    state.ember.foe -= card.def.cost;
  }
  state.phase = 'playerPlay';
}

/** Player commits a hand card to a lane; returns false if the move is illegal. */
export function playerPlay(state, handIndex, lane) {
  if (state.phase !== 'playerPlay' || state.selected < 0) return false;
  const card = state.hands.you[handIndex];
  if (!card || card.def.cost > state.ember.you) return false;
  state.hands.you.splice(handIndex, 1);
  state.lanes[lane].you.push(card);
  state.ember.you -= card.def.cost;
  state.selected = -1;
  return true;
}

/** Resolve every lane: returns a per-lane report the renderer animates. */
export function resolveRound(state) {
  const played = {
    you: state.lanes.flatMap((l) => l.you),
    foe: state.lanes.flatMap((l) => l.foe),
  };
  const kindle = (side) => {
    const embers = played[side].filter((c) => c.def.sigil === 'ember').length;
    return embers > 1 ? embers - 1 : 0;
  };
  const bonusYou = kindle('you');
  const bonusFoe = kindle('foe');

  const report = state.lanes.map((lane, i) => {
    const powerOf = (cards, side) =>
      cards.reduce((sum, c) => sum + c.def.power, 0) +
      cards.filter((c) => c.def.sigil === 'ember').length * (side === 'you' ? bonusYou : bonusFoe);
    const youPow = powerOf(lane.you, 'you');
    const foePow = powerOf(lane.foe, 'foe');
    let winner = null;
    let damage = 0;
    let notes = [];
    if (youPow !== foePow) {
      const youWin = youPow > foePow;
      winner = youWin ? 'you' : 'foe';
      const margin = Math.abs(youPow - foePow);
      damage = 2 + (margin >= 4 ? 1 : 0);
      const winningCards = youWin ? lane.you : lane.foe;
      if (winningCards.some((c) => c.def.sigil === 'gale')) { damage += 1; notes.push('surge +1'); }
      const losingCards = youWin ? lane.foe : lane.you;
      if (losingCards.some((c) => c.def.sigil === 'stone')) { damage -= 1; notes.push('shield −1'); }
      damage = Math.max(0, damage);
      if (youWin && lane.you.some((c) => c.def.sigil === 'tide')) {
        state.life.you = Math.min(START_LIFE, state.life.you + 1);
        notes.push('mend +1');
      }
      if (!youWin && lane.foe.some((c) => c.def.sigil === 'tide')) {
        state.life.foe = Math.min(START_LIFE, state.life.foe + 1);
        notes.push('mend +1');
      }
      if (damage > 0) {
        if (youWin) state.life.foe = Math.max(0, state.life.foe - damage);
        else state.life.you = Math.max(0, state.life.you - damage);
      }
    }
    return { lane: i, youPow, foePow, winner, damage, notes, bonusYou, bonusFoe };
  });

  state.lastResolve = report;
  state.round += 1;
  for (const lane of state.lanes) { lane.you = []; lane.foe = []; }
  if (state.life.foe <= 0 || state.life.you <= 0 || state.round > MAX_ROUNDS) {
    state.phase = 'over';
    finishMatch(state);
  } else {
    state.ember.you = emberForRound(state.round);
    state.ember.foe = emberForRound(state.round);
    drawUp(state, 'you');
    drawUp(state, 'foe');
    state.phase = 'aiCommit';
  }
  return report;
}

/** Settle the match: a shattered Citadel ends it at once; after round 8, more life wins. */
export function finishMatch(state) {
  let winner;
  let reason;
  if (state.life.foe <= 0) { winner = 'you'; reason = 'The Sable Coven’s Citadel is shattered.'; }
  else if (state.life.you <= 0) { winner = 'foe'; reason = 'Your Citadel has fallen.'; }
  else if (state.life.you > state.life.foe) { winner = 'you'; reason = 'After eight rounds, your Citadel stands stronger.'; }
  else if (state.life.foe > state.life.you) { winner = 'foe'; reason = 'After eight rounds, the Coven’s Citadel stands stronger.'; }
  else { winner = 'tie'; reason = 'Both Citadels stand unbroken — the Veil takes them both.'; }
  state.outcome = { winner, reason };
}
