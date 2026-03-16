import { CharacterAnimation } from '../../types.ts';
import type { AnimationDef } from '../../types.ts';

/**
 * Animation definitions referencing (row, col) positions in the
 * Premade_Character_32x32_01.png sprite sheet (56 cols × 41 rows).
 *
 * Idle anims use 2 frames across rows 0–1 (breathing alternation).
 * Walk anims span rows 2–3 with 6-frame loops per direction.
 * Sitting/emote/sleep anims are documented in SPEC.md §4.2.
 */
export const ANIMATIONS: Record<CharacterAnimation, AnimationDef> = {
  [CharacterAnimation.IDLE_FRONT]: { row: 0, startCol: 3, frameCount: 2, fps: 2 },
  [CharacterAnimation.IDLE_LEFT]:  { row: 0, startCol: 0, frameCount: 2, fps: 2 },
  [CharacterAnimation.IDLE_RIGHT]: { row: 0, startCol: 1, frameCount: 2, fps: 2 },
  [CharacterAnimation.IDLE_BACK]:  { row: 0, startCol: 2, frameCount: 2, fps: 2 },

  [CharacterAnimation.WALK_LEFT]:  { row: 2, startCol: 0, frameCount: 6, fps: 6 },
  [CharacterAnimation.WALK_DOWN]:  { row: 2, startCol: 6, frameCount: 6, fps: 6 },
  [CharacterAnimation.WALK_UP]:    { row: 2, startCol: 12, frameCount: 6, fps: 6 },
  [CharacterAnimation.WALK_RIGHT]: { row: 2, startCol: 18, frameCount: 6, fps: 6 },

  [CharacterAnimation.SIT_IDLE]:   { row: 8, startCol: 0, frameCount: 12, fps: 5 },
  [CharacterAnimation.SIT_TYPING]: { row: 10, startCol: 0, frameCount: 12, fps: 5 },
  [CharacterAnimation.READING]:    { row: 34, startCol: 0, frameCount: 12, fps: 4 },

  [CharacterAnimation.STANDING_EMOTE]: { row: 12, startCol: 0, frameCount: 12, fps: 5, loopStart: 4 },

  [CharacterAnimation.SLEEP_HEAD]:   { row: 6, startCol: 0, frameCount: 6, fps: 3 },
  [CharacterAnimation.SLEEP_IN_BED]: { row: 6, startCol: 8, frameCount: 2, fps: 2, twoRowComposite: true },
};
