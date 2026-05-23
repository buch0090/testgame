export default class HowToPlayScene extends Phaser.Scene {
  constructor() {
    super('HowToPlay');
  }

  create() {
    const W = 512, H = 480;
    const cx = W / 2;

    this.cameras.main.setBackgroundColor('#0a0a1e');

    this.add.text(cx, 30, '-- HOW TO PLAY --', {
      fontSize: '20px', fontFamily: 'monospace', color: '#00ff88'
    }).setOrigin(0.5);

    const instructions = [
      { text: 'CONTROLS', color: '#ffcc00', y: 70 },
      { text: 'Arrow Keys or A/D .... Move', color: '#ffffff', y: 95 },
      { text: 'Z or SPACE ........... Jump', color: '#ffffff', y: 115 },
      { text: 'X or J ............... Attack (Slash)', color: '#ffffff', y: 135 },
      { text: 'C or K ............... Shuriken', color: '#ffffff', y: 155 },
      { text: 'Touch D-pad on mobile', color: '#888888', y: 175 },
      { text: 'MOVES', color: '#ffcc00', y: 210 },
      { text: 'Wall Cling ... Jump into wall', color: '#ffffff', y: 235 },
      { text: 'Wall Jump .... Jump while clinging', color: '#ffffff', y: 255 },
      { text: 'PICKUPS', color: '#ffcc00', y: 290 },
      { text: 'Gold ......... Coins (+score)', color: '#ffcc00', y: 315 },
      { text: 'Green ........ Health restore', color: '#00ff44', y: 335 },
      { text: 'Blue ......... Shuriken ammo', color: '#4488ff', y: 355 },
      { text: 'GOAL', color: '#ffcc00', y: 390 },
      { text: 'Defeat bosses. Learn KashKick.', color: '#ffffff', y: 415 },
      { text: 'Earn the highest score!', color: '#ffffff', y: 435 },
    ];

    instructions.forEach(i => {
      this.add.text(cx, i.y, i.text, {
        fontSize: '12px', fontFamily: 'monospace', color: i.color
      }).setOrigin(0.5);
    });

    this.add.text(cx, H - 20, 'PRESS ANY KEY TO RETURN', {
      fontSize: '12px', fontFamily: 'monospace', color: '#555555'
    }).setOrigin(0.5);

    this.input.keyboard.on('keydown', () => this.scene.start('Title'));
    this.input.on('pointerdown', () => this.scene.start('Title'));
  }
}
