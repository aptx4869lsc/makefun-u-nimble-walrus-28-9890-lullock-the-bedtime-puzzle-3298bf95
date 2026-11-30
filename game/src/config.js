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

/** Seconds from the first turn to the last petal's settling, at the default pace. */
export const SESSION_SECONDS = 150;

/** Light and volume at the session's start and end; both fall smoothly between. */
export const LIGHT_START = 1.0;
export const LIGHT_END = 0.22;
export const VOLUME_START = 0.5;
export const VOLUME_END = 0.06;

/** The closing breathing cue's length, in seconds: four slow breaths. */
export const BREATH_SECONDS = 24;

/** Colours: a calm low-contrast palette that stays readable as it darkens. */
export const PALETTE = {
  backdrop: '#10131a',
  field: '#1b2130',
  ring: '#3c4a63',
  petal: '#8fa3c8',
  petalSettled: '#c9b8a8',
  notch: '#2a3346',
  text: '#aeb9cc',
  textDim: '#6d7890',
  breath: '#9fb2d6',
};

/** Canvas font stack; no web font is loaded, so the app stays offline. */
export const FONT = '16px system-ui, sans-serif';
