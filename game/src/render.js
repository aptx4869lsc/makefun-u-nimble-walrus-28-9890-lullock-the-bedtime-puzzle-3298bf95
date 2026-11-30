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

  function scale() {
    const sx = window.innerWidth / FIELD.width;
    const sy = window.innerHeight / FIELD.height;
    const s = Math.min(sx, sy);
    return { s, ox: (window.innerWidth - FIELD.width * s) / 2, oy: (window.innerHeight - FIELD.height * s) / 2 };
  }

  function clear() {
    const { s, ox, oy } = scale();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(s, 0, 0, s, ox, oy);
  }

  function drawTitle() {
    ctx.fillStyle = PALETTE.text;
    ctx.font = `48px ${FONT.slice(3)}`;
    ctx.textAlign = 'center';
    ctx.fillText('Lullock', FIELD.width / 2, FIELD.height / 2 - 40);
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = FONT;
    ctx.fillText('turn the ring, settle the petals, breathe out', FIELD.width / 2, FIELD.height / 2 + 20);
    ctx.fillText('press Space to begin', FIELD.width / 2, FIELD.height / 2 + 60);
  }

  function drawPlay(world, light) {
    const cx = FIELD.width / 2;
    const cy = FIELD.height / 2;
    ctx.globalAlpha = 0.4 + light * 0.6;
    ctx.fillStyle = PALETTE.field;
    ctx.beginPath();
    ctx.arc(cx, cy, RING_RADIUS + 90, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.strokeStyle = PALETTE.ring;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, RING_RADIUS, 0, Math.PI * 2);
    ctx.stroke();

    for (const petal of world.petals) {
      const angle = petal.angle + world.ringAngle;
      const px = cx + Math.cos(angle) * RING_RADIUS;
      const py = cy + Math.sin(angle) * RING_RADIUS;
      ctx.fillStyle = petal.settled ? PALETTE.petalSettled : PALETTE.petal;
      ctx.beginPath();
      ctx.arc(px, py, 14, 0, Math.PI * 2);
      ctx.fill();
      const nx = cx + Math.cos(petal.notch) * RING_RADIUS;
      const ny = cy + Math.sin(petal.notch) * RING_RADIUS;
      ctx.strokeStyle = PALETTE.notch;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(nx - 6, ny);
      ctx.lineTo(nx + 6, ny);
      ctx.stroke();
    }

    ctx.fillStyle = PALETTE.textDim;
    ctx.font = FONT;
    ctx.textAlign = 'center';
    ctx.fillText(`${world.settledCount} of ${world.petals.length} settled`, cx, cy);
  }

  function drawCue(world) {
    const cx = FIELD.width / 2;
    const cy = FIELD.height / 2;
    const t = Math.min(1, world.cueTime / CUE_SECONDS);
    const radius = 60 + t * 160;
    ctx.strokeStyle = PALETTE.cue;
    ctx.lineWidth = 4;
    ctx.globalAlpha = 0.8 - t * 0.5;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = PALETTE.cue;
    ctx.font = FONT;
    ctx.textAlign = 'center';
    ctx.fillText('breathe in, breathe out', cx, cy + 220);
  }

  function drawPaused() {
    ctx.fillStyle = PALETTE.text;
    ctx.font = `32px ${FONT.slice(3)}`;
    ctx.textAlign = 'center';
    ctx.fillText('paused', FIELD.width / 2, FIELD.height / 2);
  }

  return {
    draw(screen, world, light) {
      clear();
      if (screen === SCREEN_TITLE) drawTitle();
      else if (screen === SCREEN_PLAY) drawPlay(world, light);
      else if (screen === SCREEN_PAUSED) drawPaused();
      else if (screen === SCREEN_CLOSED) {
        drawPlay(world, LIGHT_END);
        drawCue(world);
      }
    },
  };
}
