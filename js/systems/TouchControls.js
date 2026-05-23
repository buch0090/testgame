// Mobile-first virtual gamepad
export default class TouchControls {
  constructor(scene) {
    this.scene = scene;
    this.keys = { left: false, right: false, jump: false, attack: false, up: false, down: false };
    this.buttons = [];
    this.enabled = true;

    // Detect if touch device
    this.isTouchDevice = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
    if (this.isTouchDevice) {
      this.createButtons();
    }
  }

  createButtons() {
    const cam = this.scene.cameras.main;
    const W = cam.width;
    const H = cam.height;
    const btnSize = 28;
    const pad = 4;
    const alpha = 0.3;

    // D-pad — bottom left
    const dpadX = 30;
    const dpadY = H - 36;

    this.addButton(dpadX - btnSize - pad, dpadY, btnSize, '◀', 'left', alpha);
    this.addButton(dpadX + btnSize + pad, dpadY, btnSize, '▶', 'right', alpha);
    this.addButton(dpadX, dpadY - btnSize - pad, btnSize, '▲', 'up', alpha);
    this.addButton(dpadX, dpadY + btnSize + pad, btnSize, '▼', 'down', alpha);

    // Action buttons — bottom right
    const actX = W - 36;
    const actY = H - 36;

    this.addButton(actX, actY - btnSize - pad, btnSize, 'A', 'jump', alpha);
    this.addButton(actX - btnSize - pad, actY, btnSize, 'B', 'attack', alpha);
  }

  addButton(x, y, size, label, key, alpha) {
    const scene = this.scene;
    const btn = scene.add.rectangle(x, y, size, size, 0xffffff, alpha)
      .setScrollFactor(0)
      .setDepth(1000)
      .setInteractive();

    const txt = scene.add.text(x, y, label, {
      fontSize: '10px', fontFamily: 'monospace', color: '#fff'
    }).setOrigin(0.5).setScrollFactor(0).setDepth(1001).setAlpha(0.6);

    btn.on('pointerdown', () => { this.keys[key] = true; btn.setAlpha(0.6); });
    btn.on('pointerup', () => { this.keys[key] = false; btn.setAlpha(alpha); });
    btn.on('pointerout', () => { this.keys[key] = false; btn.setAlpha(alpha); });

    this.buttons.push({ btn, txt, key });
  }

  isDown(key) {
    return this.keys[key];
  }

  destroy() {
    this.buttons.forEach(b => { b.btn.destroy(); b.txt.destroy(); });
    this.buttons = [];
  }
}
