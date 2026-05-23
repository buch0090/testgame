// Generate all placeholder pixel art at boot time — no external assets needed
export default class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    // Show loading text
    const W = 256, H = 240;
    this.add.text(W / 2, H / 2 - 20, 'LOADING...', {
      fontSize: '8px', fontFamily: 'monospace', color: '#ffffff'
    }).setOrigin(0.5);

    const bar = this.add.rectangle(W / 2, H / 2, 100, 8, 0x333333);
    const fill = this.add.rectangle(W / 2 - 50, H / 2, 0, 8, 0x00ff88).setOrigin(0, 0.5);
    this.load.on('progress', v => fill.width = 100 * v);

    // Load KashKick ninja SVGs — render at high res, scale down in-game for crispness
    this.load.svg('ninja-gaming', 'assets/sprites/ninja-gaming.svg', { width: 512, height: 512 });
    this.load.svg('ninja-plain', 'assets/sprites/ninja-plain.svg', { width: 512, height: 512 });
    this.load.svg('ninja-dancing', 'assets/sprites/ninja-dancing.svg', { width: 512, height: 512 });
    this.load.svg('ninja-money', 'assets/sprites/ninja-money.svg', { width: 512, height: 512 });
    this.load.svg('ninja-sensei', 'assets/sprites/ninja-sensei.svg', { width: 512, height: 512 });
    this.load.svg('ninja-earn', 'assets/sprites/ninja-earn.svg', { width: 512, height: 512 });
    this.load.svg('ninja-dojo', 'assets/sprites/ninja-dojo.svg', { width: 512, height: 512 });

    // Portraits for cutscenes (same high-res source, scaled down in scene)
    this.load.svg('portrait-kash', 'assets/sprites/ninja-plain.svg', { width: 256, height: 256 });
    this.load.svg('portrait-sensei', 'assets/sprites/ninja-sensei.svg', { width: 256, height: 256 });
    this.load.svg('portrait-money', 'assets/sprites/ninja-money.svg', { width: 256, height: 256 });
    this.load.svg('portrait-dancing', 'assets/sprites/ninja-dancing.svg', { width: 256, height: 256 });
  }

  create() {
    this.generateSprites();
    this.scene.start('Title');
  }

  generateSprites() {
    const g = this.make.graphics({ add: false });

    // --- Player (16x24, 4 frames side by side = 64x24) ---
    g.clear();
    // Frame 0: Stand
    this.drawNinja(g, 0, 0);
    // Frame 1: Run
    this.drawNinja(g, 16, 0, true);
    // Frame 2: Jump
    this.drawNinjaJump(g, 32, 0);
    // Frame 3: Wall slide
    this.drawNinjaWall(g, 48, 0);
    g.generateTexture('player', 64, 24);

    // Add frames to texture
    const playerTex = this.textures.get('player');
    playerTex.add(0, 0, 0, 0, 16, 24);
    playerTex.add(1, 0, 16, 0, 16, 24);
    playerTex.add(2, 0, 32, 0, 16, 24);
    playerTex.add(3, 0, 48, 0, 16, 24);

    // --- Enemy (16x16) ---
    g.clear();
    g.fillStyle(0xcc3333);
    g.fillRect(2, 2, 12, 12);
    g.fillStyle(0xff0000);
    g.fillRect(4, 4, 3, 3); // eye
    g.fillRect(9, 4, 3, 3); // eye
    g.fillStyle(0x880000);
    g.fillRect(3, 10, 10, 2); // mouth
    g.generateTexture('enemy', 16, 16);

    // --- Enemy flyer ---
    g.clear();
    g.fillStyle(0x8833cc);
    g.fillRect(2, 4, 12, 8);
    g.fillStyle(0xaa55ff);
    g.fillRect(0, 2, 4, 4); // wing
    g.fillRect(12, 2, 4, 4); // wing
    g.fillRect(5, 6, 2, 2); // eye
    g.fillRect(9, 6, 2, 2); // eye
    g.generateTexture('enemy_flyer', 16, 16);

    // --- Enemy chaser ---
    g.clear();
    g.fillStyle(0xcc6600);
    g.fillRect(2, 2, 12, 12);
    g.fillStyle(0xff8800);
    g.fillRect(4, 4, 3, 3);
    g.fillRect(9, 4, 3, 3);
    g.fillStyle(0xffaa00);
    g.fillRect(5, 9, 6, 3); // open mouth
    g.generateTexture('enemy_chaser', 16, 16);

    // --- Boss (24x32) ---
    g.clear();
    g.fillStyle(0x662222);
    g.fillRect(2, 2, 20, 28);
    g.fillStyle(0xff2222);
    g.fillRect(5, 6, 5, 4); // eye
    g.fillRect(14, 6, 5, 4); // eye
    g.fillStyle(0xffcc00);
    g.fillRect(4, 0, 16, 4); // crown/helmet
    g.fillStyle(0xff4444);
    g.fillRect(6, 18, 12, 4); // mouth
    g.generateTexture('boss', 24, 32);

    // --- Boss 2 ---
    g.clear();
    g.fillStyle(0x224466);
    g.fillRect(2, 2, 20, 28);
    g.fillStyle(0x44aaff);
    g.fillRect(5, 6, 5, 4);
    g.fillRect(14, 6, 5, 4);
    g.fillStyle(0x00ccff);
    g.fillRect(4, 0, 16, 4);
    g.fillStyle(0x2266aa);
    g.fillRect(6, 18, 12, 4);
    g.generateTexture('boss2', 24, 32);

    // --- Boss 3 (bigger) ---
    g.clear();
    g.fillStyle(0x440044);
    g.fillRect(1, 1, 22, 30);
    g.fillStyle(0xff00ff);
    g.fillRect(4, 5, 6, 5);
    g.fillRect(14, 5, 6, 5);
    g.fillStyle(0xff0066);
    g.fillRect(2, 0, 20, 3); // crown
    g.fillRect(7, 20, 10, 5);
    g.fillStyle(0xffcc00);
    g.fillRect(1, 0, 2, 6); // horns
    g.fillRect(21, 0, 2, 6);
    g.generateTexture('boss3', 24, 32);

    // --- Projectile ---
    g.clear();
    g.fillStyle(0xff4444);
    g.fillRect(1, 1, 6, 6);
    g.fillStyle(0xffaa00);
    g.fillRect(2, 2, 4, 4);
    g.generateTexture('projectile', 8, 8);

    // --- Shuriken ---
    g.clear();
    g.fillStyle(0xcccccc);
    g.fillRect(3, 0, 2, 8);
    g.fillRect(0, 3, 8, 2);
    g.fillStyle(0xffffff);
    g.fillRect(3, 3, 2, 2);
    g.generateTexture('shuriken', 8, 8);

    // --- Pickups ---
    g.clear();
    g.fillStyle(0xffcc00);
    g.fillRect(1, 1, 6, 6);
    g.fillStyle(0xffff66);
    g.fillRect(2, 2, 3, 3);
    g.generateTexture('pickup_coin', 8, 8);

    g.clear();
    g.fillStyle(0x00ff44);
    g.fillRect(1, 1, 6, 6);
    g.fillStyle(0x88ff88);
    g.fillRect(3, 1, 2, 6);
    g.fillRect(1, 3, 6, 2);
    g.generateTexture('pickup_health', 8, 8);

    g.clear();
    g.fillStyle(0x4488ff);
    g.fillRect(1, 1, 6, 6);
    g.fillStyle(0x88bbff);
    g.fillRect(3, 0, 2, 8);
    g.generateTexture('pickup_ammo', 8, 8);

    // --- Tile textures ---
    g.clear();
    g.fillStyle(0x555555);
    g.fillRect(0, 0, 16, 16);
    g.fillStyle(0x666666);
    g.fillRect(1, 1, 14, 14);
    g.fillStyle(0x777777);
    g.fillRect(2, 2, 5, 5);
    g.generateTexture('tile_ground', 16, 16);

    g.clear();
    g.fillStyle(0x443322);
    g.fillRect(0, 0, 16, 16);
    g.fillStyle(0x554433);
    g.fillRect(1, 1, 14, 14);
    g.generateTexture('tile_wall', 16, 16);

    g.clear();
    g.fillStyle(0xcc4444);
    g.fillRect(0, 0, 16, 16);
    g.fillStyle(0xff6644);
    g.fillRect(2, 2, 12, 12);
    g.fillStyle(0xff0000);
    g.fillRect(6, 6, 4, 4);
    g.generateTexture('tile_spike', 16, 16);

    // Level 2 tiles (city)
    g.clear();
    g.fillStyle(0x334455);
    g.fillRect(0, 0, 16, 16);
    g.fillStyle(0x445566);
    g.fillRect(1, 1, 14, 14);
    g.fillStyle(0x556677);
    g.fillRect(3, 3, 4, 4);
    g.fillRect(9, 9, 4, 4);
    g.generateTexture('tile_city', 16, 16);

    // Level 3 tiles (fortress)
    g.clear();
    g.fillStyle(0x442244);
    g.fillRect(0, 0, 16, 16);
    g.fillStyle(0x553355);
    g.fillRect(1, 1, 14, 14);
    g.fillStyle(0x664466);
    g.fillRect(2, 2, 12, 3);
    g.generateTexture('tile_fortress', 16, 16);

    g.destroy();
  }

  drawNinja(g, ox, oy, running = false) {
    // Body
    g.fillStyle(0x222288);
    g.fillRect(ox + 4, oy + 6, 8, 12);
    // Head
    g.fillStyle(0x222288);
    g.fillRect(ox + 4, oy + 0, 8, 7);
    // Eyes
    g.fillStyle(0xffffff);
    g.fillRect(ox + 5, oy + 3, 3, 2);
    g.fillRect(ox + 9, oy + 3, 3, 2);
    g.fillStyle(0x00ffaa);
    g.fillRect(ox + 6, oy + 3, 2, 2);
    g.fillRect(ox + 10, oy + 3, 2, 2);
    // Headband
    g.fillStyle(0xff0000);
    g.fillRect(ox + 3, oy + 2, 10, 1);
    // Legs
    g.fillStyle(0x111166);
    if (running) {
      g.fillRect(ox + 4, oy + 18, 3, 6);
      g.fillRect(ox + 9, oy + 16, 3, 6);
    } else {
      g.fillRect(ox + 4, oy + 18, 3, 6);
      g.fillRect(ox + 9, oy + 18, 3, 6);
    }
    // Sword on back
    g.fillStyle(0xaaaaaa);
    g.fillRect(ox + 12, oy + 2, 2, 14);
    g.fillStyle(0xffcc00);
    g.fillRect(ox + 11, oy + 14, 4, 2);
  }

  drawNinjaJump(g, ox, oy) {
    g.fillStyle(0x222288);
    g.fillRect(ox + 4, oy + 4, 8, 12);
    g.fillStyle(0x222288);
    g.fillRect(ox + 4, oy + 0, 8, 6);
    g.fillStyle(0xffffff);
    g.fillRect(ox + 5, oy + 2, 3, 2);
    g.fillRect(ox + 9, oy + 2, 3, 2);
    g.fillStyle(0x00ffaa);
    g.fillRect(ox + 6, oy + 2, 2, 2);
    g.fillRect(ox + 10, oy + 2, 2, 2);
    g.fillStyle(0xff0000);
    g.fillRect(ox + 3, oy + 1, 10, 1);
    // Legs tucked
    g.fillStyle(0x111166);
    g.fillRect(ox + 3, oy + 16, 4, 3);
    g.fillRect(ox + 9, oy + 16, 4, 3);
    g.fillStyle(0xaaaaaa);
    g.fillRect(ox + 12, oy + 0, 2, 14);
  }

  drawNinjaWall(g, ox, oy) {
    g.fillStyle(0x222288);
    g.fillRect(ox + 4, oy + 4, 8, 12);
    g.fillStyle(0x222288);
    g.fillRect(ox + 4, oy + 0, 8, 6);
    g.fillStyle(0xffffff);
    g.fillRect(ox + 5, oy + 2, 3, 2);
    g.fillRect(ox + 9, oy + 2, 3, 2);
    g.fillStyle(0x00ffaa);
    g.fillRect(ox + 6, oy + 2, 2, 2);
    g.fillRect(ox + 10, oy + 2, 2, 2);
    g.fillStyle(0xff0000);
    g.fillRect(ox + 3, oy + 1, 10, 1);
    // Arms out
    g.fillStyle(0x222288);
    g.fillRect(ox + 0, oy + 6, 4, 3);
    // Legs
    g.fillStyle(0x111166);
    g.fillRect(ox + 4, oy + 16, 3, 5);
    g.fillRect(ox + 9, oy + 17, 3, 4);
  }
}
