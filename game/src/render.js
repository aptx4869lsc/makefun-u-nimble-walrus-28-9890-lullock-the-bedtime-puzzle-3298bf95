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
  let offsetX = 0;
  let offsetY = 0;

  function resize() {
    const ratio = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
    scale = ratio;
    offsetX = (window.innerWidth - FIELD.width * ratio) / 2;
    offsetY = (window.innerHeight - FIELD.height * ratio) / 2;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  window.addEventListener('resize', resize);
  resize();

  /** Paint the whole frame for a screen. */
  function paint(screen, world, cuePhase) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
    ctx.fillStyle = PALETTE.field;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);

    if (screen === SCREEN_TITLE) paintTitle();
    else if (screen === SCREEN_PLAY) paintPlay(world);
    else if (screen === SCREEN_PAUSED) { paintPlay(world); paintPaused(); }
    else if (screen === SCREEN_CLOSED) paintClosed(cuePhase);
  }

  function paintTitle() {
    ctx.fillStyle = PALETTE.text;
    ctx.font = `${FONT.title}px ${FONT.family}`;
    ctx.textAlign = 'center';
    ctx.fillText('Lullock', FIELD.width / 2, FIELD.height / 2 - 20);
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = `${FONT.hint}px ${FONT.family}`;
    ctx.fillText('a slow puzzle to wind down to', FIELD.width / 2, FIELD.height / 2 + 24);
    ctx.fillText('press space to begin', FIELD.width / 2, FIELD.height / 2 + 56);
  }

  function paintPlay(world) {
    const light = LIGHT_START + (LIGHT_END - LIGHT_START) * world.progress();
    const cx = FIELD.width / 2;
    const cy = FIELD.height / 2;

    ctx.save();
    ctx.globalAlpha = light;
    ctx.strokeStyle = PALETTE.ring;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, RING_RADIUS, 0, Math.PI * 2);
    ctx.stroke();

    for (let index = 0; index < world.petals.length; index += 1) {
      const petal = world.petals[index];
      const angle = world.ring + petal.angle;
      const px = cx + Math.cos(angle) * RING_RADIUS;
      const py = cy + Math.sin(angle) * RING_RADIUS;
      ctx.fillStyle = petal.settled ? PALETTE.petalSettled : PALETTE.petal;
      ctx.beginPath();
      ctx.arc(px, py, 14, 0, Math.PI * 2);
      ctx.fill();

      const tx = cx + Math.cos(petal.target) * RING_RADIUS;
      const ty = cy + Math.sin(petal.target) * RING_RADIUS;
      ctx.strokeStyle = PALETTE.notch;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(tx, ty, 10, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function paintPaused() {
    ctx.fillStyle = 'rgba(16,19,26,0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `${FONT.title}px ${FONT.family}`;
    ctx.textAlign = 'center';
    ctx.fillText('paused', FIELD.width / 2, FIELD.height / 2);
  }

  function paintClosed(cuePhase) {
    const cx = FIELD.width / 2;
    const cy = FIELD.height / 2;
    const radius = 60 + cuePhase * 160;
    ctx.strokeStyle = PALETTE.cue;
    ctx.lineWidth = 4;
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = PALETTE.text;
    ctx.font = `${FONT.hint}px ${FONT.family}`;
    ctx.textAlign = 'center';
    ctx.fillText('breathe out', cx, cy + 4);
  }

  return { paint, resize };
}
