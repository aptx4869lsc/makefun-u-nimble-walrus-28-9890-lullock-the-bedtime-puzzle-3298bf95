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
  let best = null;
  let bestDelta = Infinity;
  for (const petal of world.state.petals) {
    if (petal.settled) continue;
    const delta = Math.abs(petal.notch - (world.state.ring + petal.angle));
    if (delta < bestDelta) {
      bestDelta = delta;
      best = petal;
    }
  }
  if (!best) {
    world.setSteering(0);
    return;
  }
  const target = best.notch - best.angle;
  let delta = target - world.state.ring;
  delta = ((delta + Math.PI) % (Math.PI * 2)) - Math.PI;
  world.setSteering(delta > 0 ? 1 : -1);
}

/** Run the world forward for seconds, then hand back the state for painting. */
function run(seconds, seed) {
  const random = (await import('./random.js')).createRandom(seed);
  const world = (await import('./world.js')).createWorld(random);
  const steps = Math.round(seconds / STEP);
  for (let index = 0; index < steps; index += 1) {
    autopilot(world);
    world.step(STEP);
  }
  return world;
}

/** Stage one named screenshot scene; returns the world and screen to paint. */
export async function stageShot(name, seed) {
  if (name === 'start') return { world: await run(START_SECONDS, seed), screen: SCREEN_TITLE };
  if (name === 'play') return { world: await run(PLAY_SECONDS, seed), screen: SCREEN_PLAY };
  if (name === 'end') return { world: await run(END_SECONDS, seed), screen: SCREEN_CLOSED };
  throw new Error('unknown shot scene: ' + name);
}
