// The session's quiet sound: a soft pad that fades out as the session goes, and a breath tone
// that rises and falls with the closing cue. Everything is synthesised with the Web Audio
// API, so the app ships no audio file and makes no network request.

import { CUE_SECONDS, SESSION_SECONDS, VOLUME_END, VOLUME_START } from './config.js';

export function createAudio() {
  let context = null;
  let pad = null;
  let breath = null;
  let master = null;

  /** Start the pad on the first user gesture, so the browser lets the audio play. */
  function start() {
    if (context) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    context = new Ctx();
    master = context.createGain();
    master.gain.value = 0;
    master.connect(context.destination);

    // Two detuned sine partials through a slow tremolo: a soft, unhurried bed of sound.
    pad = context.createGain();
    pad.gain.value = VOLUME_START;
    const oscA = context.createOscillator();
    oscA.type = 'sine';
    oscA.frequency.value = 110;
    const oscB = context.createOscillator();
    oscB.type = 'sine';
    oscB.frequency.value = 110.7;
    const tremolo = context.createGain();
    tremolo.gain.value = 0.6;
    const lfo = context.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.08;
    const lfoGain = context.createGain();
    lfoGain.gain.value = 0.4;
    lfo.connect(lfoGain);
    lfoGain.connect(tremolo.gain);
    oscA.connect(tremolo);
    oscB.connect(tremolo);
    tremolo.connect(pad);
    pad.connect(master);
    oscA.start();
    oscB.start();
    lfo.start();

    breath = context.createGain();
    breath.gain.value = 0;
    breath.connect(master);
  }

  /**
   * Move the pad and breath toward their targets. `progress` is 0..1 across the session,
   * `cue` is 0..1 across the closing cue.
   */
  function update(progress, cue) {
    if (!context || !master) return;
    const now = context.currentTime;
    const volume = VOLUME_START + (VOLUME_END - VOLUME_START) * progress;
    master.gain.setTargetAtTime(volume, now, 1.2);
    // The breath tone swells in and out once per cue phase, pacing slow breaths.
    const breathLevel = Math.sin(cue * Math.PI * 2) * 0.5;
    breath.gain.setTargetAtTime(Math.max(0, breathLevel), now, 0.25);
  }

  /** Stop everything and release the context, for the closed screen. */
  function close() {
    if (!context) return;
    const now = context.currentTime;
    master.gain.setTargetAtTime(0, now, 0.4);
    const ctx = context;
    setTimeout(() => ctx.close(), 1200);
    context = null;
  }

  return { start, update, close };
}
