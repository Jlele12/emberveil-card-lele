// cardview.js — DOM factories for a servant card and a face-down Coven servant.
// Cards are legible at a glance: name, sigil glyph (shape + colour, never text alone),
// cost in the top corner, power in the bottom corner.

import { SIGILS } from './cards.js';

/** A sigil glyph, drawn as an inline SVG shape in the sigil's colour. */
export function glyphSvg(sigil) {
  const color = SIGILS[sigil].color;
  const shape = SIGILS[sigil].glyph;
  const shapes = {
    flame: `<path d="M12 2 C15 7 19 9 19 14 A7 7 0 1 1 5 14 C5 9 9 7 12 2 Z M12 12 C10.5 14 9.5 15 9.5 16.5 A2.5 2.5 0 1 0 14.5 16.5 C14.5 15 13.5 14 12 12 Z" fill="${color}"/>`,
    drop: `<path d="M12 2 C12 2 5 11 5 15 A7 7 0 0 0 19 15 C19 11 12 2 12 2 Z" fill="${color}"/>`,
    wing: `<path d="M3 16 C6 8 12 5 21 5 C16 9 15 12 14 14 C11 13 8 14 3 16 Z" fill="${color}"/>`,
    shield: `<path d="M12 3 L19 6 V12 C19 17 15 20 12 21 C9 20 5 17 5 12 V6 Z" fill="${color}"/>`,
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${shapes[shape]}</svg>`;
}

/** One servant card as a DOM element. `extraClass` and `style` let callers animate it. */
export function cardEl(card, extraClass = '', style = '') {
  const def = card.def;
  const sig = SIGILS[def.sigil];
  const el = document.createElement('div');
  el.className = `card sigil-${def.sigil} ${extraClass}`.trim();
  if (style) el.style.cssText = style;
  el.innerHTML = `
    <div class="card-cost">${def.cost}</div>
    <div class="card-glyph">${glyphSvg(def.sigil)}</div>
    <div class="card-name">${def.name}</div>
    <div class="card-line">${def.line}</div>
    <div class="card-power">${def.power}</div>`;
  el.title = `${def.name} — ${sig.name} sigil, costs ${def.cost} Ember, ${def.power} Power. ${sig.desc}`;
  return el;
}

/** A face-down Coven servant: its back shows the Coven seal, hiding the card until reveal. */
export function faceDownEl(count) {
  const el = document.createElement('div');
  el.className = 'card facedown';
  el.innerHTML = `<div class="card-back-seal">✦</div>`;
  return el;
}

/** A small badge showing a lane's committed Power for one side. */
export function powerBadge(side, value) {
  const el = document.createElement('div');
  el.className = `power-badge power-${side}`;
  el.textContent = value;
  return el;
}
