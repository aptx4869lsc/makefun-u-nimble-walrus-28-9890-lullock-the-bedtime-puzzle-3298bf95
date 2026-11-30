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
const RING_CENTRE = { x: FIELD.width / 2, y: FIELD.height / 2 };

/**
 * Create a renderer bound to one canvas.
 * @param {HTMLCanvasElement} canvas
 */
export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;

  /** Fit the logical playfield to the window, keeping its aspect. */
  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    offsetX = (canvas.width - FIELD.width * scale) / 2;
    offsetY = (canvas.height - FIELD.height * scale) / 2;
  }

  /** Apply the fit and the dim level, so every draw call lands in the right place. */
  function begin(light) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
    ctx.globalAlpha = light;
  }

  /** Draw the ring, its notches and its petals. */
  function drawRing(world) {
    const { rotation, cue } = world.state;
    ctx.strokeStyle = PALETTE.ring;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(RING_CENTRE.x, RING_CENTRE.y, RING_RADIUS, 0, Math.PI * 2);
    ctx.stroke();

    for (let index = 0; index < 12; index += 1) {
      const angle = index * (Math.PI * 2 / 12) + rotation;
      const petal = world.state.petals ? world.state.petals[index] : null;
      const settled = petal ? petal.settled : false;
      const offset = petal ? petal.offset : 0;
      const petalAngle = angle + offset;
      const x = RING_CENTRE.x + Math.cos(petalAngle) * RING_RADIUS;
      const y = RING_CENTRE.y + Math.sin(petalAngle) * RING_RADIUS;
      ctx.fillStyle = settled ? PALETTE.petalSettled : PALETTE.petal;
      ctx.beginPath();
      ctx.arc(x, y, settled ? 9 : 7, 0, Math.PI * 2);
      ctx.fill();
      // The notch the petal must sit in.
      const nx = RING_CENTRE.x + Math.cos(angle) * RING_RADIUS;
      const ny = RING_CENTRE.y + Math.sin(angle) * RING_RADIUS;
      ctx.strokeStyle = PALETTE.notch;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(nx, ny, 5, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  /** The closing cue: a slow expanding ring the player breathes with. */
  function drawCue(cue) {
    if (cue <= 0) return;
    const radius = 60 + cue * 160;
    const alpha = Math.sin(cue * Math.PI);
    ctx.strokeStyle = PALETTE.cue;
    ctx.globalAlpha = alpha * 0.8;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(RING_CENTRE.x, RING_CENTRE.y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function text(value, x, y, colour, size) {
    ctx.fillStyle = colour;
    ctx.font = (size || 16) + 'px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(value, x, y);
  }

  /**
   * Paint one screen.
   * @param {string} screen one of the SCREEN_* values
   * @param {object} world the world's state
   * @param {number} light the current light level, 0..1
   */
  function paint(screen, world, light) {
    begin(light);
    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);

    if (screen === SCREEN_TITLE) {
      text('Lullock', FIELD.width / 2, FIELD.height / 2 - 40, PALETTE.text, 44);
      text('turn the ring, settle the petals, breathe out', FIELD.width / 2, FIELD.height / 2 + 20, PALETTE.textDim, 16);
      text('press space or click to begin', FIELD.width / 2, FIELD.height / 2 + 60, PALETTE.textDim, 16);
      return;
    }

    drawRing(world);
    if (screen === SCREEN_PLAY) {
      text(world.state.settledCount + ' of 12 petals settled', FIELD.width / 2, FIELD.height - 60, PALETTE.textDim, 16);
    }
    if (screen === SCREEN_PAUSED) {
      text('paused', FIELD.width / 2, FIELD.height - 60, PALETTE.textDim, 16);
    }
    if (world.state.cue > 0) drawCue(world.state.cue);
    if (screen === SCREEN_CLOSED) {
      text('goodnight', FIELD.width / 2, FIELD.height / 2 + 120, PALETTE.text, 28);
    }
  }

  return { resize, paint };
}
