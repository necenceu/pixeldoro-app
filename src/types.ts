export enum Phase {
  WORK,
  SHORT_BREAK,
  LONG_BREAK,
}

export enum CharacterAnimation {
  IDLE_FRONT,
  IDLE_LEFT,
  IDLE_RIGHT,
  IDLE_BACK,
  WALK_LEFT,
  WALK_RIGHT,
  WALK_UP,
  WALK_DOWN,
  SIT_IDLE,
  SIT_TYPING,
  READING,
  STANDING_EMOTE,
  SLEEP_HEAD,
  SLEEP_IN_BED,
}

export type WorkAnimation = CharacterAnimation.SIT_TYPING | CharacterAnimation.READING;

export interface PomodoroConfig {
  workDuration: number;
  shortBreakDuration: number;
  longBreakDuration: number;
  cyclesBeforeLong: number;
  autoStart: boolean;
  soundEnabled: boolean;
  tickSoundEnabled: boolean;
  notificationsEnabled: boolean;
}

export interface GameState {
  phase: Phase;
  currentCycle: number;
  timeRemaining: number;
  isRunning: boolean;
  currentAnimation: CharacterAnimation;
  currentWorkAnimation: WorkAnimation;
  transitioning: boolean;
  characterPosition: { x: number; y: number };
}

export interface AnimationDef {
  row: number;
  startCol: number;
  frameCount: number;
  fps: number;
  loopStart?: number;
  twoRowComposite?: boolean;
}

export interface TileRef {
  sheetX: number;
  sheetY: number;
}

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface RGBA extends RGB {
  a: number;
}
