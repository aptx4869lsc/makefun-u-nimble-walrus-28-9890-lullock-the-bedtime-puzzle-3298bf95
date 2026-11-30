// Keyboard and pointer input. Held keys give a steering direction; one-shot presses (start or
// restart, pause) are queued as bit flags and taken once by the loop, so a press between two
// frames is never lost and never counted twice.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);

function onKeyDown(event) {
  if (event.repeat) return;
  if (CONFIRM.has(event.code)) event.preventDefault();
  if (LEFT.has(event.code)) return 'left';
  if (RIGHT.has(event.code)) return 'right';
  if (CONFIRM.has(event.code)) return 'confirm';
  if (PAUSE.has(event.code)) return 'pause';
  return null;
}

export function createInput(target) {
  const held = { left: false, right: false };
  const queued = { confirm: false, pause: false };

  function keydown(event) {
    const kind = onKeyDown(event);
    if (kind === 'left') held.left = true;
    else if (kind === 'right') held.right = true;
    else if (kind === 'confirm') queued.confirm = true;
    else if (kind === 'pause') queued.pause = true;
  }

  function keyup(event) {
    if (LEFT.has(event.code)) held.left = false;
    else if (RIGHT.has(event.code)) held.right = false;
  }

  function pointerTurn(event) {
    // Dragging left or right steers the ring, for players who would rather not reach for keys.
    if (event.type === 'pointerdown') held.left = false;
    if (event.type === 'pointermove' && event.buttons) {
      const dx = event.movementX;
      if (dx < -2) held.left = true;
      else if (dx > 2) held.right = true;
    }
  }

  target.addEventListener('keydown', keydown);
  target.addEventListener('keyup', keyup);
  target.addEventListener('pointerdown', pointerTurn);
  target.addEventListener('pointermove', pointerTurn);

  function takeActions() {
    const actions = 0;
    if (queued.confirm) actions |= ACTION_CONFIRM;
    if (queued.pause) actions |= ACTION_PAUSE;
    queued.confirm = false;
    queued.pause = false;
    return actions;
  }

  function turn() {
    if (held.left && !held.right) return -1;
    if (held.right && !held.left) return 1;
    return 0;
  }

  return { takeActions, turn };
}
