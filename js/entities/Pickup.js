export default class Pickup {
  constructor(scene, x, y, config = {}) {
    this.scene = scene;
    this.type = config.type || 'coin'; // coin, health, ammo
    this.value = config.value || 10;
    this.collected = false;

    const colorMap = { coin: 0xffcc00, health: 0x00ff44, ammo: 0x4488ff };
    this.sprite = scene.physics.add.sprite(x, y, config.type === 'health' ? 'pickup_health' : config.type === 'ammo' ? 'pickup_ammo' : 'pickup_coin');
    this.sprite.body.setSize(8, 8);
    this.sprite.body.setAllowGravity(false);
    this.sprite.setDepth(8);
    this.sprite.pickupRef = this;

    // Bob animation
    this.baseY = y;
    this.bobTimer = Math.random() * Math.PI * 2;
  }

  update(time, delta) {
    if (this.collected) return;
    this.bobTimer += delta * 0.004;
    this.sprite.y = this.baseY + Math.sin(this.bobTimer) * 3;
  }

  collect() {
    if (this.collected) return;
    this.collected = true;

    // Pop effect
    this.scene.tweens.add({
      targets: this.sprite,
      y: this.sprite.y - 15,
      alpha: 0,
      scaleX: 1.5,
      scaleY: 1.5,
      duration: 300,
      onComplete: () => this.sprite.destroy()
    });
  }

  destroy() {
    if (this.sprite?.active) this.sprite.destroy();
  }
}
