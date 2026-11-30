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
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    context = new AudioCtx();
    master = context.createGain();
    master.gain.value = 0;
    master.connect(context.destination);

    // Two detuned sines a fifth apart, through a low gain: a soft pad, never a beep.
    pad = context.createGain();
    pad.gain.value = 0;
    const low = context.createOscillator();
    low.type = 'sine';
    low.frequency.value = 110;
    const high = context.createOscillator();
    high.type = 'sine';
    high.frequency.value = 164.8;
    const padGain = context.createGain();
    padGain.gain.value = 0.16;
    low.connect(padGain);
    high.connect(padGain);
    padGain.connect(pad);
    pad.connect(master);
    low.start();
    high.start();

    // The breath tone: one sine whose gain follows the cue's slow in-and-out.
    breath = context.createGain();
    breath.gain.value = 0;
    const tone = context.createOscillator();
    tone.type = 'sine';
    tone.frequency.value = 220;
    const toneGain = context.createGain();
    toneGain.gain.value = 0.05;
    tone.connect(toneGain);
    toneGain.connect(breath);
    breath.connect(master);
    tone.start();
  }

  function resume() {
    ensure();
    if (context && context.state === 'suspended') context.resume();
  }

  // The pad's volume follows the session's progress, from VOLUME_START down to VOLUME_END.
  function setSession(progress) {
    ensure();
    if (!pad) return;
    const volume = VOLUME_START + (VOLUME_END - VOLUME_START) * progress;
    pad.gain.setTargetAtTime(volume, context.currentTime, 1.2);
  }

  // The breath tone follows a slow sine: in for CUE_SECONDS/2, out for the rest.
  function setCue(progress) {
    ensure();
    if (!breath) return;
    const wave = 0.5 - 0.5 * Math.cos(progress * Math.PI * 2);
    breath.gain.setTargetAtTime(wave, context.currentTime, 0.4);
  }

  function fadeOut() {
    ensure();
    if (!master) return;
    master.gain.setTargetAtTime(0, context.currentTime, 1.5);
  }

  return { resume, setSession, setCue, fadeOut };
}
