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
function autopilot(state) {
  let nearest = null;
  let nearestDistance = Infinity;
  for (const petal of state.petals) {
    if (petal.settled) continue;
    const delta = petal.target - (petal.angle + state.rotation);
    const wrapped = ((delta + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
    if (Math.abs(wrapped) < nearestDistance) {
      nearestDistance = Math.abs(wrapped);
      nearest = wrapped;
    }
  }
  if (nearest === null) return 0;
  return nearest > 0 ? 1 : -1;
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start) and return the
 * screen to draw over it and the session's progress for the dim amount.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) world.step(STEP, 0);
    return { screen: SCREEN_TITLE, progress: 0 };
  }
  const limit = name === 'end' ? END_SECONDS : PLAY_SECONDS;
  for (let index = 0; index < limit / STEP; index += 1) {
    world.step(STEP, autopilot(world.state));
    if (world.state.closed) break;
  }
  const screen = world.state.closed ? SCREEN_CLOSED : SCREEN_PLAY;
  return { screen, progress: world.progress() };
}
