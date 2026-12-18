// animate.js — choreography for the round: deal slide, telegraph pulse, reveal flip,
// board shake on damage. Each step returns a Promise so main.js can sequence the round.

import { LANES } from './rules.js';

/** Wait `ms`. */
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Pulse the face-down Coven cards so the player reads the telegraph. */
export function pulseTelegraph() {
  document.querySelectorAll('.facedown').forEach((el) => el.classList.add('pulse'));
  return wait(550);
}

/** Re-render to real faces and play the flip-in animation on each revealed Coven card. */
export async function revealCoven(state, rerender) {
  rerender();
  const cards = [];
  for (let i = 0; i < LANES; i++) {
    document.querySelectorAll(`#foe-zone-${i} .card`).forEach((el) => cards.push(el));
  }
  cards.forEach((el, k) => {
    setTimeout(() => el.classList.add('flip-in'), k * 110);
  });
  await wait(cards.length * 110 + 320);
}

/** Shake the table and flash a citadel when it takes damage. */
export function shakeBoard(side) {
  const app = document.getElementById('app');
  app.classList.add('shake');
  const bar = document.querySelector(`.citadel.${side}`);
  if (bar) bar.classList.add('hit');
  setTimeout(() => {
    app.classList.remove('shake');
    if (bar) bar.classList.remove('hit');
  }, 480);
}

/** Let the gutter chips settle (pop animation) before the next round starts. */
export function popChips() {
  document.querySelectorAll('.resolve-chip').forEach((el) => el.classList.add('pop'));
  return wait(650);
}

/** Clear gutters between rounds. */
export function clearGutters() {
  for (let i = 0; i < LANES; i++) document.getElementById(`gutter-${i}`).innerHTML = '';
}
