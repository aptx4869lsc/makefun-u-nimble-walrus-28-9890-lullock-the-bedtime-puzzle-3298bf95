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
export const PETAL_COUNT = 8;

/** The session's length in seconds: the dimming and the quieting run across it. */
export const SESSION_SECONDS = 150;

/** The breathing cue's length in seconds: four slow breaths in and out. */
export const BREATH_SECONDS = 24;

/** The light's brightness at the session's start and end, 0 to 1. */
export const LIGHT_START = 1;
export const LIGHT_END = 0.22;

/** The sound's volume at the session's start and end, 0 to 1. */
export const VOLUME_START = 0.5;
export const VOLUME_END = 0.06;

export const PALETTE = {
  backdrop: '#10131a',
  sky: '#1b2130',
  ring: '#3b4a63',
  notch: '#5d7196',
  petal: '#8fb3d9',
  petalSettled: '#c9dcef',
  glow: '#e8d9b0',
  text: '#eef1f5',
  muted: '#8b93a3',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
