import TouchControls from '../systems/TouchControls.js';
import eventBus from '../events/EventBus.js';

export default class Player {
  constructor(scene, x, y) {
    this.scene = scene;
    this.health = 100;
    this.maxHealth = 100;
    this.invincible = false;
    this.attackCooldown = 0;
    this.facing = 1; // 1=right, -1=left
    this.wallSliding = false;
    this.subWeaponAmmo = 5;
    this.shurikens = [];
    this.wallJumpCooldown = 0;
    this.coyoteWall = 0;  // grace period for wall jumps
    this.jumpBuffered = false;
    this.jumpBufferTime = 0;

    // Sprite
    this.sprite = scene.physics.add.sprite(x, y, 'player');
    this.sprite.setCollideWorldBounds(true);
    this.sprite.body.setSize(12, 22);
    this.sprite.body.setOffset(2, 2);
    this.sprite.setDepth(10);

    // Attack hitbox (invisible, activated on slash)
    this.attackBox = scene.physics.add.sprite(x, y, null);
    this.attackBox.setVisible(false);
    this.attackBox.body.setSize(18, 16);
    this.attackBox.body.setAllowGravity(false);
    this.attackBox.body.setEnable(false);
    this.attackBox.setDepth(10);

    // Input
    this.cursors = scene.input.keyboard.addKeys({
      left: Phaser.Input.Keyboard.KeyCodes.LEFT,
      right: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      up: Phaser.Input.Keyboard.KeyCodes.UP,
      down: Phaser.Input.Keyboard.KeyCodes.DOWN,
      jump: Phaser.Input.Keyboard.KeyCodes.Z,
      attack: Phaser.Input.Keyboard.KeyCodes.X,
      subWeapon: Phaser.Input.Keyboard.KeyCodes.C
    });

    // Also support WASD + Space
    this.wasd = scene.input.keyboard.addKeys({
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      jump: Phaser.Input.Keyboard.KeyCodes.SPACE,
      attack: Phaser.Input.Keyboard.KeyCodes.J,
      subWeapon: Phaser.Input.Keyboard.KeyCodes.K
    });

    // Touch controls
    this.touch = new TouchControls(scene);

    // Flash effect for invincibility
    this.flashTimer = 0;
  }

  isLeft() { return this.cursors.left.isDown || this.wasd.left.isDown || this.touch.isDown('left'); }
  isRight() { return this.cursors.right.isDown || this.wasd.right.isDown || this.touch.isDown('right'); }
  isJumpPressed() {
    return Phaser.Input.Keyboard.JustDown(this.cursors.jump)
      || Phaser.Input.Keyboard.JustDown(this.wasd.jump)
      || this.touchJumpEdge;
  }
  isJumpHeld() {
    return this.cursors.jump.isDown || this.wasd.jump.isDown || this.touch.isDown('jump');
  }
  isAttack() { return Phaser.Input.Keyboard.JustDown(this.cursors.attack) || Phaser.Input.Keyboard.JustDown(this.wasd.attack) || this.touchAttackEdge; }
  isSubWeapon() { return Phaser.Input.Keyboard.JustDown(this.cursors.subWeapon) || Phaser.Input.Keyboard.JustDown(this.wasd.subWeapon); }
  isUp() { return this.cursors.up.isDown || this.wasd.up.isDown || this.touch.isDown('up'); }

  update(time, delta) {
    const body = this.sprite.body;
    const onFloor = body.blocked.down;
    const onWallLeft = body.blocked.left;
    const onWallRight = body.blocked.right;

    // --- Horizontal movement ---
    if (this.isLeft()) {
      body.setVelocityX(-100);
      this.facing = -1;
      this.sprite.setFlipX(true);
    } else if (this.isRight()) {
      body.setVelocityX(100);
      this.facing = 1;
      this.sprite.setFlipX(false);
    } else {
      body.setVelocityX(0);
    }

    // --- Touch edge detection (convert hold → single press) ---
    const touchJumpNow = this.touch.isDown('jump');
    this.touchJumpEdge = touchJumpNow && !this._lastTouchJump;
    this._lastTouchJump = touchJumpNow;

    const touchAttackNow = this.touch.isDown('attack');
    this.touchAttackEdge = touchAttackNow && !this._lastTouchAttack;
    this._lastTouchAttack = touchAttackNow;

    // --- Wall slide ---
    this.wallSliding = false;
    this.wallJumpCooldown -= delta;
    if (!onFloor && (onWallLeft || onWallRight)) {
      // Cling to wall — slow slide whether moving up or down
      if (body.velocity.y > 0) {
        body.setVelocityY(30); // gentle slide
      } else {
        body.setVelocityY(body.velocity.y * 0.9); // brake upward momentum
      }
      this.wallSliding = true;
      this.coyoteWall = 120; // 120ms grace after leaving wall
      this.lastWallDir = onWallLeft ? 1 : -1;
    } else {
      this.coyoteWall -= delta;
    }

    // --- Jump buffer: remember press for a short window ---
    if (this.isJumpPressed()) {
      this.jumpBuffered = true;
      this.jumpBufferTime = 150; // 150ms buffer
    }
    this.jumpBufferTime -= delta;
    if (this.jumpBufferTime <= 0) this.jumpBuffered = false;

    // --- Jump / Wall jump ---
    const wantsJump = this.jumpBuffered;
    if (wantsJump) {
      if (onFloor) {
        body.setVelocityY(-200);
        this.jumpBuffered = false;
      } else if ((this.wallSliding || this.coyoteWall > 0) && this.wallJumpCooldown <= 0) {
        // Wall jump — strong upward, gentle horizontal push
        const dir = this.lastWallDir || (onWallLeft ? 1 : -1);
        body.setVelocityY(-210);
        body.setVelocityX(dir * 80);
        this.facing = dir;
        this.sprite.setFlipX(dir < 0);
        this.wallJumpCooldown = 200; // prevent spamming
        this.coyoteWall = 0;
        this.jumpBuffered = false;
      }
    }

    // --- Attack ---
    this.attackCooldown -= delta;
    if (this.isAttack() && this.attackCooldown <= 0) {
      this.slash();
      this.attackCooldown = 300;
    }

    // --- Shuriken (C or K key) ---
    if (this.isSubWeapon() && this.subWeaponAmmo > 0 && this.attackCooldown <= 0) {
      this.throwShuriken();
      this.attackCooldown = 400;
    }

    // --- Update attack box position ---
    this.attackBox.setPosition(
      this.sprite.x + this.facing * 16,
      this.sprite.y
    );

    // --- Invincibility flash ---
    if (this.invincible) {
      this.flashTimer += delta;
      this.sprite.setAlpha(Math.sin(this.flashTimer * 0.02) > 0 ? 1 : 0.2);
    } else {
      this.sprite.setAlpha(1);
    }

    // --- Animate placeholder ---
    if (onFloor) {
      if (Math.abs(body.velocity.x) > 10) {
        this.sprite.setFrame(Math.floor(time / 150) % 2 === 0 ? 0 : 1);
      } else {
        this.sprite.setFrame(0);
      }
    } else {
      this.sprite.setFrame(this.wallSliding ? 3 : 2);
    }

    // --- Clean up off-screen shurikens ---
    this.shurikens = this.shurikens.filter(s => {
      if (!s.active) return false;
      if (s.x < this.scene.cameras.main.scrollX - 50 || s.x > this.scene.cameras.main.scrollX + 300) {
        s.destroy();
        return false;
      }
      return true;
    });
  }

  slash() {
    // Brief activation of attack hitbox
    this.attackBox.body.setEnable(true);
    this.attackBox.setVisible(true);
    this.attackBox.setPosition(
      this.sprite.x + this.facing * 16,
      this.sprite.y
    );

    // Slash visual
    const slashFx = this.scene.add.rectangle(
      this.sprite.x + this.facing * 16, this.sprite.y,
      18, 4, 0xffffff
    ).setDepth(11);

    this.scene.time.delayedCall(80, () => {
      this.attackBox.body.setEnable(false);
      this.attackBox.setVisible(false);
      slashFx.destroy();
    });
  }

  throwShuriken() {
    this.subWeaponAmmo--;
    const shuriken = this.scene.physics.add.sprite(
      this.sprite.x + this.facing * 10,
      this.sprite.y - 4,
      'shuriken'
    );
    shuriken.body.setAllowGravity(false);
    shuriken.body.setVelocityX(this.facing * 200);
    shuriken.body.setSize(6, 6);
    shuriken.setDepth(10);
    shuriken.damage = 15;
    this.shurikens.push(shuriken);
    return shuriken;
  }

  takeDamage(amount, knockbackDir = 0) {
    if (this.invincible) return;

    this.health -= amount;
    this.invincible = true;
    this.flashTimer = 0;

    // Knockback
    this.sprite.body.setVelocityY(-120);
    if (knockbackDir !== 0) {
      this.sprite.body.setVelocityX(knockbackDir * 100);
    }

    eventBus.emit('player.hit', { health: this.health, damage: amount });

    this.scene.time.delayedCall(1000, () => {
      this.invincible = false;
    });
  }

  destroy() {
    this.touch.destroy();
    this.shurikens.forEach(s => s.destroy());
    this.sprite.destroy();
    this.attackBox.destroy();
  }
}
