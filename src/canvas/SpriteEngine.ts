import { FRAME_SIZE } from '../config.ts';
import { CharacterAnimation } from '../types.ts';
import type { AnimationDef } from '../types.ts';
import type { AssetLoader } from './AssetLoader.ts';
import { ANIMATIONS } from './data/spriteFrames.ts';

export class SpriteEngine {
  private _ctx: CanvasRenderingContext2D;
  private _sheet: HTMLImageElement;
  private _animation: CharacterAnimation = CharacterAnimation.IDLE_FRONT;
  private _elapsed = 0;
  private _x: number;
  private _y: number;

  constructor(ctx: CanvasRenderingContext2D, assets: AssetLoader, x: number, y: number) {
    this._ctx = ctx;
    this._sheet = assets.get('character');
    this._x = x;
    this._y = y;
  }

  get x(): number { return this._x; }
  set x(v: number) { this._x = v; }

  get y(): number { return this._y; }
  set y(v: number) { this._y = v; }

  get animation(): CharacterAnimation { return this._animation; }

  setAnimation(anim: CharacterAnimation): void {
    if (this._animation === anim) return;
    this._animation = anim;
    this._elapsed = 0;
  }

  update(dt: number): void {
    this._elapsed += dt;
  }

  draw(): void {
    const def = ANIMATIONS[this._animation];
    const frameIndex = this._computeFrame(def);

    if (def.twoRowComposite) {
      this._drawFrame(def.row, def.startCol + frameIndex, this._x, this._y);
      this._drawFrame(def.row + 1, def.startCol + frameIndex, this._x, this._y + FRAME_SIZE);
    } else if (this._isIdle(this._animation)) {
      this._drawIdleFrame(def, frameIndex);
    } else {
      this._drawFrame(def.row, def.startCol + frameIndex, this._x, this._y);
    }
  }

  /**
   * Idle animations alternate between row 0 and row 1 for breathing.
   * Frame 0 = row, frame 1 = row+1 (same column).
   */
  private _drawIdleFrame(def: AnimationDef, frameIndex: number): void {
    const row = def.row + frameIndex;
    this._drawFrame(row, def.startCol, this._x, this._y);
  }

  private _computeFrame(def: AnimationDef): number {
    const totalFrameTime = 1 / def.fps;
    const rawFrame = Math.floor(this._elapsed / totalFrameTime);

    if (def.loopStart !== undefined) {
      // Intro plays once, then loop portion repeats
      if (rawFrame < def.frameCount) {
        if (rawFrame < def.loopStart) return rawFrame;
        const loopLen = def.frameCount - def.loopStart;
        return def.loopStart + ((rawFrame - def.loopStart) % loopLen);
      }
      const loopLen = def.frameCount - def.loopStart;
      return def.loopStart + ((rawFrame - def.loopStart) % loopLen);
    }

    return rawFrame % def.frameCount;
  }

  private _drawFrame(row: number, col: number, destX: number, destY: number): void {
    this._ctx.drawImage(
      this._sheet,
      col * FRAME_SIZE, row * FRAME_SIZE,
      FRAME_SIZE, FRAME_SIZE,
      destX, destY,
      FRAME_SIZE, FRAME_SIZE,
    );
  }

  private _isIdle(anim: CharacterAnimation): boolean {
    return anim === CharacterAnimation.IDLE_FRONT
      || anim === CharacterAnimation.IDLE_LEFT
      || anim === CharacterAnimation.IDLE_RIGHT
      || anim === CharacterAnimation.IDLE_BACK;
  }
}
