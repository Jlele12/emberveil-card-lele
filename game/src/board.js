// board.js — builds and updates the play table: lanes, citadel life pips, Ember meter,
// the player's hand, and the Coven's face-down telegraph. Pure view: it reads state,
// never mutates it.

import { LANES, MAX_ROUNDS, START_LIFE } from './rules.js';
import { cardEl, faceDownEl, powerBadge } from './cardview.js';

const LANE_NAMES = ['Lane of Ash', 'Lane of Tides', 'Lane of Wind'];

export class Board {
  constructor(onPickCard, onPickLane) {
    this.onPickCard = onPickCard;
    this.onPickLane = onPickLane;
    this.handEls = [];
    this.buildLanes();
  }

  buildLanes() {
    const lanesRoot = document.getElementById('lanes');
    lanesRoot.innerHTML = '';
    for (let i = 0; i < LANES; i++) {
      const lane = document.createElement('section');
      lane.className = 'lane';
      lane.id = `lane-${i}`;
      lane.innerHTML = `
        <div class="lane-zone foe-zone" id="foe-zone-${i}"></div>
        <div class="lane-gutter" id="gutter-${i}"></div>
        <div class="lane-zone you-zone" id="you-zone-${i}"></div>
        <div class="lane-title"><span class="lane-mark lane-mark-${i}"></span>${LANE_NAMES[i]}</div>`;
      lane.addEventListener('click', () => this.onPickLane(i));
      lanesRoot.appendChild(lane);
    }
  }

  /** Re-render everything from state. */
  render(state) {
    this.renderLife(state);
    this.renderRound(state);
    this.renderEmber(state);
    this.renderLanes(state);
    this.renderHand(state);
  }

  renderLife(state) {
    for (const side of ['you', 'foe']) {
      const life = state.life[side];
      document.getElementById(`${side}-life-num`).textContent = life;
      const pips = document.getElementById(`${side}-life-pips`);
      pips.innerHTML = '';
      for (let i = 0; i < START_LIFE; i++) {
        const pip = document.createElement('span');
        pip.className = `pip ${i < life ? 'pip-full' : 'pip-empty'}`;
        pips.appendChild(pip);
      }
    }
  }

  renderRound(state) {
    document.getElementById('round-num').textContent =
      state.round > MAX_ROUNDS ? 'Final Round' : `Round ${state.round} of ${MAX_ROUNDS}`;
    const note = document.getElementById('phase-note');
    if (state.phase === 'aiCommit') note.textContent = 'The Coven schemes…';
    else if (state.phase === 'playerPlay') note.textContent = 'Commit your servants';
    else if (state.phase === 'resolve') note.textContent = 'The Veil falls — lanes clash!';
    else if (state.phase === 'over') note.textContent = 'The duel is decided.';
  }

  renderEmber(state) {
    document.getElementById('ember-pips').innerHTML = '';
    for (let i = 0; i < state.ember.you; i++) {
      const pip = document.createElement('span');
      pip.className = 'ember-pip';
      document.getElementById('ember-pips').appendChild(pip);
    }
  }

  renderLanes(state) {
    for (let i = 0; i < LANES; i++) {
      const lane = state.lanes[i];
      const foeZone = document.getElementById(`foe-zone-${i}`);
      const youZone = document.getElementById(`you-zone-${i}`);
      foeZone.innerHTML = '';
      youZone.innerHTML = '';
      // During aiCommit the Coven's servants sit face-down (telegraph); after that
      // they are shown as real cards only at reveal, which animate.js handles.
      const hidden = state.phase === 'aiCommit' || state.phase === 'playerPlay';
      for (let k = 0; k < lane.foe.length; k++) {
        if (hidden) foeZone.appendChild(faceDownEl(lane.foe.length));
        else foeZone.appendChild(cardEl(lane.foe[k], 'card-in-lane'));
      }
      const powerOf = (cards) => cards.reduce((s, c) => s + c.def.power, 0);
      if (lane.foe.length && hidden) {
        foeZone.appendChild(powerBadge('foe', '?'));
      }
      const youVisible = state.phase !== 'aiCommit';
      for (const card of lane.you) youZone.appendChild(cardEl(card, 'card-in-lane'));
      if (youVisible && lane.you.length) youZone.appendChild(powerBadge('you', powerOf(lane.you)));
      // Highlight lanes the player can commit into right now.
      document.getElementById(`lane-${i}`).classList.toggle(
        'lane-open', state.phase === 'playerPlay' && state.selected >= 0,
      );
    }
  }

  renderHand(state) {
    const hand = document.getElementById('hand');
    hand.innerHTML = '';
    this.handEls = [];
    state.hands.you.forEach((card, i) => {
      const el = cardEl(card, 'card-in-hand');
      if (card.def.cost > state.ember.you) el.classList.add('card-unaffordable');
      if (state.selected === i) el.classList.add('card-selected');
      el.style.setProperty('--deal-delay', `${i * 60}ms`);
      el.addEventListener('click', (e) => { e.stopPropagation(); this.onPickCard(i); });
      hand.appendChild(el);
      this.handEls.push(el);
    });
    hand.classList.toggle('hand-deal', state.phase === 'aiCommit');
  }

  /** Show the resolve report in the gutters: powers, winner, damage. */
  renderResolve(report) {
    report.forEach((r) => {
      const gutter = document.getElementById(`gutter-${r.lane}`);
      gutter.innerHTML = `<div class="resolve-chip ${r.winner === 'you' ? 'chip-you' : r.winner === 'foe' ? 'chip-foe' : 'chip-tie'}">
        <b>${r.youPow}</b> vs <b>${r.foePow}</b>
        ${r.winner ? `<span>${r.winner === 'you' ? '▲ you' : '▼ coven'} −${r.damage}</span>` : '<span>stalemate</span>'}
        ${r.notes.map((n) => `<em>${n}</em>`).join('')}
      </div>`;
    });
  }
}
