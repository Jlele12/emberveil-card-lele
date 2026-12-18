// cards.js — the Emberveil card pool: sixteen original servants across four sigils,
// each with a cost in Ember, a Power, and a sigil bonus that resolves at round's end.
// Sigils: Ember (kindle), Tide (mend), Gale (surge), Stone (shield).

export const SIGILS = {
  ember: { name: 'Ember', glyph: 'flame', color: '#e0532f', desc: 'Kindles: +1 Power per other Ember you played this round.' },
  tide: { name: 'Tide', glyph: 'drop', color: '#2f8fd0', desc: 'Mends: if it wins its lane, restore 1 Citadel life.' },
  gale: { name: 'Gale', glyph: 'wing', color: '#3fae7c', desc: 'Surges: if it wins its lane, that lane deals +1 damage.' },
  stone: { name: 'Stone', glyph: 'shield', color: '#b98a2e', desc: 'Shields: if its lane is lost, that lane deals 1 less damage.' },
};

// name, sigil, cost (Ember), power, deck copies — 32 cards in each Warden's deck.
export const POOL = [
  { name: 'Cinder Wisp', sigil: 'ember', cost: 1, power: 1, copies: 3, line: 'A spark with a grudge.' },
  { name: 'Twin Flame', sigil: 'ember', cost: 2, power: 2, copies: 2, line: 'Two wicks, one fire.' },
  { name: 'Ember Adept', sigil: 'ember', cost: 2, power: 3, copies: 2, line: 'Reads ash like scripture.' },
  { name: 'Ashen Colossus', sigil: 'ember', cost: 4, power: 5, copies: 1, line: 'The hearth that walked away.' },
  { name: 'Tidepool Sprite', sigil: 'tide', cost: 1, power: 1, copies: 3, line: 'Borrows the sea for a moment.' },
  { name: 'Riverglass Oracle', sigil: 'tide', cost: 2, power: 1, copies: 2, line: 'Sees your next hand.' },
  { name: 'Moonwell Keeper', sigil: 'tide', cost: 3, power: 3, copies: 2, line: 'Keeps the well, not the water.' },
  { name: 'Deepbreaker', sigil: 'tide', cost: 3, power: 4, copies: 2, line: 'The wave that argues back.' },
  { name: 'Abyss Sentinel', sigil: 'tide', cost: 4, power: 4, copies: 1, line: 'Down where light gives up.' },
  { name: 'Galefin Skirmisher', sigil: 'gale', cost: 1, power: 1, copies: 3, line: 'Fast, cheap, everywhere.' },
  { name: 'Windrunner Scout', sigil: 'gale', cost: 2, power: 2, copies: 2, line: 'Maps the storm at dawn.' },
  { name: 'Storm Roc', sigil: 'gale', cost: 3, power: 3, copies: 2, line: 'Rides thunder like a road.' },
  { name: 'Zephyr Duke', sigil: 'gale', cost: 5, power: 4, copies: 1, line: 'Nobility of thin air.' },
  { name: 'Stonecast Grunt', sigil: 'stone', cost: 1, power: 2, copies: 3, line: 'Cheap. Heavy. Stubborn.' },
  { name: 'Bulwark Tortoise', sigil: 'stone', cost: 2, power: 2, copies: 2, line: 'Home is where the shell is.' },
  { name: 'Mountwarden', sigil: 'stone', cost: 3, power: 4, copies: 1, line: 'The hill has opinions.' },
];

/** The full 32-card deck for one side, expanded from the pool. */
export function buildDeck() {
  const deck = [];
  POOL.forEach((c, i) => {
    for (let k = 0; k < c.copies; k++) deck.push({ id: `c${i}-${k}`, def: c });
  });
  return deck;
}
