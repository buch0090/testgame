export default class LeaderboardScene extends Phaser.Scene {
  constructor() {
    super('Leaderboard');
  }

  async create() {
    const W = 512, H = 480;
    const cx = W / 2;

    this.cameras.main.setBackgroundColor('#0a0a1e');

    this.add.text(cx, 30, '-- LEADERBOARD --', {
      fontSize: '20px', fontFamily: 'monospace', color: '#ffcc00'
    }).setOrigin(0.5);

    this.add.text(cx, 58, 'RANK  NAME             SCORE     LVL', {
      fontSize: '10px', fontFamily: 'monospace', color: '#888888'
    }).setOrigin(0.5);

    try {
      const resp = await fetch('/api/leaderboard?limit=15');
      const lb = await resp.json();

      if (lb.length === 0) {
        this.add.text(cx, H / 2, 'No scores yet. Be the first ninja!', {
          fontSize: '14px', fontFamily: 'monospace', color: '#555555'
        }).setOrigin(0.5);
      } else {
        lb.forEach((entry, i) => {
          const rank = String(i + 1).padStart(2);
          const name = entry.name.padEnd(16).substring(0, 16);
          const score = String(entry.score).padStart(8);
          const level = String(entry.level_reached).padStart(3);
          const colors = ['#ffcc00', '#cccccc', '#cc8844'];
          const color = colors[i] || '#888888';

          this.add.text(cx, 78 + i * 20, `${rank}. ${name} ${score}  ${level}`, {
            fontSize: '10px', fontFamily: 'monospace', color
          }).setOrigin(0.5);
        });
      }
    } catch (e) {
      this.add.text(cx, H / 2, 'Could not load leaderboard', {
        fontSize: '14px', fontFamily: 'monospace', color: '#ff4444'
      }).setOrigin(0.5);
    }

    this.add.text(cx, H - 30, 'PRESS ANY KEY TO RETURN', {
      fontSize: '12px', fontFamily: 'monospace', color: '#555555'
    }).setOrigin(0.5);

    this.input.keyboard.on('keydown', () => this.scene.start('Title'));
    this.input.on('pointerdown', () => this.scene.start('Title'));
  }
}
