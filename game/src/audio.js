// The session's quiet sound: a soft pad that fades out as the session goes, and a breath tone
// that rises and falls with the closing cue. Everything is synthesised with the Web Audio
// API, so the app ships no audio file and makes no network request.

import { CUE_SECONDS, SESSION_SECONDS, VOLUME_END, VOLUME_START } from './config.js';

export function createAudio() {
  let context = null;
  let pad = null;
  let breath = null;
  let master = null;

  function ensure() {
    if (context) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    context = new Ctx();
    master = context.createGain();
    master.gain.value = 0;
    master.connect(context.destination);
  }

  /** Start the pad: two detuned sines through a low-pass filter, very quiet. */
  function startPad() {
    ensure();
    if (pad) return;
    pad = context.createGain();
    pad.gain.value = VOLUME_START;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 620;
    pad.connect(filter);
    filter.connect(master);
    for (const freq of [110, 110.6, 165, 220]) {
      const osc = context.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const gain = context.createGain();
      gain.gain.value = 0.25;
      osc.connect(gain);
      gain.connect(pad);
      osc.start();
    }
  }

  /** The master volume for a session progress and cue phase. */
  function setVolume(progress, cuePhase) {
    if (!master) return;
    const faded = VOLUME_START + (VOLUME_END - VOLUME_START) * progress;
    const cueGain = cuePhase > 0 ? 0.04 * Math.sin(cuePhase * Math.PI) : 0;
    master.gain.value = Math.max(0, faded + cueGain);
  }

  return {
    startPad,
    setVolume,
    /** A short soft tone when a petal settles. */
    chime() {
      ensure();
      const osc = context.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = 660;
      const gain = context.createGain();
      gain.gain.value = 0.05;
      osc.connect(gain);
      gain.connect(master);
      osc.start();
      osc.stop(context.currentTime + 0.4);
    },
    resume() {
      ensure();
      if (context.state === 'suspended') context.resume();
    },
  };
}
