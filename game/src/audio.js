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
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    context = new AudioCtx();
    master = context.createGain();
    master.gain.value = 0.0001;
    master.connect(context.destination);
  }

  function startPad() {
    ensure();
    if (!context || pad) return;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = 'sine';
    osc.frequency.value = 110;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(master);
    osc.start();
    pad = { osc, gain };
  }

  function setVolume(value) {
    if (!master) return;
    master.gain.setTargetAtTime(Math.max(0.0001, value), context.currentTime, 1.2);
  }

  function startBreath() {
    ensure();
    if (!context || breath) return;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = 'sine';
    osc.frequency.value = 220;
    gain.gain.value = 0.0001;
    osc.connect(gain);
    gain.connect(master);
    osc.start();
    breath = { osc, gain };
  }

  function updateBreath(phase) {
    if (!breath) return;
    const wave = Math.sin(phase * Math.PI * 2);
    breath.gain.gain.setTargetAtTime(0.02 + 0.02 * wave, context.currentTime, 0.4);
    breath.osc.frequency.setTargetAtTime(196 + 24 * wave, context.currentTime, 0.4);
  }

  function stop() {
    for (const node of [pad, breath]) {
      if (!node) continue;
      try {
        node.osc.stop();
      } catch (err) {
        void err;
      }
    }
    pad = null;
    breath = null;
  }

  return { startPad, setVolume, startBreath, updateBreath, stop };
}
