import './style.css';
import { CANVAS_SIZE, FRAME_INTERVAL, DESK_POSITION } from './config.ts';
import { AssetLoader } from './canvas/AssetLoader.ts';
import { PixelRoom } from './canvas/PixelRoom.ts';
import { SpriteEngine } from './canvas/SpriteEngine.ts';
import { ASSET_MANIFEST } from './canvas/data/tilemap.ts';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;

ctx.imageSmoothingEnabled = false;

function drawLoadingScreen(loaded: number, total: number): void {
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

  const barWidth = 200;
  const barHeight = 8;
  const x = (CANVAS_SIZE - barWidth) / 2;
  const y = CANVAS_SIZE / 2;
  const progress = total > 0 ? loaded / total : 0;

  ctx.fillStyle = '#2a2a4a';
  ctx.fillRect(x, y, barWidth, barHeight);

  ctx.fillStyle = '#f0c060';
  ctx.fillRect(x, y, barWidth * progress, barHeight);
}

drawLoadingScreen(0, 1);

const assets = new AssetLoader();

assets.load(ASSET_MANIFEST, drawLoadingScreen).then(() => {
  const room = new PixelRoom(ctx, assets);
  const sprite = new SpriteEngine(ctx, assets, DESK_POSITION.x, DESK_POSITION.y);

  let lastFrameTime = 0;

  function render(timestamp: number): void {
    if (timestamp - lastFrameTime < FRAME_INTERVAL) {
      requestAnimationFrame(render);
      return;
    }
    const dt = (timestamp - lastFrameTime) / 1000;
    lastFrameTime = timestamp;

    sprite.update(dt);

    room.drawBackground();
    room.drawLayer1();
    sprite.draw();
    room.drawLayer2();

    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
});
