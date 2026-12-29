import { GameConstants } from './constants.js';
import { Player, Obstacle, boxesOverlap } from './entities.js';
import { Coin } from './coin.js';
import { drawDaruma } from './characters.js';
import { drawBackground } from './background.js';
import { ScoreManager } from './score.js';

export class Game {
  constructor(rng = Math.random) {
    this.rng = rng;
    this.level = 1;
    this.character = 'rabbit';
    this.player = new Player();
    this.scoreManager = new ScoreManager();
    this.obstacles = [];
    this.reset();
  }

  reset() {
    this.player.reset();
    this.scoreManager.reset();
    this.obstacles = [];
    this.coins = [];
    this.gameSpeed = GameConstants.baseSpeed;
    this.elapsed = 0;
    this.time = 0;
    this.nextCoinSpawnTime = this.time + GameConstants.obstacleSpawnIntervalMin;
    this.nextObstacleSpawnTime = this.time + GameConstants.obstacleSpawnIntervalMin + (GameConstants.obstacleSpawnIntervalMax - GameConstants.obstacleSpawnIntervalMin) * this.rng();
    this.state = 'ready';
    this.onGameOver = null;
  }

  moveLeft(dt) {
    if (this.state === 'playing') this.player.moveLeft(dt);
  }

  moveRight(dt) {
    if (this.state === 'playing') this.player.moveRight(dt);
  }

  tap() {
    if (this.state === 'ready') this.state = 'playing';
    if (this.state === 'over') { this.reset(); this.state = 'playing'; return; }
    this.player.jump();
  }

  spawnCoin() {
    const y = GameConstants.groundY - GameConstants.playerSize.h - 60 + (60) * this.rng();
    const c = new Coin(GameConstants.width, y);
    this.coins.push(c);
    return c;
  }

  spawnObstacle() {
    const w = GameConstants.obstacleSizeMin.w + (GameConstants.obstacleSizeMax.w - GameConstants.obstacleSizeMin.w) * this.rng();
    const h = GameConstants.obstacleSizeMin.h + (GameConstants.obstacleSizeMax.h - GameConstants.obstacleSizeMin.h) * this.rng();
    const o = new Obstacle(GameConstants.width + w, { w, h });
    o.type = this.rng() < 0.5 ? 'rock' : 'spike';
    if (this.level === 2) { o.sway = true; o.swayPhase = this.rng() * Math.PI * 2; }
    if (this.level === 3) { o.bounce = true; o.bouncePhase = this.rng() * Math.PI * 2; }
    this.obstacles.push(o);
    return o;
  }

  update(rawDt) {
    if (this.state !== 'playing') return;
    const dt = Math.min(Math.max(rawDt, 0), GameConstants.maxDeltaTime);
    this.time += dt;
    this.elapsed += dt;
    this.gameSpeed = Math.min(GameConstants.baseSpeed + this.elapsed * GameConstants.speedIncreaseRate, GameConstants.maxSpeed);

    this.player.update(dt);
    for (const c of this.coins) c.update(dt, this.gameSpeed);
    for (const o of this.obstacles) o.update(dt, this.gameSpeed);
    this.obstacles = this.obstacles.filter((o) => !o.isOffScreen());
    this.coins = this.coins.filter((c) => !c.isOffScreen());

    if (this.time >= this.nextCoinSpawnTime) {
      this.spawnCoin();
      this.nextCoinSpawnTime = this.time + GameConstants.obstacleSpawnIntervalMin + (GameConstants.obstacleSpawnIntervalMax - GameConstants.obstacleSpawnIntervalMin) * this.rng();
    }

    if (this.time >= this.nextObstacleSpawnTime) {
      this.spawnObstacle();
      this.nextObstacleSpawnTime = this.time + GameConstants.obstacleSpawnIntervalMin + (GameConstants.obstacleSpawnIntervalMax - GameConstants.obstacleSpawnIntervalMin) * this.rng();
    }

    this.scoreManager.addDistance(this.gameSpeed * dt);
    for (const c of this.coins) {
      if (boxesOverlap(this.player.box, c.box)) {
        this.scoreManager.addCoin();
        this.coins.splice(this.coins.indexOf(c), 1);
      }
    }

    if (this.obstacles.some((o) => boxesOverlap(this.player.box, o.box))) {
      this.state = 'over';
      this.scoreManager.saveHighScore();
      if (this.onGameOver) this.onGameOver(this.scoreManager.currentScore);
    }
  }

  draw(ctx) {
    const { width, height, groundY } = GameConstants;
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(0, 0, width, height);
    drawBackground(ctx, this.time, this.level);
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(0, groundY, width, height - groundY);

    const p = this.player.box;
    const cx = p.x + p.w / 2;
    const cy = p.y + p.h / 2;
    const stretch = this.player.isJumping
      ? Math.max(-0.2, Math.min(0.2, -this.player.vy / 3000))
      : 0;
    ctx.save();
    ctx.translate(cx, p.y + p.h);
    ctx.scale(1 - stretch, 1 + stretch);
    ctx.translate(-cx, -(p.y + p.h));
    if (this.character === 'daruma') {
      drawDaruma(ctx, p);
    } else {
      // ears (tilt back when jumping)
      const earTilt = this.player.isJumping ? 0.9 : 0;
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.ellipse(cx - 8 - earTilt * 6, p.y - 6 - earTilt * 4, 5, 12, -0.25 - earTilt, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx + 8 - earTilt * 6, p.y - 6 - earTilt * 4, 5, 12, 0.25 - earTilt, 0, Math.PI * 2);
      ctx.fill();
      // body
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 4, p.w / 2, p.h / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      // head
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.ellipse(cx, p.y + 14, p.w / 3, p.h / 4, 0, 0, Math.PI * 2);
      ctx.fill();
      // tail
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(p.x + 4, cy + 6, 6, 0, Math.PI * 2);
      ctx.fill();
      // eyes
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(cx - 6, p.y + 12, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx + 6, p.y + 12, 2.5, 0, Math.PI * 2);
      ctx.fill();
      // nose
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.arc(cx, p.y + 20, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    for (const c of this.coins) {
      const b = c.box;
      const ox = b.x + b.w / 2;
      const oy = b.y + b.h / 2;
      const spin = Math.max(0.25, Math.abs(Math.cos(this.time * 4)));
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.ellipse(ox, oy, b.w / 2 * spin, b.h / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.arc(ox - b.w * 0.15 * spin, oy - b.h * 0.18, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const o of this.obstacles) {
      const b = o.box;
      const ox = b.x + b.w / 2;
      if (o.type === 'spike') {
        ctx.fillStyle = '#7c3aed';
        ctx.beginPath();
        ctx.moveTo(b.x, b.y + b.h);
        ctx.lineTo(ox, b.y);
        ctx.lineTo(b.x + b.w, b.y + b.h);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = '#78716c';
        ctx.beginPath();
        ctx.ellipse(ox, b.y + b.h * 0.65, b.w / 2, b.h * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#a8a29e';
        ctx.beginPath();
        ctx.arc(ox - b.w * 0.15, b.y + b.h * 0.5, b.w * 0.18, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}
