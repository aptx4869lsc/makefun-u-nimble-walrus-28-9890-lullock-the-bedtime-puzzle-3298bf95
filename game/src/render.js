// Drawing only: the world's state and the current screen in, pixels out. The 1280x720 playfield
// is scaled to fit the window and centred, the margin filled with the backdrop colour. Flat
// shapes and canvas text. The scene dims as the session goes: the light falls from LIGHT_START to
// LIGHT_END, and the closing cue draws a slow expanding ring the player breathes with.
import { FIELD, FONT, LIGHT_END, LIGHT_START, PALETTE } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_CLOSED = 'closed';

const RING_RADIUS = 220;
const PETAL_SIZE = 26;

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align) {
    if (!fonts.has(size)) fonts.set(size, `${size}px ${FONT}`);
    context.font = fonts.get(size);
    context.fillStyle = color;
    context.textAlign = align;
    context.fillText(value, x, y);
  }

  /** Blend a colour toward the backdrop by `dim`, 0 (full light) to 1 (fully dimmed). */
  function dim(color, dim) {
    const parts = color.match(/\w\w/g).map((part) => parseInt(part, 16));
    const backdrop = [0x10, 0x13, 0x1a];
    const mixed = parts.map((part, index) => Math.round(part * (1 - dim) + backdrop[index] * dim));
    return `rgb(${mixed.join(',')})`;
  }

  function drawRing(state, dimAmount) {
    const centreX = FIELD.width / 2;
    const centreY = FIELD.height / 2;
    context.strokeStyle = dim(PALETTE.ring, dimAmount);
    context.lineWidth = 4;
    context.beginPath();
    context.arc(centreX, centreY, RING_RADIUS, 0, Math.PI * 2);
    context.stroke();

    for (const petal of state.petals) {
      const angle = petal.angle + state.rotation;
      const x = centreX + Math.cos(angle) * RING_RADIUS;
      const y = centreY + Math.sin(angle) * RING_RADIUS;
      context.fillStyle = petal.settled ? dim(PALETTE.petalSettled, dimAmount) : dim(PALETTE.petal, dimAmount);
      context.beginPath();
      context.arc(x, y, PETAL_SIZE, 0, Math.PI * 2);
      context.fill();
    }
  }

  function drawCue(state) {
    const centreX = FIELD.width / 2;
    const centreY = FIELD.height / 2;
    const radius = RING_RADIUS + 40 + state.breathPhase * 120;
    context.strokeStyle = PALETTE.glow;
    context.globalAlpha = 0.6 * (1 - state.breathPhase);
    context.lineWidth = 3;
    context.beginPath();
    context.arc(centreX, centreY, radius, 0, Math.PI * 2);
    context.stroke();
    context.globalAlpha = 1;
  }

  function drawHud(state, dimAmount) {
    context.textBaseline = 'top';
    text(`${state.settledCount} / ${state.petals.length}`, 24, 20, 28, dim(PALETTE.text, dimAmount), 'left');
  }

  /** Paint one frame: the field, then the HUD or a panel for the screen the game is on. */
  function draw(state, screen, dimAmount) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawRing(state, dimAmount);
    if (screen === SCREEN_CLOSED) drawCue(state);
    if (screen === SCREEN_TITLE) {
      text('Lullock', FIELD.width / 2, 120, 56, PALETTE.text, 'center');
      text('Turn the ring until every petal settles.', FIELD.width / 2, 170, 24, PALETTE.muted, 'center');
      text('Press Space or click to begin', FIELD.width / 2, FIELD.height - 80, 24, PALETTE.glow, 'center');
      return;
    }
    drawHud(state, dimAmount);
    if (screen === SCREEN_PAUSED) {
      text('Paused', FIELD.width / 2, FIELD.height / 2, 48, PALETTE.text, 'center');
      text('Press P to resume', FIELD.width / 2, FIELD.height / 2 + 50, 24, PALETTE.muted, 'center');
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}
