// Keyboard and pointer input. Held keys give a steering direction; one-shot presses (start or
// restart, pause) are queued as bit flags and taken once by the loop, so a press between two
// frames is never lost and never counted twice.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);

/**
 * Create an input reader bound to one canvas. `onAction` is called once per queued press.
 * @param {(action: number) => void} onAction
 */
export function createInput(onAction) {
  const held = { left: false, right: false };
  const queue = [];

  function onKeyDown(event) {
    if (LEFT.has(event.code)) held.left = true;
    else if (RIGHT.has(event.code)) held.right = true;
    else if (CONFIRM.has(event.code)) queue.push(ACTION_CONFIRM);
    else if (PAUSE.has(event.code)) queue.push(ACTION_PAUSE);
    if (held.left || held.right || queue.length) event.preventDefault();
  }

  function onKeyUp(event) {
    if (LEFT.has(event.code)) held.left = false;
    else if (RIGHT.has(event.code)) held.right = false;
  }

  function onPointer(event) {
    // A pointer press confirms, so the game is mouse-playable as well as keyboard.
    queue.push(ACTION_CONFIRM);
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('pointerdown', onPointer);

  /** The current steering direction: -1 left, 1 right, 0 none. */
  function direction() {
    return (held.right ? 1 : 0) - (held.left ? 1 : 0);
  }

  /** Take the queued one-shot presses, oldest first. */
  function takeActions() {
    const out = queue.slice();
    queue.length = 0;
    out.forEach(onAction);
  }

  return { direction, takeActions };
}
