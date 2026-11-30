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

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let scale = 1;

  function resize() {
    const ratio = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    scale = ratio;
  }

  function drawScene(world, screen, light) {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    const cx = FIELD.width / 2;
    const cy = FIELD.height / 2;
    for (const petal of world.state.petals) {
      const angle = world.state.ring + petal.angle;
      const x = cx + Math.cos(angle) * RING_RADIUS;
      const y = cy + Math.sin(angle) * RING_RADIUS;
      ctx.beginPath();
      ctx.arc(x, y, 18, 0, Math.PI * 2);
      ctx.fillStyle = petal.settled ? PALETTE.petalSettled : PALETTE.petal;
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, RING_RADIUS, 0, Math.PI * 2);
    ctx.strokeStyle = PALETTE.ring;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.textAlign = 'center';
    ctx.fillText(`${world.state.settledCount} / ${world.state.petals.length}`, cx, cy);
  }

  function drawBreath(phase) {
    const cx = FIELD.width / 2;
    const cy = FIELD.height / 2;
    const radius = 60 + 120 * (0.5 + 0.5 * Math.sin(phase * Math.PI * 2));
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = PALETTE.breath;
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  function drawTitle() {
    ctx.fillStyle = PALETTE.text;
    ctx.font = '40px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Lullock', FIELD.width / 2, FIELD.height / 2 - 20);
    ctx.font = FONT;
    ctx.fillStyle = PALETTE.textDim;
    ctx.fillText('press space to begin', FIELD.width / 2, FIELD.height / 2 + 24);
  }

  function drawPaused() {
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.textAlign = 'center';
    ctx.fillText('paused', FIELD.width / 2, FIELD.height / 2);
  }

  function drawClosed() {
    ctx.fillStyle = PALETTE.text;
    ctx.font = FONT;
    ctx.textAlign = 'center';
    ctx.fillText('breathe slowly. goodnight.', FIELD.width / 2, FIELD.height / 2 + 120);
  }

  function paint(world, screen, light, breathPhase) {
    drawScene(world, screen, light);
    if (screen === SCREEN_TITLE) drawTitle();
    if (screen === SCREEN_PAUSED) drawPaused();
    if (screen === SCREEN_CLOSED) {
      drawBreath(breathPhase);
      drawClosed();
    }
  }

  return { resize, paint };
}
