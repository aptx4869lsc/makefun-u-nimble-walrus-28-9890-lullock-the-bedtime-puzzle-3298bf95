// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules forward from a
// fresh world for a fixed number of steps, steered by a simple autopilot that turns the ring
// toward the nearest unsettled petal, so the frame is what a short session really looks like and
// the same seed always gives the same frame.
import { STEP, TURN_SPEED } from './config.js';
import { SCREEN_CLOSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 90;
const END_SECONDS = 150;

/** Turn the ring toward the nearest unsettled petal, so the autopilot settles them one by one. */
function autopilotTurn(state) {
  let nearest = null;
  let nearestDistance = Infinity;
  for (const petal of state.petals) {
    if (petal.settled) continue;
    const drift = ((state.ringAngle / 360 - petal.angle) % 1 + 1) % 1;
    const distance = Math.min(drift, 1 - drift);
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearest = petal;
    }
  }
  if (!nearest) return 0;
  const drift = ((state.ringAngle / 360 - nearest.angle) % 1 + 1) % 1;
  return drift > 0.5 ? -1 : 1;
}

/** Run a fresh world forward for seconds, then hand back its state. */
function runScene(seed, seconds, screen) {
  const random = createRandom(seed);
  const world = createWorld(random);
  world.state.screen = screen;
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    world.step(STEP, screen === SCREEN_PLAY ? autopilotTurn(world.state) : 0);
  }
  return world.state;
}

/** Build the state for one screenshot scene: start, play or the closed cue. */
export function stageShot(kind, seed) {
  if (kind === 'start') return runScene(seed, START_SECONDS, SCREEN_TITLE);
  if (kind === 'play') return runScene(seed, PLAY_SECONDS, SCREEN_PLAY);
  if (kind === 'end') {
    const state = runScene(seed, END_SECONDS, SCREEN_PLAY);
    state.screen = SCREEN_CLOSED;
    state.cueTime = 6;
    return state;
  }
  return runScene(seed, START_SECONDS, SCREEN_TITLE);
}

import { createRandom } from './random.js';
import { createWorld } from './world.js';
