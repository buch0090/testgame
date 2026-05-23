import eventBus from '../events/EventBus.js';

export default class TitleScene extends Phaser.Scene {
  constructor() {
    super('Title');
  }

  create() {
    const W = 512, H = 480;
    const cx = W / 2, cy = H / 2;

    this.cameras.main.setBackgroundColor('#0a0a2e');

    // Stars
    for (let i = 0; i < 40; i++) {
      const star = this.add.rectangle(
        Phaser.Math.Between(0, W), Phaser.Math.Between(0, H * 0.6),
        2, 2, 0xffffff
      ).setAlpha(Phaser.Math.FloatBetween(0.3, 1));
      this.tweens.add({
        targets: star, alpha: 0.1, duration: Phaser.Math.Between(500, 2000),
        yoyo: true, repeat: -1
      });
    }

    // Title
    this.add.text(cx, 70, 'KASH GAIDEN', {
      fontSize: '40px', fontFamily: 'monospace', color: '#ff4444',
      stroke: '#000', strokeThickness: 4
    }).setOrigin(0.5);

    this.add.text(cx, 115, 'KASHKICK THE GAME', {
      fontSize: '16px', fontFamily: 'monospace', color: '#ffcc00'
    }).setOrigin(0.5);

    // KashKick ninja mascot
    this.add.image(cx, cy - 20, 'ninja-gaming').setScale(0.15);

    // Menu
    const menuItems = ['START GAME', 'LEADERBOARD', 'HOW TO PLAY'];
    this.selectedIndex = 0;
    this.menuTexts = menuItems.map((item, i) => {
      return this.add.text(cx, 280 + i * 32, item, {
        fontSize: '16px', fontFamily: 'monospace', color: i === 0 ? '#00ff88' : '#888888'
      }).setOrigin(0.5);
    });

    // Cursor
    this.cursor = this.add.text(cx - 120, 280, '>', {
      fontSize: '16px', fontFamily: 'monospace', color: '#00ff88'
    }).setOrigin(0.5);

    // Player name
    this.namePrompt = null;
    this.playerName = localStorage.getItem('kashgaiden_name') || '';

    if (this.playerName) {
      this.add.text(cx, 400, `PLAYER: ${this.playerName}`, {
        fontSize: '12px', fontFamily: 'monospace', color: '#888888'
      }).setOrigin(0.5);
    }

    // Controls text
    this.add.text(cx, H - 40, 'Z/SPACE=Jump  X/J=Attack  Arrows/WASD=Move', {
      fontSize: '10px', fontFamily: 'monospace', color: '#555555'
    }).setOrigin(0.5);

    this.add.text(cx, H - 20, 'KASHKICK 2024  |  TAP or PRESS ENTER', {
      fontSize: '10px', fontFamily: 'monospace', color: '#555555'
    }).setOrigin(0.5);

    // Input
    this.input.keyboard.on('keydown-UP', () => this.moveMenu(-1));
    this.input.keyboard.on('keydown-DOWN', () => this.moveMenu(1));
    this.input.keyboard.on('keydown-W', () => this.moveMenu(-1));
    this.input.keyboard.on('keydown-S', () => this.moveMenu(1));
    this.input.keyboard.on('keydown-ENTER', () => this.selectMenu());
    this.input.keyboard.on('keydown-Z', () => this.selectMenu());
    this.input.keyboard.on('keydown-SPACE', () => this.selectMenu());

    this.input.on('pointerdown', (pointer) => {
      const tapY = pointer.y / this.cameras.main.zoom;
      for (let i = 0; i < menuItems.length; i++) {
        if (Math.abs(tapY - (280 + i * 32)) < 16) {
          this.selectedIndex = i;
          this.updateMenu();
          this.selectMenu();
          return;
        }
      }
      this.selectMenu();
    });
  }

  moveMenu(dir) {
    this.selectedIndex = Phaser.Math.Wrap(this.selectedIndex + dir, 0, this.menuTexts.length);
    this.updateMenu();
  }

  updateMenu() {
    this.menuTexts.forEach((t, i) => {
      t.setColor(i === this.selectedIndex ? '#00ff88' : '#888888');
    });
    this.cursor.y = 280 + this.selectedIndex * 32;
  }

  async selectMenu() {
    switch (this.selectedIndex) {
      case 0:
        await this.ensurePlayerName();
        if (this.playerName) {
          this.scene.start('Cutscene', { cutsceneId: 'intro', nextScene: 'Level1' });
        }
        break;
      case 1:
        this.scene.start('Leaderboard');
        break;
      case 2:
        this.scene.start('HowToPlay');
        break;
    }
  }

  async ensurePlayerName() {
    if (this.playerName) {
      await this.registerPlayer(this.playerName);
      return;
    }
    const name = prompt('Enter your ninja name:');
    if (name && name.trim()) {
      this.playerName = name.trim().substring(0, 16).toUpperCase();
      localStorage.setItem('kashgaiden_name', this.playerName);
      await this.registerPlayer(this.playerName);
    }
  }

  async registerPlayer(name) {
    try {
      const resp = await fetch('/api/players', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name })
      });
      const player = await resp.json();
      eventBus.setPlayer(player.id);
      this.registry.set('playerId', player.id);
      this.registry.set('playerName', name);
      eventBus.emit('game.started', { playerName: name });
    } catch (e) {
      this.registry.set('playerName', name);
    }
  }
}
