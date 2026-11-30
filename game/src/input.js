// Keyboard and pointer input. Held keys give a steering direction; one-shot presses (start or
// restart, pause) are queued as bit flags and taken once by the loop, so a press between two
// frames is never lost and never counted twice.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);

export function createInput(target) {
  const held = { left: false, right: false };
  const queued = { confirm: false, pause: false };

  function onKeyDown(event) {
    if (LEFT.has(event.code)) held.left = true;
    else if (RIGHT.has(event.code)) held.right = true;
    else if (CONFIRM.has(event.code)) queued.confirm = true;
    else if (PAUSE.has(event.code)) queued.pause = true;
  }

  function onKeyUp(event) {
    if (LEFT.has(event.code)) held.left = false;
    else if (RIGHT.has(event.code)) held.right = false;
  }

  target.addEventListener('keydown', onKeyDown);
  target.addEventListener('keyup', onKeyUp);

  return {
    /** The held steering direction: -1 left, 1 right, 0 none. */
    direction() {
      if (held.left && !held.right) return -1;
      if (held.right && !held.left) return 1;
      return 0;
    },
    /** Take the queued one-shot actions, clearing them as they are read. */
    takeActions() {
      const actions = (queued.confirm ? ACTION_CONFIRM : 0) | (queued.pause ? ACTION_PAUSE : 0);
      queued.confirm = false;
      queued.pause = false;
      return actions;
    },
  };
}
