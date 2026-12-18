// screens.js — the title, win and loss overlays, and the small floating banners the
// board borrows (round transitions, damage flashes). The title screen names the game,
// explains the duel in two lines, and offers Begin.

export function showOverlay(html, onDismiss) {
  const overlay = document.getElementById('overlay');
  overlay.innerHTML = `<div class="overlay-panel">${html}</div>`;
  overlay.classList.remove('hidden', 'fade-out');
  if (onDismiss) overlay.querySelector('.overlay-btn').addEventListener('click', onDismiss);
  return overlay;
}

export function hideOverlay() {
  const overlay = document.getElementById('overlay');
  overlay.classList.add('fade-out');
  setTimeout(() => { overlay.classList.add('hidden'); overlay.innerHTML = ''; }, 380);
}

/** The title screen: name, tagline, how-to, Begin button. */
export function titleScreen(onBegin) {
  showOverlay(`
    <div class="title-mark">
      <span class="title-sigil s-ember"></span><span class="title-sigil s-tide"></span>
      <h1>EMBERVEIL</h1>
      <span class="title-sigil s-gale"></span><span class="title-sigil s-stone"></span>
    </div>
    <p class="tagline">A lane duel of the four sigils.</p>
    <div class="howto">
      <p>Eight rounds. Each round the <b>Sable Coven</b> commits servants face-down to three lanes — then you match them, spending <b>Ember</b>.</p>
      <p>Read their telegraph. Win a lane to push damage at the foe's Citadel; a lane won by <span class="sigil-word w-gale">Gale</span> surges for extra harm, <span class="sigil-word w-stone">Stone</span> blunts a loss, <span class="sigil-word w-tide">Tide</span> mends, and kindled <span class="sigil-word w-ember">Ember</span> servants burn brighter together.</p>
    </div>
    <button class="overlay-btn">Begin the Duel</button>
    <p class="footnote">Keyboard: 1–5 pick a card · Q/W/E choose a lane · Enter commit · Esc cancel</p>
  `, onBegin);
}

/** End screens. `winner` is 'you', 'foe' or 'tie'; `reason` is the rules engine's line. */
export function endScreen(winner, reason, scoreLine, onRematch) {
  const cls = winner === 'you' ? 'end-win' : winner === 'foe' ? 'end-loss' : 'end-tie';
  const heading = winner === 'you' ? 'THE VEIL LIFTS' : winner === 'foe' ? 'THE COVEN PREVAILS' : 'THE VEIL HOLDS';
  const sub = winner === 'you' ? 'Victory' : winner === 'foe' ? 'Defeat' : 'A draw';
  showOverlay(`
    <div class="end-panel ${cls}">
      <h1>${heading}</h1>
      <div class="end-sub">${sub}</div>
      <p class="end-reason">${reason}</p>
      <p class="end-score">${scoreLine}</p>
      <button class="overlay-btn">Duel Again</button>
    </div>
  `, onRematch);
}

/** A short-lived banner over the board ("Round 3", "−3", etc.). */
export function flashBanner(text, cls = '') {
  const el = document.createElement('div');
  el.className = `banner ${cls}`;
  el.textContent = text;
  document.getElementById('app').appendChild(el);
  setTimeout(() => el.remove(), 1100);
}
