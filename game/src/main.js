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

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas);
const audio = createAudio();
const input = createInput(window);

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 1);
const shot = params.get('shot');

let world = createWorld(createRandom(seed));
let last = performance.now();
let accumulator = 0;

function lightFor(state) {
  const progress = Math.max(0, Math.min(1, state.time / SESSION_SECONDS));
  return LIGHT_START + (LIGHT_END - LIGHT_START) * progress;
}

function announce(text) {
  status.textContent = text;
}

function handleActions(state, actions) {
  if (actions & ACTION_CONFIRM) {
    if (state.screen === SCREEN_TITLE) {
      state.screen = SCREEN_PLAY;
      audio.resume();
    } else if (state.screen === SCREEN_CLOSED) {
      world.reset();
    }
  }
  if (actions & ACTION_PAUSE && state.screen === SCREEN_PLAY) {
    state.screen = SCREEN_PAUSED;
  } else if (actions & ACTION_PAUSE && state.screen === SCREEN_PAUSED) {
    state.screen = SCREEN_PLAY;
  }
}

function frame(now) {
  const dt = Math.min(0.25, (now - last) / 1000);
  last = now;
  accumulator += dt;

  const state = world.state;
  const actions = input.takeActions();
  handleActions(state, actions);

  if (state.screen === SCREEN_PLAY) {
    let steps = 0;
    while (accumulator >= STEP && steps < 5) {
      const events = world.step(STEP, input.turn());
      if (events & 0x02) {
        state.screen = SCREEN_CLOSED;
        state.cueTime = 0;
      }
      accumulator -= STEP;
      steps += 1;
    }
    audio.setSession(state.time / SESSION_SECONDS);
  } else if (state.screen === SCREEN_CLOSED) {
    state.cueTime += dt;
    audio.setCue(Math.min(1, state.cueTime / 24));
    if (state.cueTime > 24) audio.fadeOut();
  }

  renderer.paint(state, lightFor(state));
  announce(`${state.screen}: ${state.settledCount} of ${state.petals.length} petals settled`);
  requestAnimationFrame(frame);
}

if (shot) {
  // A screenshot scene: stage it, paint it twice so the canvas is complete, and signal readiness.
  const state = stageShot(shot, seed);
  renderer.paint(state, lightFor(state));
  renderer.paint(state, lightFor(state));
  window.__shotReady = true;
} else {
  renderer.resize();
  window.addEventListener('resize', renderer.resize);
  requestAnimationFrame(frame);
}
