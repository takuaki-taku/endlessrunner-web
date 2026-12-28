export const GameConstants = Object.freeze({
  width: 800,
  height: 400,
  groundY: 340,
  gravity: 1800,
  jumpVelocity: -650,

  baseSpeed: 300,
  speedIncreaseRate: 8,   // px/s added per second of play (unused in baseline)
  maxSpeed: 600,         // unused in baseline

  playerSize: { w: 40, h: 50 },
  playerStartX: 120,
  playerMinX: 40,
  playerMaxX: 360,
  playerMoveSpeed: 240,

  obstacleSpawnInterval: 2.0,
  obstacleSpawnIntervalMin: 1.5,
  obstacleSpawnIntervalMax: 3.0,
  obstacleSize: { w: 36, h: 70 },
  obstacleSizeMin: { w: 30, h: 55 },
  obstacleSizeMax: { w: 50, h: 95 },

  unitsPerPoint: 10,     // distance units required for 1 point
  pointsPerCoin: 10,
  maxDeltaTime: 0.05,    // clamp for long frame gaps
});
