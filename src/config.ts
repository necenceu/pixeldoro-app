import type { PomodoroConfig, RGBA } from './types.ts';

export const TILE_SIZE = 16;
export const CANVAS_SIZE = 512;
export const GRID_SIZE = 32;
export const FRAME_SIZE = 32;
export const CHARACTER_SHEET_COLS = 56;
export const CHARACTER_SHEET_ROWS = 41;

export const WALK_SPEED = 64;
export const TARGET_FPS = 12;
export const FRAME_INTERVAL = 1000 / TARGET_FPS;

export const LIGHTING_LERP_DURATION = 4000;

export const DEFAULT_CONFIG: PomodoroConfig = {
  workDuration: 25 * 60,
  shortBreakDuration: 5 * 60,
  longBreakDuration: 15 * 60,
  cyclesBeforeLong: 4,
  autoStart: false,
  soundEnabled: true,
  tickSoundEnabled: false,
  notificationsEnabled: true,
};

export const PHASE_LIGHTING: Record<string, RGBA> = {
  work: { r: 255, g: 228, b: 181, a: 0.08 },
  shortBreak: { r: 255, g: 160, b: 80, a: 0.12 },
  longBreak: { r: 45, g: 43, b: 85, a: 0.25 },
};

// Positions in canvas coordinates (room drawn at offset -48, 42)
export const DESK_POSITION = { x: 340, y: 296 };
export const WINDOW_POSITION = { x: 172, y: 100 };
export const BED_POSITION = { x: 420, y: 122 };
