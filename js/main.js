import BootScene from './scenes/BootScene.js';
import TitleScene from './scenes/TitleScene.js';
import CutsceneScene from './scenes/CutsceneScene.js';
import Level1Scene from './scenes/Level1Scene.js';
import Level2Scene from './scenes/Level2Scene.js';
import Level3Scene from './scenes/Level3Scene.js';
import GameOverScene from './scenes/GameOverScene.js';
import LeaderboardScene from './scenes/LeaderboardScene.js';
import HowToPlayScene from './scenes/HowToPlayScene.js';

// Game runs at 512x480 (2x NES res) for crisp text.
// Game world is still designed at 256x240 scale — camera zoom handles it.
const config = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: 512,
  height: 480,
  pixelArt: true,
  roundPixels: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 500 },
      debug: false,
      tileBias: 16,
    }
  },
  scene: [
    BootScene,
    TitleScene,
    CutsceneScene,
    Level1Scene,
    Level2Scene,
    Level3Scene,
    GameOverScene,
    LeaderboardScene,
    HowToPlayScene,
  ],
  input: {
    activePointers: 4,
  },
  backgroundColor: '#000000',
};

const game = new Phaser.Game(config);
