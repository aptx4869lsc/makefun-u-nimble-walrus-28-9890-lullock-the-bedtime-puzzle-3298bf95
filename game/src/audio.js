// The session's quiet sound: a soft pad that fades out as the session goes, and a breath tone
// that rises and falls with the closing cue. Everything is synthesised with the Web Audio
// API, so the app ships no audio file and makes no network request.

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
  }

  /** Start the pad: two detuned sine tones a fifth apart, very quiet. */
  function startPad() {
    ensure();
    if (!context || pad) return;
    pad = context.createGain();
    pad.gain.value = 0.5;
    pad.connect(master);
    for (const freq of [196, 293.66]) {
      const osc = context.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const gain = context.createGain();
      gain.gain.value = 0.5;
      osc.connect(gain);
      gain.connect(pad);
      osc.start();
    }
  }

  /** Start the breath tone: one sine that the cue's envelope shapes. */
  function startBreath() {
    ensure();
    if (!context || breath) return;
    breath = context.createGain();
    breath.gain.value = 0;
    breath.connect(master);
    const osc = context.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 174.61;
    const gain = context.createGain();
    gain.gain.value = 0.6;
    osc.connect(gain);
    gain.connect(breath);
    osc.start();
  }

  return {
    /** Open the audio context and start the pad; call from a user gesture. */
    begin() {
      ensure();
      if (context && context.state === 'suspended') context.resume();
      startPad();
    },
    /** Set the master volume, 0 to 1. */
    setVolume(value) {
      if (master) master.gain.value = value;
    },
    /** Shape the breath tone for the cue: `phase` is 0 to 1 across the cue. */
    setBreath(phase) {
      ensure();
      startBreath();
      if (!breath) return;
      const wave = 0.5 - 0.5 * Math.cos(phase * Math.PI * 2);
      breath.gain.value = wave * 0.5;
    },
    /** Silence everything and close the context. */
    stop() {
      if (!context) return;
      for (const node of [pad, breath]) {
        if (node) node.disconnect();
      }
      pad = null;
      breath = null;
      context.close();
      context = null;
    },
  };
}
