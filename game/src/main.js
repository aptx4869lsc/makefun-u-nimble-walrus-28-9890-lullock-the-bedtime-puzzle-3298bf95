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
import { createWorld, stepCue, stepWorld } from './world.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? '1') || 1;
const shot = params.get('shot');

const canvas = document.getElementById('game');
const renderer = createRenderer(canvas);
const audio = createAudio();
const input = createInput(window);
const world = createWorld(createRandom(seed));

let screen = SCREEN_TITLE;
let light = LIGHT_START;
let volume = VOLUME_START;
let last = performance.now();
let accumulator = 0;

function lightAt(t) {
  const k = Math.min(1, t / SESSION_SECONDS);
  return LIGHT_START + (LIGHT_END - LIGHT_START) * k;
}

function volumeAt(t) {
  const k = Math.min(1, t / SESSION_SECONDS);
  return VOLUME_START + (VOLUME_END - VOLUME_START) * k;
}

function frame(now) {
  const dt = Math.min(0.25, (now - last) / 1000);
  last = now;

  if (shot) {
    const target = stageShot(world, shot);
    renderer.draw(target, world, target === SCREEN_TITLE ? LIGHT_START : lightAt(world.time));
    if (!window.__shotReady) window.__shotReady = true;
  } else {
    accumulator += dt;
    while (accumulator >= STEP) {
      accumulator -= STEP;
      if (screen === SCREEN_PLAY) {
        const events = stepWorld(world, STEP, input.state.turn);
        if (events & 1) {}
        if (events & 2) {
          screen = SCREEN_CLOSED;
          audio.setVolume(VOLUME_END);
        }
        light = lightAt(world.time);
        volume = volumeAt(world.time);
        audio.setVolume(volume);
      }
    }

    const actions = input.takeActions();
    if (actions & ACTION_CONFIRM) {
      if (screen === SCREEN_TITLE || screen === SCREEN_CLOSED) {
        screen = SCREEN_PLAY;
        audio.unlock();
      }
    }
    if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) screen = SCREEN_PAUSED;
    else if (actions & ACTION_PAUSE && screen === SCREEN_PAUSED) screen = SCREEN_PLAY;

    if (screen === SCREEN_CLOSED) stepCue(world, dt);

    renderer.draw(screen, world, light);
  }

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
