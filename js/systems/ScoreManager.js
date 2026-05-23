import eventBus from '../events/EventBus.js';

class ScoreManager {
  constructor() {
    this.score = 0;
    this.lives = 3;
    this.coins = 0;
    this.level = 1;
    this.startTime = Date.now();
  }

  reset() {
    this.score = 0;
    this.lives = 3;
    this.coins = 0;
    this.level = 1;
    this.startTime = Date.now();
  }

  addScore(points) {
    this.score += points;
    eventBus.emit('score.changed', { score: this.score, added: points });
  }

  addCoin(value = 10) {
    this.coins += value;
    this.addScore(value);
    eventBus.emit('coin.collected', { value, totalCoins: this.coins, totalScore: this.score });
  }

  loseLife() {
    this.lives--;
    eventBus.emit('player.died', { livesRemaining: this.lives, level: this.level });
    return this.lives >= 0;
  }

  getElapsedSeconds() {
    return (Date.now() - this.startTime) / 1000;
  }

  async submitScore(playerId) {
    try {
      const resp = await fetch('/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          player_id: playerId,
          score: this.score,
          level_reached: this.level,
          time_seconds: this.getElapsedSeconds()
        })
      });
      return await resp.json();
    } catch (e) {
      return null;
    }
  }
}

const scoreManager = new ScoreManager();
export default scoreManager;
