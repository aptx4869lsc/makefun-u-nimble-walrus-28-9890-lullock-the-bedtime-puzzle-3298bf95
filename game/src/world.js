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
      angle: random() * Math.PI * 2,
      target: (index / PETAL_COUNT) * Math.PI * 2,
      settled: false,
    });
  }

  const world = {
    ring: 0,
    time: 0,
    cueTime: 0,
    closed: false,
    petals,
  };

  /** Advance one fixed step; `turn` is -1, 0 or 1 for the held key. */
  world.step = function step(turn) {
    if (world.closed) return 0;
    world.ring += turn * TURN_SPEED * Math.PI / 180;
    world.time += 1 / 60;

    let events = 0;
    for (let index = 0; index < PETAL_COUNT; index += 1) {
      const petal = petals[index];
      if (petal.settled) continue;
      const delta = angleDelta(world.ring + petal.angle, petal.target);
      if (Math.abs(delta) < SETTLE_TOLERANCE) {
        petal.settled = true;
        events |= EVENT_SETTLED;
      }
    }

    if (world.time >= SESSION_SECONDS) {
      world.closed = true;
      events |= EVENT_CLOSED;
    }
    return events;
  };

  /** Advance the closing cue by one step once the session has closed. */
  world.stepCue = function stepCue() {
    if (!world.closed) return;
    world.cueTime += 1 / 60;
  };

  /** The session's progress, 0 at the start and 1 at the end. */
  world.progress = function progress() {
    return Math.min(1, world.time / SESSION_SECONDS);
  };

  return world;
}

/** The shortest signed delta between two angles, in radians. */
function angleDelta(a, b) {
  let delta = (a - b) % (Math.PI * 2);
  if (delta > Math.PI) delta -= Math.PI * 2;
  if (delta < -Math.PI) delta += Math.PI * 2;
  return delta;
}
