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
  const state = { turn: 0, actions: 0 };

  const onKeyDown = (event) => {
    if (LEFT.has(event.code)) state.turn = -1;
    else if (RIGHT.has(event.code)) state.turn = 1;
    if (CONFIRM.has(event.code)) state.actions |= ACTION_CONFIRM;
    if (PAUSE.has(event.code)) state.actions |= ACTION_PAUSE;
    if (event.code.startsWith('Arrow') || event.code === 'Space') event.preventDefault();
  };

  const onKeyUp = (event) => {
    if (LEFT.has(event.code) || RIGHT.has(event.code)) state.turn = 0;
  };

  target.addEventListener('keydown', onKeyDown);
  target.addEventListener('keyup', onKeyUp);

  return {
    state,
    takeActions() {
      const actions = state.actions;
      state.actions = 0;
      return actions;
    },
    dispose() {
      target.removeEventListener('keydown', onKeyDown);
      target.removeEventListener('keyup', onKeyUp);
    },
  };
}
