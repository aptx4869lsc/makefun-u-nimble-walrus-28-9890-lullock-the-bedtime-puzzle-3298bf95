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
    petals.push({
      angle: (index / PETAL_COUNT) * Math.PI * 2,
      target: (index / PETAL_COUNT) * Math.PI * 2,
      settled: false,
    });
  }
  // Jitter each petal's target a little, so the ring is not already solved.
  for (const petal of petals) {
    petal.target += (random() - 0.5) * 0.5;
  }
  const state = {
    petals,
    rotation: 0,
    settledCount: 0,
    elapsed: 0,
    closed: false,
    breathPhase: 0,
  };

  function reset() {
    for (let index = 0; index < petals.length; index += 1) {
      petals[index].angle = petals[index].target;
      petals[index].settled = false;
    }
    state.rotation = 0;
    state.settledCount = 0;
    state.elapsed = 0;
    state.closed = false;
    state.breathPhase = 0;
  }

  /**
   * One fixed step. `direction` is -1, 0 or 1 (left, still, right). The ring turns at a gentle
   * pace; a petal settles when its angle reaches its target within tolerance. When every petal is
   * settled the session closes and the breathing cue begins.
   */
  function step(dt, direction) {
    let events = 0;
    if (state.closed) {
      state.breathPhase += dt / 24;
      if (state.breathPhase > 1) state.breathPhase = 1;
      return events;
    }
    state.elapsed += dt;
    state.rotation += direction * TURN_SPEED * dt;
    for (const petal of petals) {
      if (petal.settled) continue;
      const delta = petal.target - (petal.angle + state.rotation);
      const wrapped = ((delta + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
      if (Math.abs(wrapped) < SETTLE_TOLERANCE) {
        petal.settled = true;
        state.settledCount += 1;
        events |= EVENT_SETTLED;
      }
    }
    if (state.settledCount === petals.length) {
      state.closed = true;
      events |= EVENT_CLOSED;
    }
    return events;
  }

  /** The session's progress, 0 at the start and 1 when the cue begins. */
  function progress() {
    return Math.min(1, state.elapsed / SESSION_SECONDS);
  }

  reset();
  return { state, reset, step, progress };
}
