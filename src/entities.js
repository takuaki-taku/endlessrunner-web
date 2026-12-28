import { GameConstants } from './constants.js';

export class Player {
  constructor() { this.reset(); }

  reset() {
    this.w = GameConstants.playerSize.w;
    this.h = GameConstants.playerSize.h;
    this.x = GameConstants.playerStartX;
    this.y = GameConstants.groundY - this.h;
    this.vy = 0;
    this.isJumping = false;
  }

  jump() {
    if (this.isJumping) return false;
    this.vy = GameConstants.jumpVelocity;
    this.isJumping = true;
    return true;
  }

  moveLeft(dt) {
    this.x = Math.max(GameConstants.playerMinX, this.x - GameConstants.playerMoveSpeed * dt);
  }

  moveRight(dt) {
    this.x = Math.min(GameConstants.playerMaxX, this.x + GameConstants.playerMoveSpeed * dt);
  }

  update(dt) {
    this.vy += GameConstants.gravity * dt;
    this.y += this.vy * dt;
    const ground = GameConstants.groundY - this.h;
    if (this.y >= ground) {
      this.y = ground;
      this.vy = 0;
      this.isJumping = false;
    }
  }

  get box() {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }
}

export class Obstacle {
  constructor(x = GameConstants.width, size = GameConstants.obstacleSize) {
    this.w = size.w;
    this.h = size.h;
    this.x = x;
    this.y = GameConstants.groundY - this.h;
    this.sway = false;
    this.swayPhase = 0;
    this.bounce = false;
    this.bouncePhase = 0;
  }

  update(dt, speed) {
    this.x -= speed * dt;
    if (this.sway) {
      this.swayPhase += dt * 3;
      this.x += Math.cos(this.swayPhase) * 60 * dt;
    }
    if (this.bounce) {
      this.bouncePhase += dt * 4;
      const lift = Math.abs(Math.sin(this.bouncePhase)) * 90;
      this.y = GameConstants.groundY - this.h - lift;
    }
  }

  isOffScreen() {
    return this.x + this.w < 0;
  }

  get box() {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }
}

export function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
