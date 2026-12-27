import { GameConstants } from './constants.js';

export class ScoreManager {
  constructor() {
    this.currentScore = 0;
    this.accumulatedDistance = 0;
    this.highScore = 0;
  }

  addDistance(distance) {
    if (!(distance > 0)) return;
    this.accumulatedDistance += distance;
    const points = Math.floor(this.accumulatedDistance / GameConstants.unitsPerPoint);
    if (points > 0) {
      this.currentScore += points;
      this.accumulatedDistance -= points * GameConstants.unitsPerPoint;
    }
  }

  addCoin() {
    this.currentScore += GameConstants.pointsPerCoin;
  }

  saveHighScore() {
    this.highScore = Math.max(this.highScore, this.currentScore);
    return this.highScore;
  }

  reset() {
    this.currentScore = 0;
    this.accumulatedDistance = 0;
  }
}
