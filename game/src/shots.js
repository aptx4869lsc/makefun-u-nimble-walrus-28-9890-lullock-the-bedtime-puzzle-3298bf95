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
function autopilotDirection(world) {
  let best = 0;
  let bestDistance = Infinity;
  for (let index = 0; index < 12; index += 1) {
    const petal = world.state.petals[index];
    if (petal.settled) continue;
    const distance = Math.abs(petal.offset);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = petal.offset > 0 ? -1 : 1;
    }
  }
  return best;
}

/**
 * Stage one screenshot scene.
 * @param {string} which 'start', 'play' or 'end'
 * @param {number} seed the world's seed
 * @returns {{screen: string, world: object, light: number}}
 */
export function stageShot(which, seed) {
  const random = createRandom(seed);
  const world = createWorld(random);
  const seconds = which === 'start' ? START_SECONDS : which === 'play' ? PLAY_SECONDS : END_SECONDS;
  for (let step = 0; step < seconds / STEP; step += 1) {
    world.step(autopilotDirection(world));
  }
  const light = which === 'start' ? 1 : which === 'play' ? 0.55 : 0.22;
  const screen = which === 'start' ? SCREEN_TITLE : which === 'play' ? SCREEN_PLAY : SCREEN_CLOSED;
  return { screen, world, light };
}

import { createRandom } from './random.js';
import { createWorld } from './world.js';
