import scoreManager from '../systems/ScoreManager.js';
import eventBus from '../events/EventBus.js';

export default class GameOverScene extends Phaser.Scene {
  constructor() {
    super('GameOver');
  }

  init(data) {
    this.won = data.won || false;
    this.finalScore = data.score || scoreManager.score;
    this.finalLevel = data.level || scoreManager.level;
  }

  async create() {
    const W = 512, H = 480;
    const cx = W / 2;

    this.cameras.main.setBackgroundColor(this.won ? '#0a2e0a' : '#1a0000');

    const playerId = this.registry.get('playerId');
    if (playerId) await scoreManager.submitScore(playerId);

    if (this.won) {
      this.add.text(cx, 50, 'VICTORY!', {
        fontSize: '32px', fontFamily: 'monospace', color: '#00ff88',
        stroke: '#000', strokeThickness: 4
      }).setOrigin(0.5);
      this.add.text(cx, 90, 'THE PAYWALL HAS FALLEN', {
        fontSize: '14px', fontFamily: 'monospace', color: '#88ffaa'
      }).setOrigin(0.5);
    } else {
      this.add.text(cx, 50, 'GAME OVER', {
        fontSize: '32px', fontFamily: 'monospace', color: '#ff4444',
        stroke: '#000', strokeThickness: 4
      }).setOrigin(0.5);
      this.add.text(cx, 90, 'THE NINJA HAS FALLEN...', {
        fontSize: '14px', fontFamily: 'monospace', color: '#ff8888'
      }).setOrigin(0.5);
    }

    // Stats
    const statsY = 120;
    this.add.text(cx, statsY, 'FINAL SCORE: ' + this.finalScore, {
      fontSize: '16px', fontFamily: 'monospace', color: '#ffffff'
    }).setOrigin(0.5);
    this.add.text(cx, statsY + 24, 'LEVEL REACHED: ' + this.finalLevel, {
      fontSize: '14px', fontFamily: 'monospace', color: '#aaaaaa'
    }).setOrigin(0.5);
    this.add.text(cx, statsY + 44, 'TIME: ' + Math.floor(scoreManager.getElapsedSeconds()) + 'S', {
      fontSize: '14px', fontFamily: 'monospace', color: '#aaaaaa'
    }).setOrigin(0.5);
    this.add.text(cx, statsY + 64, 'COINS: ' + scoreManager.coins, {
      fontSize: '14px', fontFamily: 'monospace', color: '#ffcc00'
    }).setOrigin(0.5);

    // Ninja art
    if (this.won) {
      this.add.image(cx, 260, 'ninja-dancing').setScale(0.09);
    } else {
      this.add.image(cx, 260, 'ninja-earn').setScale(0.09);
    }

    // KashKick CTA
    const ctaY = 320;
    this.add.rectangle(cx, ctaY + 16, 400, 70, 0x003300, 0.8)
      .setStrokeStyle(1, 0x00ff88);
    this.add.text(cx, ctaY, 'Want to earn REAL money?', {
      fontSize: '14px', fontFamily: 'monospace', color: '#00ff88'
    }).setOrigin(0.5);
    this.add.text(cx, ctaY + 20, 'Visit KashKick.com', {
      fontSize: '16px', fontFamily: 'monospace', color: '#ffcc00'
    }).setOrigin(0.5);
    this.add.text(cx, ctaY + 38, 'Play games. Complete offers. Get paid!', {
      fontSize: '12px', fontFamily: 'monospace', color: '#88ff88'
    }).setOrigin(0.5);

    // Leaderboard preview
    try {
      const resp = await fetch('/api/leaderboard?limit=5');
      const lb = await resp.json();
      if (lb.length > 0) {
        const lbY = 400;
        this.add.text(cx, lbY, '-- TOP NINJAS --', {
          fontSize: '12px', fontFamily: 'monospace', color: '#888888'
        }).setOrigin(0.5);
        lb.forEach((entry, i) => {
          const line = (i + 1) + '. ' + entry.name.padEnd(12).substring(0,12) + ' ' + String(entry.score).padStart(8);
          this.add.text(cx, lbY + 16 + i * 14, line, {
            fontSize: '10px', fontFamily: 'monospace',
            color: i === 0 ? '#ffcc00' : '#888888'
          }).setOrigin(0.5);
        });
      }
    } catch (e) {}

    this.add.text(cx, H - 30, this.won ? 'PRESS ENTER TO PLAY AGAIN' : 'PRESS ENTER TO RETRY', {
      fontSize: '14px', fontFamily: 'monospace', color: '#ffffff'
    }).setOrigin(0.5);

    const restart = () => { scoreManager.reset(); this.scene.start('Title'); };
    this.input.keyboard.on('keydown-ENTER', restart);
    this.input.keyboard.on('keydown-SPACE', restart);
    this.input.keyboard.on('keydown-Z', restart);
    this.input.on('pointerdown', restart);
  }
}
