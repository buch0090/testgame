import Player from '../entities/Player.js';
import Enemy from '../entities/Enemy.js';
import Boss from '../entities/Boss.js';
import Pickup from '../entities/Pickup.js';
import eventBus from '../events/EventBus.js';
import scoreManager from '../systems/ScoreManager.js';

export default class BaseLevelScene extends Phaser.Scene {
  constructor(key) {
    super(key);
    this.levelKey = key;
  }

  getLevelConfig() {
    return {
      levelNumber: 1, width: 2048, height: 240,
      bgColor: '#0a0a2e', tileTexture: 'tile_ground',
      platforms: [], enemies: [], pickups: [],
      boss: null, bossX: 1900, bossY: 180,
      nextCutscene: 'after_boss1', nextLevel: 'Level2',
      spawnX: 30, spawnY: 180,
    };
  }

  create() {
    const config = this.getLevelConfig();
    this.levelConfig = config;
    scoreManager.level = config.levelNumber;

    // Camera zoom 2x — world at 256x240 scale, canvas at 512x480
    this.cameras.main.setZoom(2);

    // World bounds
    this.physics.world.setBounds(0, 0, config.width, config.height);
    this.cameras.main.setBackgroundColor(config.bgColor);

    this.createBackground(config);

    // --- Build level geometry ---
    this.platforms = this.physics.add.staticGroup();
    this.hazards = this.physics.add.staticGroup();

    // Floor
    for (let x = 0; x < config.width; x += 16) {
      this.platforms.create(x + 8, config.height - 8, config.tileTexture);
    }
    // Walls at edges
    for (let y = 0; y < config.height; y += 16) {
      this.platforms.create(8, y + 8, 'tile_wall');
      this.platforms.create(config.width - 8, y + 8, 'tile_wall');
    }
    // Custom platforms
    config.platforms.forEach(p => {
      if (p.type === 'hazard') {
        for (let x = 0; x < (p.w || 16); x += 16) {
          this.hazards.create(p.x + x + 8, p.y + 8, 'tile_spike');
        }
      } else {
        for (let x = 0; x < (p.w || 16); x += 16) {
          for (let y = 0; y < (p.h || 16); y += 16) {
            this.platforms.create(p.x + x + 8, p.y + y + 8, p.texture || config.tileTexture);
          }
        }
      }
    });

    // --- Player ---
    this.player = new Player(this, config.spawnX, config.spawnY);
    this.physics.add.collider(this.player.sprite, this.platforms);

    // --- Camera ---
    this.cameras.main.startFollow(this.player.sprite, true, 0.1, 0.1);
    this.cameras.main.setBounds(0, 0, config.width, config.height);
    this.cameras.main.setDeadzone(40, 20);

    // --- Enemies ---
    this.enemies = config.enemies.map(e => {
      const enemy = new Enemy(this, e.x, e.y, e);
      this.physics.add.collider(enemy.sprite, this.platforms);
      return enemy;
    });

    // --- Boss ---
    this.boss = null;
    this.bossTriggered = false;
    if (config.boss) {
      this.bossTrigger = this.add.rectangle(
        config.bossX - 60, config.height / 2, 8, config.height, 0xff0000, 0
      );
      this.physics.add.existing(this.bossTrigger, true);
    }

    // --- Pickups ---
    this.pickups = config.pickups.map(p => new Pickup(this, p.x, p.y, p));

    this.setupCollisions();
    this.createHUD();

    // Hazard overlap
    this.physics.add.overlap(this.player.sprite, this.hazards, () => {
      this.player.takeDamage(25);
    });

    // Boss trigger
    if (config.boss) {
      this.physics.add.overlap(this.player.sprite, this.bossTrigger, () => {
        if (!this.bossTriggered) this.triggerBoss();
      });
    }

    this.cameras.main.fadeIn(500);
    eventBus.emit('level.started', { level: config.levelNumber });
  }

  createBackground(config) {
    const colors = {
      1: [0x0a0a2e, 0x0f0f3a, 0x141448],
      2: [0x0a1a2e, 0x102040, 0x182850],
      3: [0x1a0a1a, 0x220f22, 0x2a142a]
    };
    const c = colors[config.levelNumber] || colors[1];
    for (let x = 0; x < config.width; x += 64) {
      const h = Phaser.Math.Between(40, 100);
      this.add.rectangle(x + 32, config.height - 16 - h / 2, 60, h, c[1], 0.5)
        .setScrollFactor(0.3).setDepth(0);
    }
    for (let x = 0; x < config.width; x += 40) {
      const h = Phaser.Math.Between(20, 60);
      this.add.rectangle(x + 20, config.height - 16 - h / 2, 36, h, c[2], 0.6)
        .setScrollFactor(0.6).setDepth(1);
    }
  }

  setupCollisions() {
    this.enemies.forEach(enemy => {
      this.physics.add.overlap(this.player.attackBox, enemy.sprite, () => {
        if (this.player.attackBox.body.enable && enemy.alive) {
          enemy.takeDamage(25);
          if (!enemy.alive) scoreManager.addScore(enemy.scoreValue);
        }
      });
      this.physics.add.overlap(this.player.sprite, enemy.sprite, () => {
        if (enemy.alive && !this.player.invincible) {
          const dir = this.player.sprite.x < enemy.sprite.x ? -1 : 1;
          this.player.takeDamage(enemy.damage, dir);
        }
      });
    });

    this.pickups.forEach(pickup => {
      this.physics.add.overlap(this.player.sprite, pickup.sprite, () => {
        if (!pickup.collected) {
          pickup.collect();
          switch (pickup.type) {
            case 'coin':
              scoreManager.addCoin(pickup.value);
              this.showFloatingText(pickup.sprite.x, pickup.sprite.y - 10, `+${pickup.value}`, '#ffcc00');
              break;
            case 'health':
              this.player.health = Math.min(this.player.maxHealth, this.player.health + pickup.value);
              this.showFloatingText(pickup.sprite.x, pickup.sprite.y - 10, '+HP', '#00ff44');
              break;
            case 'ammo':
              this.player.subWeaponAmmo += pickup.value;
              this.showFloatingText(pickup.sprite.x, pickup.sprite.y - 10, '+AMMO', '#4488ff');
              break;
          }
        }
      });
    });
  }

  triggerBoss() {
    this.bossTriggered = true;
    const config = this.levelConfig;

    const wallX = config.bossX - 70;
    for (let y = 0; y < config.height; y += 16) {
      const wall = this.platforms.create(wallX, y + 8, 'tile_wall');
      this.ignoreOnHudCam(wall);
    }
    this.platforms.refresh();

    this.boss = new Boss(this, config.bossX, config.bossY, config.boss);
    this.physics.add.collider(this.boss.sprite, this.platforms);
    // Ignore boss elements on HUD cam
    this.ignoreOnHudCam(this.boss.sprite);
    this.ignoreOnHudCam(this.boss.healthBarBg);
    this.ignoreOnHudCam(this.boss.healthBarFg);
    this.ignoreOnHudCam(this.boss.nameText);

    this.physics.add.overlap(this.player.attackBox, this.boss.sprite, () => {
      if (this.player.attackBox.body.enable && this.boss.alive) {
        this.boss.takeDamage(20);
        if (!this.boss.alive) {
          scoreManager.addScore(this.boss.scoreValue);
          this.onBossDefeated();
        }
      }
    });

    this.physics.add.overlap(this.player.sprite, this.boss.sprite, () => {
      if (this.boss.alive && !this.player.invincible) {
        const dir = this.player.sprite.x < this.boss.sprite.x ? -1 : 1;
        this.player.takeDamage(this.boss.damage, dir);
      }
    });

    // Boss name flash — use scrollFactor 0 so it's screen-fixed
    const nameFlash = this.add.text(256, 80, config.boss.name, {
      fontSize: '14px', fontFamily: 'monospace', color: '#ff4444',
      stroke: '#000', strokeThickness: 2
    }).setOrigin(0.5).setScrollFactor(0).setDepth(100);
    this.ignoreOnHudCam(nameFlash);

    this.tweens.add({
      targets: nameFlash, alpha: 0, duration: 2000, delay: 1000,
      onComplete: () => nameFlash.destroy()
    });

    this.cameras.main.shake(500, 0.01);
    eventBus.emit('boss.triggered', { boss: config.boss.name, level: config.levelNumber });
  }

  onBossDefeated() {
    const config = this.levelConfig;
    eventBus.emit('level.completed', {
      level: config.levelNumber, score: scoreManager.score,
      time: scoreManager.getElapsedSeconds()
    });
    this.time.delayedCall(2000, () => {
      this.scene.start('Cutscene', {
        cutsceneId: config.nextCutscene, nextScene: config.nextLevel
      });
    });
  }

  createHUD() {
    const depth = 200;

    // HUD elements — positioned at 512x480 canvas coords
    const bg = this.add.rectangle(256, 14, 512, 28, 0x000000, 0.7).setDepth(depth);
    const hpLabel = this.add.text(8, 4, 'HP', {
      fontSize: '12px', fontFamily: 'monospace', color: '#ff4444'
    }).setDepth(depth + 1);
    this.hudHealthBg = this.add.rectangle(76, 12, 80, 10, 0x440000)
      .setDepth(depth + 1).setOrigin(0, 0.5);
    this.hudHealthFg = this.add.rectangle(76, 12, 80, 10, 0xff0000)
      .setDepth(depth + 2).setOrigin(0, 0.5);
    this.hudScore = this.add.text(180, 4, 'SCORE: 0', {
      fontSize: '12px', fontFamily: 'monospace', color: '#ffffff'
    }).setDepth(depth + 1);
    this.hudLives = this.add.text(340, 4, 'LIVES: ' + scoreManager.lives, {
      fontSize: '12px', fontFamily: 'monospace', color: '#ff4444'
    }).setDepth(depth + 1);
    this.hudAmmo = this.add.text(440, 4, 'AMMO: ' + (this.player?.subWeaponAmmo || 5), {
      fontSize: '12px', fontFamily: 'monospace', color: '#4488ff'
    }).setDepth(depth + 1);
    const lvlLabel = this.add.text(8, 18, 'LEVEL ' + this.levelConfig.levelNumber, {
      fontSize: '10px', fontFamily: 'monospace', color: '#888888'
    }).setDepth(depth + 1);

    this.hudElements = [bg, hpLabel, this.hudHealthBg, this.hudHealthFg,
                        this.hudScore, this.hudLives, this.hudAmmo, lvlLabel];

    // Main camera (zoomed 2x) should NOT render HUD
    this.cameras.main.ignore(this.hudElements);

    // HUD camera — no zoom, sits on top, transparent background
    this.hudCam = this.cameras.add(0, 0, 512, 480);
    this.hudCam.setScroll(0, 0);
    this.hudCam.transparent = true;

    // HUD camera ignores everything in the game world
    // We collect all existing non-HUD objects
    this.children.list.forEach(child => {
      if (!this.hudElements.includes(child)) {
        this.hudCam.ignore(child);
      }
    });

    // Also ignore physics groups' children
    this.platforms.children.iterate(c => this.hudCam.ignore(c));
    this.hazards.children.iterate(c => this.hudCam.ignore(c));
    if (this.player) {
      this.hudCam.ignore(this.player.sprite);
      this.hudCam.ignore(this.player.attackBox);
    }
    this.enemies.forEach(e => this.hudCam.ignore(e.sprite));
    this.pickups.forEach(p => this.hudCam.ignore(p.sprite));
  }

  // Call this for any dynamically created game objects so hudCam ignores them
  ignoreOnHudCam(obj) {
    if (this.hudCam && obj) this.hudCam.ignore(obj);
  }

  showFloatingText(x, y, text, color) {
    const ft = this.add.text(x, y, text, {
      fontSize: '8px', fontFamily: 'monospace', color,
      stroke: '#000', strokeThickness: 2
    }).setOrigin(0.5).setDepth(100);
    this.ignoreOnHudCam(ft);
    this.tweens.add({
      targets: ft, y: y - 20, alpha: 0, duration: 600,
      onComplete: () => ft.destroy()
    });
  }

  update(time, delta) {
    this.player.update(time, delta);

    if (this.player.health <= 0) {
      const alive = scoreManager.loseLife();
      if (alive) {
        this.player.health = this.player.maxHealth;
        this.player.sprite.setPosition(this.levelConfig.spawnX, this.levelConfig.spawnY);
        this.player.invincible = true;
        this.player.flashTimer = 0;
        this.time.delayedCall(2000, () => { this.player.invincible = false; });
      } else {
        this.scene.start('GameOver', { score: scoreManager.score, level: this.levelConfig.levelNumber });
        return;
      }
    }

    if (this.player.sprite.y > this.levelConfig.height + 20) {
      this.player.health = 0;
    }

    this.enemies.forEach(e => {
      if (e.alive) e.update(time, delta, this.player.sprite.x, this.player.sprite.y);
    });

    if (this.boss && this.boss.alive) {
      this.boss.update(time, delta, this.player.sprite.x, this.player.sprite.y);
      this.boss.projectiles.forEach(proj => {
        if (proj.active && Phaser.Geom.Intersects.RectangleToRectangle(
          this.player.sprite.getBounds(), proj.getBounds()
        )) {
          this.player.takeDamage(proj.damage || this.boss.damage);
          proj.destroy();
        }
      });
    }

    this.player.shurikens.forEach(s => {
      if (!s.active) return;
      this.enemies.forEach(e => {
        if (e.alive && Phaser.Geom.Intersects.RectangleToRectangle(
          s.getBounds(), e.sprite.getBounds()
        )) {
          e.takeDamage(s.damage || 15);
          if (!e.alive) scoreManager.addScore(e.scoreValue);
          s.destroy();
        }
      });
      if (this.boss && this.boss.alive && Phaser.Geom.Intersects.RectangleToRectangle(
        s.getBounds(), this.boss.sprite.getBounds()
      )) {
        this.boss.takeDamage(s.damage || 15);
        if (!this.boss.alive) {
          scoreManager.addScore(this.boss.scoreValue);
          this.onBossDefeated();
        }
        s.destroy();
      }
    });

    this.pickups.forEach(p => p.update(time, delta));

    const hpPct = Math.max(0, this.player.health / this.player.maxHealth);
    this.hudHealthFg.setScale(hpPct, 1);
    this.hudScore.setText('SCORE: ' + scoreManager.score);
    this.hudLives.setText('LIVES: ' + scoreManager.lives);
    this.hudAmmo.setText('AMO: ' + this.player.subWeaponAmmo);
  }
}
