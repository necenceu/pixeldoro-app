import './style.css';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const ctx = canvas.getContext('2d');

if (ctx) {
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0, 0, 512, 512);
}
