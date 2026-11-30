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
      notch: (index / PETAL_COUNT) * Math.PI * 2 + random() * 0.5,
      settled: false,
    });
  }

  const world = {
    petals,
    ringAngle: 0,
    turn: 0,
    time: 0,
    settledCount: 0,
    cueTime: 0,
    closed: false,
  };

  return world;
}

export function stepWorld(world, dt, turn) {
  if (world.closed) return 0;

  world.turn = turn;
  world.ringAngle += (turn * TURN_SPEED * Math.PI / 180) * dt;
  world.time += dt;

  let events = 0;
  for (const petal of world.petals) {
    if (petal.settled) continue;
    let delta = petal.notch - (petal.angle + world.ringAngle);
    delta = Math.atan2(Math.sin(delta), Math.cos(delta));
    if (Math.abs(delta) < SETTLE_TOLERANCE) {
      petal.settled = true;
      world.settledCount += 1;
      events |= EVENT_SETTLED;
    }
  }

  if (world.time >= SESSION_SECONDS) {
    world.closed = true;
    events |= EVENT_CLOSED;
  }

  return events;
}

export function stepCue(world, dt) {
  if (!world.closed) return;
  world.cueTime += dt;
}
