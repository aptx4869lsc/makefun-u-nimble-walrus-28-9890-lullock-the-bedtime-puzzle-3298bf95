// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The ring's gentle turn speed, in degrees per second, while the player holds a key. */
export const TURN_SPEED = 26;

/** How far a petal may sit from its notch before it counts as settled. */
export const SETTLE_TOLERANCE = 0.16;

/** How many petals the ring carries. */
export const PETAL_COUNT = 12;

/** One session's length in seconds: the light and sound fade across it. */
export const SESSION_SECONDS = 150;

/** The closing breathing cue's length in seconds. */
export const CUE_SECONDS = 12;

/** Light level at the session's start and end, as a 0..1 multiplier on the palette. */
export const LIGHT_START = 1.0;
export const LIGHT_END = 0.22;

/** Sound level at the session's start and end, as a 0..1 multiplier on the pad. */
export const VOLUME_START = 0.5;
export const VOLUME_END = 0.04;

/** The palette: a calm low-contrast set that stays readable as it darkens. */
export const PALETTE = {
  backdrop: '#10131a',
  field: '#1b2230',
  ring: '#3d4a63',
  petal: '#8fa3c8',
  petalSettled: '#c9d8f0',
  notch: '#5b6b8c',
  text: '#dfe7f5',
  textDim: '#8b98ad',
  cue: '#a8c4e8',
};

/** The one font the app uses, drawn from the platform so no font file is fetched. */
export const FONT = '16px "Segoe UI", system-ui, sans-serif';
