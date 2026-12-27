import { GameConstants } from './constants.js';
import { Player, Obstacle, boxesOverlap } from './entities.js';
import { Coin } from './coin.js';
import { ScoreManager } from './score.js';

export class Game {
  constructor(rng = Math.random) {
    this.rng = rng;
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
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(0, groundY, width, height - groundY);

    ctx.fillStyle = '#2563eb';
    const p = this.player.box;
    ctx.fillRect(p.x, p.y, p.w, p.h);

    ctx.fillStyle = '#facc15';
    for (const c of this.coins) {
      const b = c.box;
      ctx.fillRect(b.x, b.y, b.w, b.h);
    }

    ctx.fillStyle = '#ef4444';
    for (const o of this.obstacles) {
      const b = o.box;
      ctx.fillRect(b.x, b.y, b.w, b.h);
    }
  }
}
