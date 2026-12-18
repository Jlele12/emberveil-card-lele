// shots.js — deterministic states for the maker's screenshots. Each ?shot= query sets the
// match into a named scene so serve.ts + a browser can capture real renders of the game.

import { newMatch, playerPlay, aiCommit } from './rules.js';
import { covenCommit } from './ai.js';
import { buildDeck } from './cards.js';

/** Build a synthetic match pre-staged for screenshot `name`. */
export function makeShotState(name) {
  const state = newMatch(1234);
  const pool = buildDeck();
  const pick = (cardName) => (pool.find((d) => d.def.name === cardName) || pool[0]).def;
  if (name === 'title') return null;
  if (name === 'play') {
    // Mid round 2: Coven has telegraphed two lanes, the player holds a live hand.
    state.round = 2;
    state.ember.you = 3;
    state.ember.foe = 3;
    state.hands.foe = state.decks.foe.splice(0, 4);
    aiCommit(state, () => covenCommit(state));
    state.hands.you = state.decks.you.splice(0, 5);
    // Deal the player a showcase hand regardless of the seed.
    const defs = buildDeck();
    const wanted = ['Ashen Colossus', 'Storm Roc', 'Moonwell Keeper', 'Stonecast Grunt', 'Twin Flame'];
    state.hands.you = wanted.map((n) => defs.find((d) => d.def.name === n) || defs[0]);
    return state;
  }
  if (name === 'resolve') {
    // Round 4 just resolved: report chips in every gutter, life showing the fight.
    state.round = 4;
    state.phase = 'resolve';
    state.life.you = 8;
    state.life.foe = 5;
    state.lanes = [
      { you: [{ id: 's1', def: pick('Storm Roc') }, { id: 's2', def: pick('Twin Flame') }],
        foe: [{ id: 'f1', def: pick('Deepbreaker') }] },
      { you: [{ id: 's3', def: pick('Moonwell Keeper') }], foe: [{ id: 'f2', def: pick('Mountwarden') }, { id: 'f3', def: pick('Stonecast Grunt') }] },
      { you: [{ id: 's4', def: pick('Bulwark Tortoise') }], foe: [{ id: 'f4', def: pick('Galefin Skirmisher') }, { id: 'f5', def: pick('Tidepool Sprite') }] },
    ];
    state.hands.you = ['Ember Adept', 'Riverglass Oracle', 'Windrunner Scout'].map((n) => ({ id: `h-${n}`, def: pick(n) }));
    state.lastResolve = [
      { lane: 0, youPow: 6, foePow: 3, winner: 'you', damage: 2, notes: ['surge +1'] },
      { lane: 1, youPow: 4, foePow: 7, winner: 'foe', damage: 1, notes: ['shield −1'] },
      { lane: 2, youPow: 5, foePow: 5, winner: null, damage: 0, notes: [] },
    ];
    return state;
  }
  if (name === 'win') {
    state.phase = 'over';
    state.outcome = { winner: 'you', reason: 'The Sable Coven’s Citadel is shattered.' };
    state.life.you = 6;
    state.life.foe = 0;
    return state;
  }
  if (name === 'loss') {
    state.phase = 'over';
    state.outcome = { winner: 'foe', reason: 'Your Citadel has fallen.' };
    state.life.you = 0;
    state.life.foe = 4;
    return state;
  }
  return state;
}
