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
    if (!Ctx) return;
    context = new Ctx();
    master = context.createGain();
    master.gain.value = 0;
    master.connect(context.destination);

    pad = context.createGain();
    pad.gain.value = 0.35;
    pad.connect(master);
    for (const freq of [110, 165, 220]) {
      const osc = context.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const gain = context.createGain();
      gain.gain.value = 0.25;
      osc.connect(gain);
      gain.connect(pad);
      osc.start();
    }

    breath = context.createOscillator();
    breath.type = 'sine';
    breath.frequency.value = 220;
    const breathGain = context.createGain();
    breathGain.gain.value = 0;
    breath.connect(breathGain);
    breathGain.connect(master);
    breath.start();
  }

  return {
    unlock() {
      ensure();
      if (context && context.state === 'suspended') context.resume();
    },
    setVolume(v) {
      if (!master) return;
      master.gain.setTargetAtTime(v, context.currentTime, 0.4);
    },
    setBreath(amount) {
      if (!breath) return;
      breath.frequency.setTargetAtTime(180 + amount * 80, context.currentTime, 0.3);
    },
  };
}
