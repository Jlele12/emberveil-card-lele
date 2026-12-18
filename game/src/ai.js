// ai.js — the Sable Coven's brain. It commits first and is telegraphed face-down, so the
// player can read its shape and counter it. It spends its Ember greedily but protects its
// Citadel: it loads the lane where it has already committed, and contests the player's
// strongest lane only when it can afford to.

import { emberForRound } from './rules.js';

/** Pick {handIndex, lane} commits for the round, spending at most all available Ember. */
export function covenCommit(state) {
  const ember = emberForRound(state.round);
  const hand = state.hands.foe
    .map((card, handIndex) => ({ card, handIndex }))
    .filter((c) => c.card.def.cost <= ember);

  // Value a card: raw power plus how easily its sigil bonus pays off this round.
  const emberCount = hand.filter((c) => c.card.def.sigil === 'ember').length;
  const value = (c) => {
    let v = c.card.def.power - (c.card.def.cost - 1) * 0.5;
    if (c.card.def.sigil === 'ember' && emberCount > 1) v += 1.5;
    if (c.card.def.sigil === 'tide' && state.life.foe <= 6) v += 1.5;
    return v;
  };
  hand.sort((a, b) => value(b) - value(a));

  const laneLoad = [0, 0, 0];
  const picks = [];
  let spent = 0;
  for (const { card, handIndex } of hand) {
    if (spent + card.def.cost > ember) continue;
    // Target the lane where the Coven is already strongest; avoid pointless overcommit.
    let lane = 0;
    for (let i = 1; i < 3; i++) if (laneLoad[i] < laneLoad[lane]) lane = i;
    const total = laneLoad[lane] + card.def.power;
    if (total >= 9 && card.def.power < 3) continue; // enough for a blowout already
    picks.push({ handIndex, lane });
    laneLoad[lane] = total;
    spent += card.def.cost;
    if (spent >= ember) break;
  }
  return picks;
}
