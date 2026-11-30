// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s steps
// (several in a slow frame, none in a fast one), and the renderer paints what is there. The game
// moves between four screens: title, play, paused and closed. The scene dims and the sound quiets
// as the session goes, and the session closes on a short breathing cue.
//
// ?seed=N fixes the petal pattern. ?shot=start|play|end (with &seed=N) stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady for a screenshot.
import { LIGHT_END, LIGHT_START, SESSION_SECONDS, STEP, VOLUME_END, VOLUME_START } from './config.js';
import { createAudio } from './audio.js';
import { ACTION_CONFIRM, ACTION_PAUSE, createInput } from './input.js';
import { createRenderer, SCREEN_CLOSED, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';
import { createWorld } from './world.js';
import { createRandom } from './random.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas);
const audio = createAudio();
const input = createInput(window);

let world = null;
let screen = SCREEN_TITLE;
let last = 0;
let accumulator = 0;

function readQuery(name) {
  return new URLSearchParams(location.search).get(name);
}

function lightFor(progress) {
  return LIGHT_START + (LIGHT_END - LIGHT_START) * progress;
}

function volumeFor(progress) {
  return VOLUME_START + (VOLUME_END - VOLUME_START) * progress;
}

function begin() {
  const seedText = readQuery('seed');
  const seed = Number(seedText || 1) || 1;
  world = createWorld(createRandom(seed));
  screen = SCREEN_PLAY;
  audio.startPad();
  audio.setVolume(VOLUME_START);
}

function update(dt) {
  const actions = input.takeActions();
  if (screen === SCREEN_TITLE && actions & ACTION_CONFIRM) begin();
  if (screen === SCREEN_PLAY && actions & ACTION_PAUSE) screen = SCREEN_PAUSED;
  if (screen === SCREEN_PAUSED && actions & ACTION_CONFIRM) screen = SCREEN_PLAY;
  if (screen === SCREEN_CLOSED && actions & ACTION_CONFIRM) {
    screen = SCREEN_TITLE;
    world = null;
  }
  if (screen === SCREEN_PLAY) {
    world.setSteering(input.state.steering);
    const flags = world.step(dt);
    if (flags & 2) {
      screen = SCREEN_CLOSED;
      audio.startBreath();
    }
    const progress = world.progress();
    audio.setVolume(volumeFor(progress));
    renderer.paint(world, screen, lightFor(progress), 0);
    status.textContent = `${world.state.settledCount} of ${world.state.petals.length} petals settled`;
  } else if (screen === SCREEN_CLOSED) {
    world.step(dt);
    const phase = world.state.breath % 1;
    audio.updateBreath(phase);
    renderer.paint(world, screen, LIGHT_END, phase);
    status.textContent = 'breathe slowly';
  } else {
    renderer.paint(world, screen, screen === SCREEN_TITLE ? 1 : lightFor(0.5), 0);
  }
}

function frame(now) {
  if (!last) last = now;
  let dt = (now - last) / 1000;
  last = now;
  if (dt > 0.25) dt = 0.25;
  accumulator += dt;
  while (accumulator >= STEP) {
    update(STEP);
    accumulator -= STEP;
  }
  requestAnimationFrame(frame);
}

async function shotMode() {
  const name = readQuery('shot');
  if (!name) return false;
  const seed = Number(readQuery('seed') || 1) || 1;
  const staged = await stageShot(name, seed);
  world = staged.world;
  screen = staged.screen;
  const progress = world.progress();
  renderer.paint(world, screen, lightFor(progress), world.state.breath % 1);
  renderer.paint(world, screen, lightFor(progress), world.state.breath % 1);
  window.__shotReady = true;
  return true;
}

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  renderer.resize();
}

window.addEventListener('resize', resize);
resize();
void shotMode().then((active) => {
  if (!active) requestAnimationFrame(frame);
});
