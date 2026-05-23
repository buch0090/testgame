// Retro cutscene system — loads dialog from static JSON files
export default class CutsceneScene extends Phaser.Scene {
  constructor() {
    super('Cutscene');
  }

  init(data) {
    this.cutsceneId = data.cutsceneId || 'intro';
    this.nextScene = data.nextScene || 'Title';
    this.nextSceneData = data.nextSceneData || {};
  }

  async create() {
    const W = 512, H = 480;

    // Load cutscene data
    try {
      const resp = await fetch(`/cutscenes/${this.cutsceneId}.json`);
      this.cutsceneData = await resp.json();
    } catch (e) {
      this.cutsceneData = { lines: [{ speaker: 'SYSTEM', text: 'Story continues...', color: '#ffffff' }], background: '#000000' };
    }

    this.cameras.main.setBackgroundColor(this.cutsceneData.background || '#000000');

    // Scanline effect
    for (let y = 0; y < H; y += 4) {
      this.add.rectangle(W / 2, y, W, 1, 0x000000, 0.12).setDepth(100);
    }

    // Dialog box area
    this.dialogBg = this.add.rectangle(W / 2, H - 90, W - 32, 120, 0x000000, 0.85)
      .setStrokeStyle(2, 0x444444).setDepth(50);

    // Speaker portrait area
    this.portraitBg = this.add.rectangle(48, H - 90, 64, 64, 0x222222, 0.8)
      .setStrokeStyle(1, 0x555555).setDepth(51);

    // Speaker name
    this.speakerText = this.add.text(88, H - 144, '', {
      fontSize: '14px', fontFamily: 'monospace', color: '#ffcc00'
    }).setDepth(52);

    // Dialog text
    this.dialogText = this.add.text(88, H - 126, '', {
      fontSize: '14px', fontFamily: 'monospace', color: '#ffffff',
      wordWrap: { width: 390 }, lineSpacing: 4
    }).setDepth(52);

    // Prompt
    this.promptText = this.add.text(W - 40, H - 40, 'V', {
      fontSize: '14px', fontFamily: 'monospace', color: '#888888'
    }).setOrigin(0.5).setDepth(52);
    this.tweens.add({ targets: this.promptText, alpha: 0.3, duration: 400, yoyo: true, repeat: -1 });

    // State
    this.lineIndex = 0;
    this.charIndex = 0;
    this.typing = false;
    this.typeSpeed = 30;
    this.currentText = '';

    this.showLine();

    this.input.keyboard.on('keydown', () => this.advance());
    this.input.on('pointerdown', () => this.advance());
  }

  showLine() {
    if (this.lineIndex >= this.cutsceneData.lines.length) {
      this.endCutscene();
      return;
    }

    const line = this.cutsceneData.lines[this.lineIndex];
    this.speakerText.setText(line.speaker || '');
    this.speakerText.setColor(line.color || '#ffcc00');
    this.dialogText.setText('');
    this.dialogText.setColor(line.color || '#ffffff');
    this.currentText = line.text;
    this.charIndex = 0;
    this.typing = true;

    // Portrait
    const portraitColors = {
      'KASH': 0x222288, 'NARRATOR': 0x333333,
      'SENSEI SIGNUP': 0x882222, 'CAPTAIN CASHBACK': 0x224466,
      'THE PAYWALL': 0x440044
    };
    this.portraitBg.setFillStyle(portraitColors[line.speaker] || 0x333333, 0.8);

    const portraitMap = {
      'KASH': 'portrait-kash', 'SENSEI SIGNUP': 'portrait-sensei',
      'CAPTAIN CASHBACK': 'portrait-money', 'THE PAYWALL': 'portrait-money',
      'NARRATOR': 'portrait-dancing'
    };

    if (this.portraitImage) this.portraitImage.destroy();
    if (this.portraitLetter) this.portraitLetter.destroy();
    this.portraitImage = null;
    this.portraitLetter = null;

    const portraitKey = portraitMap[line.speaker];
    if (portraitKey && this.textures.exists(portraitKey)) {
      this.portraitImage = this.add.image(48, this.cameras.main.height - 90, portraitKey)
        .setScale(0.1).setDepth(52);
    } else {
      this.portraitLetter = this.add.text(48, this.cameras.main.height - 90,
        line.speaker ? line.speaker[0] : '?', {
          fontSize: '28px', fontFamily: 'monospace', color: '#ffffff'
        }).setOrigin(0.5).setDepth(52);
    }

    // Typewriter effect
    if (this.typeTimer) this.typeTimer.destroy();
    this.typeTimer = this.time.addEvent({
      delay: this.typeSpeed,
      repeat: this.currentText.length - 1,
      callback: () => {
        this.charIndex++;
        this.dialogText.setText(this.currentText.substring(0, this.charIndex));
        if (this.charIndex >= this.currentText.length) {
          this.typing = false;
        }
      }
    });
  }

  advance() {
    if (this.typing) {
      this.typing = false;
      this.charIndex = this.currentText.length;
      this.dialogText.setText(this.currentText);
      if (this.typeTimer) this.typeTimer.destroy();
    } else {
      this.lineIndex++;
      this.showLine();
    }
  }

  endCutscene() {
    this.cameras.main.fadeOut(500, 0, 0, 0);
    this.time.delayedCall(600, () => {
      this.scene.start(this.nextScene, this.nextSceneData);
    });
  }
}
