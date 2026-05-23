import BaseLevelScene from './BaseLevelScene.js';

export default class Level1Scene extends BaseLevelScene {
  constructor() {
    super('Level1');
  }

  getLevelConfig() {
    return {
      levelNumber: 1,
      width: 1600,
      height: 240,
      bgColor: '#0a0a2e',
      tileTexture: 'tile_ground',
      spawnX: 40,
      spawnY: 180,
      nextCutscene: 'after_boss1',
      nextLevel: 'Level2',
      bossX: 1440,
      bossY: 180,

      platforms: [
        // Raised platforms for basic platforming
        { x: 120, y: 192, w: 64, h: 16 },
        { x: 220, y: 160, w: 48, h: 16 },
        { x: 320, y: 144, w: 48, h: 16 },
        { x: 400, y: 176, w: 80, h: 16 },

        // Mid section with walls to wall-jump
        { x: 520, y: 112, w: 16, h: 112, texture: 'tile_wall' },
        { x: 568, y: 128, w: 16, h: 96, texture: 'tile_wall' },
        { x: 600, y: 176, w: 64, h: 16 },

        // Coin platform gauntlet
        { x: 700, y: 160, w: 32, h: 16 },
        { x: 760, y: 136, w: 32, h: 16 },
        { x: 820, y: 112, w: 32, h: 16 },
        { x: 880, y: 136, w: 32, h: 16 },
        { x: 940, y: 160, w: 48, h: 16 },

        // Pre-boss area
        { x: 1040, y: 176, w: 96, h: 16 },
        { x: 1160, y: 144, w: 64, h: 16 },
        { x: 1260, y: 176, w: 80, h: 16 },

        // Boss arena floor
        { x: 1360, y: 192, w: 224, h: 16 },
        // Boss arena right wall (left wall is created by boss trigger)
        { x: 1568, y: 0, w: 16, h: 240, texture: 'tile_wall' },
      ],

      enemies: [
        { x: 250, y: 140, type: 'grunt', behavior: 'patrol', patrolRange: 40, health: 20, damage: 10, speed: 30, scoreValue: 100, texture: 'enemy' },
        { x: 420, y: 156, type: 'grunt', behavior: 'patrol', patrolRange: 50, health: 20, damage: 10, speed: 35, scoreValue: 100, texture: 'enemy' },
        { x: 630, y: 156, type: 'grunt', behavior: 'patrol', patrolRange: 30, health: 25, damage: 10, speed: 30, scoreValue: 100, texture: 'enemy' },
        { x: 800, y: 90, type: 'flyer', behavior: 'flying', patrolRange: 50, health: 15, damage: 15, speed: 25, scoreValue: 150, texture: 'enemy_flyer' },
        { x: 1080, y: 156, type: 'grunt', behavior: 'patrol', patrolRange: 40, health: 25, damage: 10, speed: 40, scoreValue: 100, texture: 'enemy' },
        { x: 1200, y: 120, type: 'chaser', behavior: 'chase', patrolRange: 30, health: 30, damage: 15, speed: 45, scoreValue: 200, texture: 'enemy_chaser' },
      ],

      pickups: [
        // Early coins teaching collection
        { x: 80, y: 200, type: 'coin', value: 10 },
        { x: 100, y: 200, type: 'coin', value: 10 },
        { x: 140, y: 178, type: 'coin', value: 10 },
        { x: 160, y: 178, type: 'coin', value: 10 },
        // Platform coins
        { x: 240, y: 142, type: 'coin', value: 20 },
        { x: 340, y: 126, type: 'coin', value: 20 },
        // Wall-jump reward
        { x: 544, y: 96, type: 'coin', value: 50 },
        // Gauntlet coins
        { x: 716, y: 142, type: 'coin', value: 20 },
        { x: 776, y: 118, type: 'coin', value: 20 },
        { x: 836, y: 94, type: 'coin', value: 30 },
        { x: 896, y: 118, type: 'coin', value: 20 },
        // Health before boss
        { x: 1300, y: 160, type: 'health', value: 40 },
        // Ammo before boss
        { x: 1320, y: 160, type: 'ammo', value: 3 },
      ],

      boss: {
        name: 'SENSEI SIGNUP',
        health: 150,
        damage: 15,
        scoreValue: 1000,
        attackPattern: 'charge',
        attackInterval: 2500,
        phaseThresholds: [0.4],
        texture: 'boss'
      }
    };
  }
}
