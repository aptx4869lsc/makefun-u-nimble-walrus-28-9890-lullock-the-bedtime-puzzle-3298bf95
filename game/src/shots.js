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
  for (const petal of world.petals) {
    if (petal.settled) continue;
    let delta = petal.notch - (petal.angle + world.ringAngle);
    delta = Math.atan2(Math.sin(delta), Math.cos(delta));
    if (Math.abs(delta) < bestDelta) {
      bestDelta = Math.abs(delta);
      best = Math.sign(delta);
    }
  }
  return best ?? 0;
}

export function stageShot(world, name) {
  const steps = name === 'start' ? START_SECONDS / STEP : name === 'play' ? PLAY_SECONDS / STEP : END_SECONDS / STEP;
  for (let i = 0; i < steps; i += 1) {
    stepWorld(world, STEP, autopilot(world));
  }
  if (name === 'end') stepCue(world, CUE_SECONDS);
  return name === 'start' ? SCREEN_TITLE : SCREEN_PLAY;
}
