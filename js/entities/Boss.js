import eventBus from '../events/EventBus.js';

export default class Boss {
  constructor(scene, x, y, config = {}) {
    this.scene = scene;
    this.name = config.name || 'Boss';
    this.health = config.health || 200;
    this.maxHealth = config.health || 200;
    this.damage = config.damage || 20;
    this.scoreValue = config.scoreValue || 1000;
    this.alive = true;
    this.phase = 1;
    this.phaseThresholds = config.phaseThresholds || [0.5]; // switch phase at 50% hp
    this.attackPattern = config.attackPattern || 'charge'; // charge, ranged, multi
    this.attackTimer = 0;
    this.attackInterval = config.attackInterval || 2000;
    this.facing = -1;
    this.projectiles = [];

    // Boss sprite (bigger than normal enemies)
    this.sprite = scene.physics.add.sprite(x, y, config.texture || 'boss');
    this.sprite.body.setSize(20, 28);
    this.sprite.setDepth(9);
    this.sprite.bossRef = this;
    this.originX = x;

    // Health bar (rendered in HUD)
    this.healthBarBg = scene.add.rectangle(x, y - 24, 32, 4, 0x333333).setDepth(50);
    this.healthBarFg = scene.add.rectangle(x, y - 24, 32, 4, 0xff0000).setDepth(51);
    this.nameText = scene.add.text(x, y - 32, this.name, {
      fontSize: '6px', fontFamily: 'monospace', color: '#ff4444'
    }).setOrigin(0.5).setDepth(50);
  }

  update(time, delta, playerX, playerY) {
    if (!this.alive) return;

    // Update health bar position
    this.healthBarBg.setPosition(this.sprite.x, this.sprite.y - 24);
    this.healthBarFg.setPosition(this.sprite.x, this.sprite.y - 24);
    const hpPct = Math.max(0, this.health / this.maxHealth);
    this.healthBarFg.setScale(hpPct, 1);
    this.nameText.setPosition(this.sprite.x, this.sprite.y - 32);

    // Check phase transitions
    for (let i = 0; i < this.phaseThresholds.length; i++) {
      if (hpPct <= this.phaseThresholds[i] && this.phase <= i + 1) {
        this.phase = i + 2;
        this.onPhaseChange();
      }
    }

    // Face player
    if (playerX !== undefined) {
      this.facing = playerX < this.sprite.x ? -1 : 1;
      this.sprite.setFlipX(this.facing > 0);
    }

    // Attack timer
    this.attackTimer += delta;
    const interval = this.attackInterval / this.phase; // faster in later phases
    if (this.attackTimer >= interval) {
      this.attackTimer = 0;
      this.performAttack(playerX, playerY);
    }

    // Clean up projectiles
    this.projectiles = this.projectiles.filter(p => {
      if (!p.active) return false;
      if (p.x < this.scene.cameras.main.scrollX - 50 ||
          p.x > this.scene.cameras.main.scrollX + 300 ||
          p.y > 260) {
        p.destroy();
        return false;
      }
      return true;
    });
  }

  performAttack(playerX, playerY) {
    switch (this.attackPattern) {
      case 'charge':
        this.chargeAttack(playerX);
        break;
      case 'ranged':
        this.rangedAttack(playerX, playerY);
        break;
      case 'multi':
        if (this.phase >= 2) {
          this.rangedAttack(playerX, playerY);
          this.scene.time.delayedCall(300, () => this.chargeAttack(playerX));
        } else {
          this.chargeAttack(playerX);
        }
        break;
    }
  }

  chargeAttack(playerX) {
    if (!this.alive) return;
    const dir = playerX < this.sprite.x ? -1 : 1;
    this.sprite.body.setVelocityX(dir * 150 * this.phase);
    this.sprite.setTint(0xff8800);
    this.scene.time.delayedCall(500, () => {
      if (this.sprite.active) {
        this.sprite.body.setVelocityX(0);
        this.sprite.clearTint();
      }
    });
  }

  rangedAttack(playerX, playerY) {
    if (!this.alive) return;
    const count = this.phase >= 2 ? 3 : 1;
    for (let i = 0; i < count; i++) {
      this.scene.time.delayedCall(i * 200, () => {
        if (!this.alive) return;
        const proj = this.scene.physics.add.sprite(
          this.sprite.x + this.facing * 12,
          this.sprite.y - 4 + (i - 1) * 8,
          'projectile'
        );
        proj.body.setAllowGravity(false);
        proj.body.setSize(6, 6);
        proj.setDepth(10);
        proj.damage = this.damage;

        const angle = Phaser.Math.Angle.Between(
          this.sprite.x, this.sprite.y, playerX || this.sprite.x - 100, playerY || this.sprite.y
        );
        const speed = 100 + (this.phase * 30);
        proj.body.setVelocity(
          Math.cos(angle) * speed,
          Math.sin(angle) * speed
        );
        this.projectiles.push(proj);
      });
    }
  }

  onPhaseChange() {
    eventBus.emit('boss.phaseChange', { boss: this.name, phase: this.phase });
    // Flash effect
    this.sprite.setTint(0xff00ff);
    this.scene.time.delayedCall(500, () => {
      if (this.sprite.active) this.sprite.clearTint();
    });
    // Screen shake
    this.scene.cameras.main.shake(300, 0.01);
  }

  takeDamage(amount) {
    if (!this.alive) return;
    this.health -= amount;

    this.sprite.setTint(0xffffff);
    this.scene.time.delayedCall(80, () => {
      if (this.sprite.active) this.sprite.clearTint();
    });

    if (this.health <= 0) {
      this.die();
    }
  }

  die() {
    this.alive = false;
    eventBus.emit('boss.defeated', { boss: this.name, scoreValue: this.scoreValue });

    // Explosion effect
    for (let i = 0; i < 20; i++) {
      this.scene.time.delayedCall(i * 50, () => {
        const px = this.scene.add.rectangle(
          this.sprite.x + Phaser.Math.Between(-16, 16),
          this.sprite.y + Phaser.Math.Between(-16, 16),
          Phaser.Math.Between(2, 6), Phaser.Math.Between(2, 6),
          Phaser.Math.RND.pick([0xff4444, 0xffaa00, 0xffff00, 0xffffff])
        ).setDepth(30);
        this.scene.tweens.add({
          targets: px,
          x: px.x + Phaser.Math.Between(-30, 30),
          y: px.y - Phaser.Math.Between(10, 40),
          alpha: 0,
          duration: 600,
          onComplete: () => px.destroy()
        });
      });
    }

    // Screen shake
    this.scene.cameras.main.shake(500, 0.02);

    this.scene.time.delayedCall(1000, () => {
      this.healthBarBg.destroy();
      this.healthBarFg.destroy();
      this.nameText.destroy();
      this.sprite.destroy();
    });
  }

  destroy() {
    this.projectiles.forEach(p => { if (p.active) p.destroy(); });
    if (this.sprite?.active) this.sprite.destroy();
    this.healthBarBg?.destroy();
    this.healthBarFg?.destroy();
    this.nameText?.destroy();
  }
}
