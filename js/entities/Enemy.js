import eventBus from '../events/EventBus.js';

export default class Enemy {
  constructor(scene, x, y, config = {}) {
    this.scene = scene;
    this.health = config.health || 30;
    this.damage = config.damage || 10;
    this.speed = config.speed || 40;
    this.scoreValue = config.scoreValue || 100;
    this.type = config.type || 'grunt';
    this.alive = true;
    this.direction = config.direction || -1;
    this.patrolRange = config.patrolRange || 60;
    this.originX = x;
    this.behavior = config.behavior || 'patrol'; // patrol, chase, stationary, flying

    // Sprite
    this.sprite = scene.physics.add.sprite(x, y, config.texture || 'enemy');
    this.sprite.body.setSize(12, 16);
    this.sprite.body.setOffset(2, 0);
    this.sprite.setDepth(9);
    this.sprite.enemyRef = this;

    if (this.behavior === 'flying') {
      this.sprite.body.setAllowGravity(false);
      this.flyY = y;
      this.flyTimer = Math.random() * Math.PI * 2;
    }
  }

  update(time, delta, playerX, playerY) {
    if (!this.alive) return;

    switch (this.behavior) {
      case 'patrol':
        this.sprite.body.setVelocityX(this.direction * this.speed);
        if (Math.abs(this.sprite.x - this.originX) > this.patrolRange) {
          this.direction *= -1;
        }
        this.sprite.setFlipX(this.direction > 0);
        break;

      case 'chase':
        if (playerX !== undefined) {
          const dist = playerX - this.sprite.x;
          if (Math.abs(dist) < 120) {
            this.sprite.body.setVelocityX(Math.sign(dist) * this.speed * 1.3);
            this.sprite.setFlipX(dist > 0);
          } else {
            // Fall back to patrol
            this.sprite.body.setVelocityX(this.direction * this.speed);
            if (Math.abs(this.sprite.x - this.originX) > this.patrolRange) {
              this.direction *= -1;
            }
            this.sprite.setFlipX(this.direction > 0);
          }
        }
        break;

      case 'flying':
        this.flyTimer += delta * 0.003;
        this.sprite.body.setVelocityX(this.direction * this.speed);
        this.sprite.y = this.flyY + Math.sin(this.flyTimer) * 20;
        if (Math.abs(this.sprite.x - this.originX) > this.patrolRange) {
          this.direction *= -1;
        }
        this.sprite.setFlipX(this.direction > 0);
        break;

      case 'stationary':
        this.sprite.body.setVelocityX(0);
        break;
    }
  }

  takeDamage(amount) {
    if (!this.alive) return;
    this.health -= amount;

    // Flash white
    this.sprite.setTint(0xffffff);
    this.scene.time.delayedCall(100, () => {
      if (this.sprite.active) this.sprite.clearTint();
    });

    if (this.health <= 0) {
      this.die();
    }
  }

  die() {
    this.alive = false;
    eventBus.emit('enemy.killed', { type: this.type, scoreValue: this.scoreValue });

    // Death particles
    for (let i = 0; i < 6; i++) {
      const px = this.scene.add.rectangle(
        this.sprite.x + Phaser.Math.Between(-8, 8),
        this.sprite.y + Phaser.Math.Between(-8, 8),
        3, 3, 0xff4444
      ).setDepth(20);
      this.scene.tweens.add({
        targets: px,
        x: px.x + Phaser.Math.Between(-20, 20),
        y: px.y - Phaser.Math.Between(10, 30),
        alpha: 0,
        duration: 400,
        onComplete: () => px.destroy()
      });
    }

    this.sprite.destroy();
  }

  destroy() {
    if (this.sprite && this.sprite.active) this.sprite.destroy();
  }
}
