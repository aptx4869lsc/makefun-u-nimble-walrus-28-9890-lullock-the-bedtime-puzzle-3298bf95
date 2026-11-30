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
      angle: index * (Math.PI * 2 / PETAL_COUNT),
      // Each petal starts a little way from its notch, so the player must turn it home.
      offset: (random() - 0.5) * 0.9,
      settled: false,
    });
  }

  const state = {
    /** The ring's rotation in radians. */
    rotation: 0,
    /** Seconds since the session began. */
    elapsed: 0,
    /** How many petals have settled. */
    settledCount: 0,
    /** The closing cue's progress, 0 before it starts, 1 after it ends. */
    cue: 0,
    /** True once every petal has settled and the cue has run. */
    closed: false,
  };

  /**
   * Advance one fixed step.
   * @param {number} direction -1, 0 or 1: the player's held steering direction.
   * @returns {number} bit flags: EVENT_SETTLED when a petal settles, EVENT_CLOSED when the
   * session closes.
   */
  function step(direction) {
    if (state.closed) return 0;
    state.rotation += direction * TURN_SPEED * Math.PI / 180 * (1 / 60);
    state.elapsed += 1 / 60;

    let flags = 0;
    for (let index = 0; index < PETAL_COUNT; index += 1) {
      const petal = petals[index];
      if (petal.settled) continue;
      // A petal eases toward its notch as the session goes, so the puzzle settles itself
      // slowly even without input: the player's turn only hastens it.
      const ease = 0.0009;
      petal.offset += (0 - petal.offset) * ease;
      if (Math.abs(petal.offset) < SETTLE_TOLERANCE) {
        petal.settled = true;
        petal.offset = 0;
        state.settledCount += 1;
        flags |= EVENT_SETTLED;
      }
    }

    if (state.settledCount === PETAL_COUNT) {
      state.cue = Math.min(1, state.cue + 1 / 60 / SESSION_SECONDS * 0 + 1 / 60 / 12);
      if (state.cue >= 1) {
        state.closed = true;
        flags |= EVENT_CLOSED;
      }
    }
    return flags;
  }

  /** The session's progress, 0 at the start, 1 at the end, for the light and sound fades. */
  function progress() {
    return Math.min(1, state.elapsed / SESSION_SECONDS);
  }

  return { state, step, progress };
}
