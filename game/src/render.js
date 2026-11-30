// Drawing only: the world's state and the current screen in, pixels out. The 1280x720 playfield
// is scaled to fit the window and centred, the margin filled with the backdrop colour. Flat
// shapes and canvas text. The scene dims as the session goes: the light falls from LIGHT_START to
// LIGHT_END, and the closing cue draws a slow expanding ring the player breathes with.
import { CUE_SECONDS, FIELD, FONT, LIGHT_END, LIGHT_START, PALETTE } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_CLOSED = 'closed';

const RING_RADIUS = 220;

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let scale = 1;

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
  }

  function applyLight(light) {
    // Dim the whole scene by drawing a translucent backdrop over it: no sudden jump, just a slow
    // fall from LIGHT_START to LIGHT_END as the session goes.
    ctx.fillStyle = PALETTE.backdrop;
    ctx.globalAlpha = 1 - light;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = 1;
  }

  function drawRing(state) {
    const cx = FIELD.width / 2;
    const cy = FIELD.height / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.translate(-cx, -cy);

    // The ring the player turns.
    ctx.strokeStyle = PALETTE.ring;
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.arc(cx, cy, RING_RADIUS, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // The petals round the ring, and the notches they settle into.
    for (const petal of state.petals) {
      const angle = (petal.angle + state.ringAngle / 360) * Math.PI * 2;
      const px = cx + Math.cos(angle) * RING_RADIUS;
      const py = cy + Math.sin(angle) * RING_RADIUS;
      ctx.fillStyle = petal.settled ? PALETTE.petalSettled : PALETTE.petal;
      ctx.globalAlpha = petal.settled ? 0.9 : 0.55;
      ctx.beginPath();
      ctx.arc(px, py, 14, 0, Math.PI * 2);
      ctx.fill();

      const notchAngle = petal.angle * Math.PI * 2;
      const nx = cx + Math.cos(notchAngle) * RING_RADIUS;
      const ny = cy + Math.sin(notchAngle) * RING_RADIUS;
      ctx.strokeStyle = PALETTE.notch;
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.8;
      ctx.beginPath();
      ctx.arc(nx, ny, 18, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function drawWords(lines, light) {
    ctx.save();
    ctx.scale(scale, scale);
    ctx.font = FONT;
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.globalAlpha = light;
    let y = FIELD.height / 2 - lines.length * 22;
    for (const line of lines) {
      ctx.fillText(line, FIELD.width / 2, y);
      y += 34;
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawCue(state) {
    // The closing breathing cue: a ring that expands and contracts, paced to slow breaths.
    const progress = Math.min(1, state.cueTime / CUE_SECONDS);
    const wave = 0.5 - 0.5 * Math.cos(progress * Math.PI * 2);
    const radius = RING_RADIUS * (0.7 + 0.3 * wave);
    const cx = FIELD.width / 2;
    const cy = FIELD.height / 2;
    ctx.save();
    ctx.scale(scale, scale);
    ctx.strokeStyle = PALETTE.cue;
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.4 + 0.4 * wave;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function paint(state, light) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawRing(state);

    if (state.screen === SCREEN_TITLE) {
      drawWords(['Lullock', 'turn the ring, settle the petals, wind down'], light);
    } else if (state.screen === SCREEN_PLAY) {
      drawWords([`${state.settledCount} of ${state.petals.length} settled`], light);
    } else if (state.screen === SCREEN_PAUSED) {
      drawWords(['paused'], light);
    } else if (state.screen === SCREEN_CLOSED) {
      drawCue(state);
      drawWords(['breathe'], light);
    }

    applyLight(light);
  }

  return { paint, resize };
}
