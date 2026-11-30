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
import { createRandom } from './random.js';
import { createWorld } from './world.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas);
const audio = createAudio();

let screen = SCREEN_TITLE;
let world = null;
let lastTime = 0;
let accumulator = 0;

function readQuery(name) {
  const params = new URLSearchParams(window.location.search);
  return params.get(name);
}

function announce(value) {
  status.textContent = value;
}

function startSession() {
  const seed = Number(readQuery('seed') || 1);
  world = createWorld(createRandom(seed));
  screen = SCREEN_PLAY;
  audio.start();
  announce('the session begins: turn the ring with the arrow keys');
}

function handleAction(action) {
  if (screen === SCREEN_TITLE && action === ACTION_CONFIRM) {
    startSession();
  } else if (screen === SCREEN_PLAY && action === ACTION_PAUSE) {
    screen = SCREEN_PAUSED;
    announce('paused');
  } else if (screen === SCREEN_PAUSED && action === ACTION_CONFIRM) {
    screen = SCREEN_PLAY;
    announce('the session continues');
  } else if (screen === SCREEN_CLOSED && action === ACTION_CONFIRM) {
    screen = SCREEN_TITLE;
    world = null;
    announce('press space to begin again');
  }
}

const input = createInput(handleAction);

function lightLevel() {
  if (!world) return LIGHT_START;
  const progress = world.progress();
  return LIGHT_START + (LIGHT_END - LIGHT_START) * progress;
}

function frame(time) {
  requestAnimationFrame(frame);
  const seconds = Math.min(0.25, (time - lastTime) / 1000 || 0);
  lastTime = time;

  if (screen === SCREEN_PLAY && world) {
    accumulator += seconds;
    let events = 0;
    while (accumulator >= STEP) {
      accumulator -= STEP;
      events |= world.step(input.direction());
    }
    input.takeActions();
    audio.update(world.progress(), world.state.cue);
    if (events & 2) {
      screen = SCREEN_CLOSED;
      audio.close();
      announce('the session closes: breathe out, goodnight');
    }
  } else {
    input.takeActions();
  }

  renderer.paint(screen, world || { state: { rotation: 0, cue: 0, petals: [] } }, lightLevel());
}

function shotMode() {
  const which = readQuery('shot');
  if (!which) return false;
  const seed = Number(readQuery('seed') || 1);
  const scene = stageShot(which, seed);
  renderer.resize();
  renderer.paint(scene.screen, scene.world, scene.light);
  renderer.paint(scene.screen, scene.world, scene.light);
  window.__shotReady = true;
  return true;
}

renderer.resize();
window.addEventListener('resize', () => renderer.resize());
if (!shotMode()) {
  requestAnimationFrame(frame);
}
