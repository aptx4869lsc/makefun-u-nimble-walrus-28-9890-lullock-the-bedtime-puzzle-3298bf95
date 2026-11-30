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
      notch: (index / PETAL_COUNT) * Math.PI * 2 + (random() - 0.5) * 0.9,
      settled: false,
    });
  }

  const state = {
    ring: 0,
    steering: 0,
    elapsed: 0,
    settledCount: 0,
    closed: false,
    breath: 0,
    petals,
  };

  /** Advance one fixed step; returns EVENT_* flags for what happened this step. */
  function step(dt) {
    if (state.closed) {
      state.breath += dt / 24;
      return 0;
    }
    state.elapsed += dt;
    state.ring += state.steering * TURN_SPEED * dt * Math.PI / 180;
    let flags = 0;
    for (const petal of petals) {
      if (petal.settled) continue;
      let delta = petal.notch - (state.ring + petal.angle);
      delta = ((delta + Math.PI) % (Math.PI * 2)) - Math.PI;
      if (Math.abs(delta) < SETTLE_TOLERANCE) {
        petal.settled = true;
        state.settledCount += 1;
        flags |= EVENT_SETTLED;
      }
    }
    if (state.settledCount === petals.length || state.elapsed >= SESSION_SECONDS) {
      state.closed = true;
      flags |= EVENT_CLOSED;
    }
    return flags;
  }

  function setSteering(direction) {
    state.steering = direction;
  }

  function progress() {
    return Math.min(1, state.elapsed / SESSION_SECONDS);
  }

  return { state, step, setSteering, progress };
}
