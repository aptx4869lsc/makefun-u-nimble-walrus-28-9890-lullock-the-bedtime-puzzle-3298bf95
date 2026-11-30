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
import { createWorld, EVENT_CLOSED, EVENT_SETTLED } from './world.js';

const canvas = document.getElementById('game');
const renderer = createRenderer(canvas);
const input = createInput(window);
const audio = createAudio();

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? 1);
const shot = params.get('shot');

let screen = SCREEN_TITLE;
let world = null;
let cuePhase = 0;
let accumulator = 0;
let lastTime = 0;

function startSession() {
  const random = createRandom(seed);
  world = createWorld(random);
  screen = SCREEN_PLAY;
  audio.startPad();
  audio.resume();
}

function loop(time) {
  if (!lastTime) lastTime = time;
  const delta = Math.min(0.25, (time - lastTime) / 1000);
  lastTime = time;
  accumulator += delta;

  while (accumulator >= STEP) {
    stepOnce();
    accumulator -= STEP;
  }

  renderer.paint(screen, world, cuePhase);
  requestAnimationFrame(loop);
}

function stepOnce() {
  const actions = input.takeActions();
  if (screen === SCREEN_TITLE && actions & ACTION_CONFIRM) startSession();
  if (screen === SCREEN_PLAY && actions & ACTION_PAUSE) screen = SCREEN_PAUSED;
  else if (screen === SCREEN_PAUSED && actions & ACTION_CONFIRM) screen = SCREEN_PLAY;

  if (screen === SCREEN_PLAY && world) {
    const events = world.step(input.direction());
    if (events & EVENT_SETTLED) audio.chime();
    if (events & EVENT_CLOSED) {
      screen = SCREEN_CLOSED;
    }
    audio.setVolume(world.progress(), 0);
  } else if (screen === SCREEN_CLOSED) {
    cuePhase += STEP / (SESSION_SECONDS * 0 + 12);
    if (cuePhase >= 1) cuePhase = 1;
  }
}

if (shot) {
  const scene = stageShot(shot, seed);
  screen = scene.screen;
  world = scene.world;
  renderer.paint(screen, world, 0);
  renderer.paint(screen, world, 0);
  window.__shotReady = true;
} else {
  requestAnimationFrame(loop);
}
