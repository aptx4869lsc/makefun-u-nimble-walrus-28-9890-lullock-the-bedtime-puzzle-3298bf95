// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The ring's gentle turn speed, in degrees per second, while the player holds a key. */
export const TURN_SPEED = 26;

/** How far a petal may sit from its notch before it counts as settled. */
export const SETTLE_TOLERANCE = 0.055;

/** How many petals the ring carries. */
export const PETAL_COUNT = 12;

/** How long a full session runs, in seconds, before the closing cue. */
export const SESSION_SECONDS = 150;

/** How long the closing breathing cue lasts, in seconds. */
export const CUE_SECONDS = 12;

/** Light level at the session's start and end: the scene dims from one to the other. */
export const LIGHT_START = 1.0;
export const LIGHT_END = 0.22;

/** Sound level at the session's start and end: the pad quiets from one to the other. */
export const VOLUME_START = 0.5;
export const VOLUME_END = 0.06;

/** The palette: a calm low-contrast set that stays readable as it darkens. */
export const PALETTE = {
  backdrop: '#10131a',
  field: '#1b2130',
  ring: '#3c4a63',
  petal: '#8fa8c8',
  petalSettled: '#c9b8a0',
  notch: '#2a3550',
  text: '#dfe6f2',
  textDim: '#8b97ab',
  cue: '#a9c4dd',
};

/** The one font the renderer uses, in the system's own stack. */
export const FONT = '16px system-ui, -apple-system, "Segoe UI", sans-serif';
