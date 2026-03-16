import { CANVAS_SIZE } from '../config.ts';
import { ROOM_OFFSET_X, ROOM_OFFSET_Y } from './data/tilemap.ts';
import type { AssetLoader } from './AssetLoader.ts';

export class PixelRoom {
  private _ctx: CanvasRenderingContext2D;
  private _assets: AssetLoader;

  constructor(ctx: CanvasRenderingContext2D, assets: AssetLoader) {
    this._ctx = ctx;
    this._assets = assets;
  }

  drawBackground(): void {
    this._ctx.fillStyle = '#1a1a2e';
    this._ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
  }

  drawLayer1(): void {
    const img = this._assets.get('roomLayer1');
    this._ctx.drawImage(img, ROOM_OFFSET_X, ROOM_OFFSET_Y);
  }

  drawLayer2(): void {
    const img = this._assets.get('roomLayer2');
    this._ctx.drawImage(img, ROOM_OFFSET_X, ROOM_OFFSET_Y);
  }

  draw(): void {
    this.drawBackground();
    this.drawLayer1();
    this.drawLayer2();
  }
}
