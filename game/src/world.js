// The puzzle's rules and state, with no drawing and no browser in it: the ring's petals, the
// player's turn, settling, the session's progress and the closing cue. step() advances one fixed
// step and returns what happened as bit flags, so the caller can react without the world knowing
// about screens or sound. Nothing here allocates after createWorld returns.
import { PETAL_COUNT, SESSION_SECONDS, SETTLE_TOLERANCE, TURN_SPEED } from './config.js';

export const EVENT_SETTLED = 1;
export const EVENT_CLOSED = 2;

export function createWorld(random) {
  const petals = [];
  for (let index = 0; index < PETAL_COUNT; index += 1) {
    // Each petal starts a little way round from its notch, so the player has something to settle.
    const offset = 0.35 + random() * 0.5;
    petals.push({ index, angle: offset, settled: false });
  }

  const state = {
    screen: 'title',
    ringAngle: 0,
    turn: 0,
    time: 0,
    cueTime: 0,
    settledCount: 0,
    cueDone: false,
    petals,
  };

  function step(dt, turn) {
    if (state.screen !== 'play') return 0;
    state.turn = turn;
    state.ringAngle += turn * TURN_SPEED * dt;
    state.time += dt;

    let events = 0;
    for (const petal of petals) {
      if (petal.settled) continue;
      // A petal settles when the ring has turned it round to its notch.
      const drift = (state.ringAngle / 360 - petal.angle) % 1;
      const near = drift < 0 ? drift + 1 : drift;
      if (near < SETTLE_TOLERANCE || near > 1 - SETTLE_TOLERANCE) {
        petal.settled = true;
        state.settledCount += 1;
        events |= EVENT_SETTLED;
      }
    }

    if (state.time >= SESSION_SECONDS) {
      state.screen = 'closed';
      state.cueTime = 0;
      events |= EVENT_CLOSED;
    }
    return events;
  }

  function startCue() {
    state.screen = 'closed';
    state.cueTime = 0;
  }

  function reset() {
    state.screen = 'title';
    state.ringAngle = 0;
    state.turn = 0;
    state.time = 0;
    state.cueTime = 0;
    state.settledCount = 0;
    state.cueDone = false;
    for (const petal of petals) petal.settled = false;
  }

  return { state, step, startCue, reset };
}
