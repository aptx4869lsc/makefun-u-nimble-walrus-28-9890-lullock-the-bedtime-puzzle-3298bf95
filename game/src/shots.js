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
function autopilot(world) {
  let nearest = null;
  let nearestDelta = Infinity;
  for (let index = 0; index < world.petals.length; index += 1) {
    const petal = world.petals[index];
    if (petal.settled) continue;
    const delta = Math.abs(((world.ring + petal.angle - petal.target + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
    if (delta < nearestDelta) {
      nearestDelta = delta;
      nearest = petal;
    }
  }
  if (!nearest) return 0;
  const delta = ((nearest.target - nearest.angle - world.ring + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  return delta > 0 ? 1 : -1;
}

/** Run a fresh world forward for `seconds`, returning the world at that point. */
function runScene(seed, seconds) {
  const { createRandom } = require('./random.js');
  const { createWorld } = require('./world.js');
  const random = createRandom(seed);
  const world = createWorld(random);
  const steps = Math.round(seconds / STEP);
  for (let index = 0; index < steps; index += 1) {
    world.step(autopilot(world));
  }
  return world;
}

/** Stage a screenshot scene: returns the screen and world to paint. */
export function stageShot(name, seed) {
  if (name === 'start') return { screen: SCREEN_TITLE, world: null };
  if (name === 'play') return { screen: SCREEN_PLAY, world: runScene(seed, PLAY_SECONDS) };
  if (name === 'end') {
    const world = runScene(seed, END_SECONDS);
    world.closed = true;
    return { screen: SCREEN_CLOSED, world };
  }
  return { screen: SCREEN_TITLE, world: null };
}
