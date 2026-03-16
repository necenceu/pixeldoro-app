import { CANVAS_SIZE } from '../config.ts';

export class PixelRoom {
  private _ctx: CanvasRenderingContext2D;

  constructor(ctx: CanvasRenderingContext2D) {
    this._ctx = ctx;
  }

  drawBackground(): void {
    this._ctx.fillStyle = '#1a1a2e';
    this._ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
  }

  /** Placeholder — tile layer rendering will be implemented in Phase 2 */
  drawFloorLayer(): void {
    // TODO: Phase 2 — draw FLOOR_LAYER tiles from floors_sheet
  }

  /** Placeholder — tile layer rendering will be implemented in Phase 2 */
  drawWallLayer(): void {
    // TODO: Phase 2 — draw WALL_LAYER tiles from walls_sheet
  }

  draw(): void {
    this.drawBackground();
    this.drawFloorLayer();
    this.drawWallLayer();
  }
}
