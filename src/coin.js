export class Coin {
  constructor(x = 0, y = 0, size = { w: 20, h: 20 }) {
    this.w = size.w;
    this.h = size.h;
    this.x = x;
    this.y = y;
  }

  update(dt, speed) {
    this.x -= speed * dt;
  }

  isOffScreen() {
    return this.x + this.w <= 0;
  }

  get box() {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }
}
