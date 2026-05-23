import BaseLevelScene from './BaseLevelScene.js';

export default class Level2Scene extends BaseLevelScene {
  constructor() {
    super('Level2');
  }

  getLevelConfig() {
    return {
      levelNumber: 2,
      width: 2048,
      height: 240,
      bgColor: '#0a1a2e',
      tileTexture: 'tile_city',
      spawnX: 40,
      spawnY: 180,
      nextCutscene: 'after_boss2',
      nextLevel: 'Level3',
      bossX: 1880,
      bossY: 160,

      platforms: [
        // City rooftops — more vertical, gaps between buildings
        { x: 80, y: 192, w: 80, h: 16 },
        { x: 200, y: 176, w: 48, h: 32 },
        { x: 280, y: 160, w: 32, h: 48 },
        { x: 340, y: 144, w: 48, h: 16 },

        // Gap with hazard below
        { x: 400, y: 224, w: 64, h: 16, type: 'hazard' },
        { x: 480, y: 160, w: 48, h: 16 },
        { x: 540, y: 128, w: 32, h: 16 },
        { x: 600, y: 144, w: 64, h: 16 },

        // Vertical wall-jump section
        { x: 700, y: 80, w: 16, h: 144, texture: 'tile_wall' },
        { x: 760, y: 96, w: 16, h: 128, texture: 'tile_wall' },
        { x: 780, y: 80, w: 64, h: 16 },

        // Rooftop run
        { x: 880, y: 160, w: 96, h: 16 },
        { x: 1000, y: 144, w: 80, h: 16 },
        { x: 1100, y: 128, w: 48, h: 16 },
        { x: 1160, y: 160, w: 64, h: 16 },

        // Hazard gauntlet
        { x: 1240, y: 224, w: 48, h: 16, type: 'hazard' },
        { x: 1260, y: 176, w: 32, h: 16 },
        { x: 1320, y: 224, w: 48, h: 16, type: 'hazard' },
        { x: 1340, y: 144, w: 48, h: 16 },
        { x: 1420, y: 176, w: 64, h: 16 },

        // Pre-boss buildings
        { x: 1520, y: 160, w: 80, h: 48 },
        { x: 1640, y: 144, w: 64, h: 64 },
        { x: 1740, y: 176, w: 96, h: 16 },

        // Boss arena (left wall created by boss trigger)
        { x: 1800, y: 192, w: 240, h: 16 },
        { x: 2024, y: 0, w: 16, h: 240, texture: 'tile_wall' },
        // Arena platforms for dodging
        { x: 1860, y: 128, w: 48, h: 16 },
        { x: 1960, y: 128, w: 48, h: 16 },
      ],

      enemies: [
        { x: 120, y: 172, type: 'grunt', behavior: 'patrol', patrolRange: 30, health: 25, damage: 12, speed: 35, scoreValue: 100, texture: 'enemy' },
        { x: 350, y: 124, type: 'flyer', behavior: 'flying', patrolRange: 40, health: 20, damage: 15, speed: 30, scoreValue: 150, texture: 'enemy_flyer' },
        { x: 500, y: 80, type: 'flyer', behavior: 'flying', patrolRange: 60, health: 20, damage: 15, speed: 35, scoreValue: 150, texture: 'enemy_flyer' },
        { x: 620, y: 124, type: 'grunt', behavior: 'patrol', patrolRange: 25, health: 30, damage: 12, speed: 40, scoreValue: 100, texture: 'enemy' },
        { x: 900, y: 140, type: 'chaser', behavior: 'chase', patrolRange: 40, health: 35, damage: 15, speed: 50, scoreValue: 200, texture: 'enemy_chaser' },
        { x: 1020, y: 124, type: 'grunt', behavior: 'patrol', patrolRange: 30, health: 30, damage: 12, speed: 40, scoreValue: 100, texture: 'enemy' },
        { x: 1120, y: 80, type: 'flyer', behavior: 'flying', patrolRange: 50, health: 25, damage: 18, speed: 35, scoreValue: 200, texture: 'enemy_flyer' },
        { x: 1350, y: 124, type: 'chaser', behavior: 'chase', patrolRange: 35, health: 35, damage: 15, speed: 55, scoreValue: 200, texture: 'enemy_chaser' },
        { x: 1560, y: 140, type: 'grunt', behavior: 'patrol', patrolRange: 30, health: 35, damage: 15, speed: 45, scoreValue: 150, texture: 'enemy' },
        { x: 1680, y: 120, type: 'chaser', behavior: 'chase', patrolRange: 30, health: 40, damage: 18, speed: 50, scoreValue: 250, texture: 'enemy_chaser' },
      ],

      pickups: [
        { x: 140, y: 176, type: 'coin', value: 15 },
        { x: 220, y: 158, type: 'coin', value: 15 },
        { x: 300, y: 140, type: 'coin', value: 25 },
        { x: 550, y: 110, type: 'coin', value: 30 },
        { x: 770, y: 60, type: 'coin', value: 50 },
        { x: 940, y: 142, type: 'coin', value: 20 },
        { x: 960, y: 142, type: 'coin', value: 20 },
        { x: 1040, y: 126, type: 'coin', value: 25 },
        { x: 1180, y: 142, type: 'coin', value: 25 },
        { x: 1360, y: 126, type: 'coin', value: 30 },
        { x: 1450, y: 158, type: 'coin', value: 25 },
        // Health and ammo before boss
        { x: 1760, y: 158, type: 'health', value: 50 },
        { x: 1780, y: 158, type: 'ammo', value: 5 },
      ],

      boss: {
        name: 'CAPTAIN CASHBACK',
        health: 250,
        damage: 18,
        scoreValue: 2000,
        attackPattern: 'ranged',
        attackInterval: 2000,
        phaseThresholds: [0.6, 0.3],
        texture: 'boss2'
      }
    };
  }
}
