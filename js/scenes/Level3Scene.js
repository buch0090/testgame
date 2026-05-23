import BaseLevelScene from './BaseLevelScene.js';

export default class Level3Scene extends BaseLevelScene {
  constructor() {
    super('Level3');
  }

  getLevelConfig() {
    return {
      levelNumber: 3,
      width: 2560,
      height: 240,
      bgColor: '#1a0a1a',
      tileTexture: 'tile_fortress',
      spawnX: 40,
      spawnY: 180,
      nextCutscene: 'ending',
      nextLevel: 'GameOver',
      bossX: 2380,
      bossY: 150,

      platforms: [
        // Fortress entrance
        { x: 80, y: 192, w: 96, h: 16 },
        { x: 200, y: 176, w: 48, h: 32 },

        // Spike pits
        { x: 264, y: 224, w: 48, h: 16, type: 'hazard' },
        { x: 320, y: 160, w: 32, h: 16 },
        { x: 368, y: 224, w: 48, h: 16, type: 'hazard' },
        { x: 424, y: 144, w: 48, h: 16 },

        // Fortress interior — tight corridors
        { x: 500, y: 128, w: 16, h: 96, texture: 'tile_wall' },
        { x: 500, y: 64, w: 80, h: 16 },
        { x: 560, y: 112, w: 16, h: 112, texture: 'tile_wall' },
        { x: 580, y: 176, w: 64, h: 16 },
        { x: 660, y: 80, w: 16, h: 144, texture: 'tile_wall' },
        { x: 680, y: 128, w: 48, h: 16 },

        // Vertical gauntlet — wall jump maze
        { x: 760, y: 48, w: 16, h: 176, texture: 'tile_wall' },
        { x: 820, y: 64, w: 16, h: 160, texture: 'tile_wall' },
        { x: 840, y: 48, w: 64, h: 16 },

        // Moving-style platforms (static but staggered)
        { x: 940, y: 176, w: 32, h: 16 },
        { x: 1000, y: 144, w: 32, h: 16 },
        { x: 1060, y: 112, w: 32, h: 16 },
        { x: 1120, y: 144, w: 32, h: 16 },
        { x: 1180, y: 176, w: 32, h: 16 },

        // Spike corridor
        { x: 1240, y: 224, w: 160, h: 16, type: 'hazard' },
        { x: 1240, y: 160, w: 32, h: 16 },
        { x: 1300, y: 128, w: 32, h: 16 },
        { x: 1360, y: 160, w: 32, h: 16 },

        // Fortress upper path
        { x: 1440, y: 176, w: 80, h: 16 },
        { x: 1540, y: 144, w: 64, h: 16 },
        { x: 1620, y: 112, w: 48, h: 16 },
        { x: 1700, y: 144, w: 64, h: 16 },

        // Hazard + enemy combo
        { x: 1780, y: 224, w: 80, h: 16, type: 'hazard' },
        { x: 1800, y: 160, w: 48, h: 16 },
        { x: 1880, y: 176, w: 64, h: 16 },

        // Pre-boss corridor
        { x: 1980, y: 192, w: 96, h: 16 },
        { x: 2100, y: 176, w: 64, h: 32 },
        { x: 2200, y: 192, w: 80, h: 16 },

        // Boss arena — largest arena (left wall created by boss trigger)
        { x: 2300, y: 192, w: 256, h: 16 },
        { x: 2540, y: 0, w: 16, h: 240, texture: 'tile_wall' },
        // Arena platforms
        { x: 2360, y: 128, w: 48, h: 16 },
        { x: 2450, y: 96, w: 48, h: 16 },
        { x: 2360, y: 64, w: 48, h: 16 },
        { x: 2480, y: 144, w: 48, h: 16 },
      ],

      enemies: [
        { x: 130, y: 172, type: 'grunt', behavior: 'patrol', patrolRange: 30, health: 35, damage: 15, speed: 40, scoreValue: 150, texture: 'enemy' },
        { x: 340, y: 100, type: 'flyer', behavior: 'flying', patrolRange: 50, health: 25, damage: 18, speed: 35, scoreValue: 200, texture: 'enemy_flyer' },
        { x: 440, y: 124, type: 'chaser', behavior: 'chase', patrolRange: 40, health: 40, damage: 18, speed: 55, scoreValue: 250, texture: 'enemy_chaser' },
        { x: 610, y: 156, type: 'grunt', behavior: 'patrol', patrolRange: 25, health: 35, damage: 15, speed: 45, scoreValue: 150, texture: 'enemy' },
        { x: 700, y: 108, type: 'chaser', behavior: 'chase', patrolRange: 20, health: 40, damage: 18, speed: 50, scoreValue: 250, texture: 'enemy_chaser' },
        { x: 800, y: 40, type: 'flyer', behavior: 'flying', patrolRange: 30, health: 30, damage: 20, speed: 40, scoreValue: 250, texture: 'enemy_flyer' },
        { x: 1020, y: 124, type: 'flyer', behavior: 'flying', patrolRange: 40, health: 30, damage: 20, speed: 40, scoreValue: 250, texture: 'enemy_flyer' },
        { x: 1140, y: 124, type: 'grunt', behavior: 'patrol', patrolRange: 20, health: 40, damage: 18, speed: 50, scoreValue: 200, texture: 'enemy' },
        { x: 1320, y: 108, type: 'chaser', behavior: 'chase', patrolRange: 25, health: 45, damage: 20, speed: 55, scoreValue: 300, texture: 'enemy_chaser' },
        { x: 1560, y: 124, type: 'grunt', behavior: 'patrol', patrolRange: 25, health: 40, damage: 18, speed: 50, scoreValue: 200, texture: 'enemy' },
        { x: 1640, y: 60, type: 'flyer', behavior: 'flying', patrolRange: 40, health: 30, damage: 22, speed: 45, scoreValue: 300, texture: 'enemy_flyer' },
        { x: 1820, y: 140, type: 'chaser', behavior: 'chase', patrolRange: 20, health: 45, damage: 20, speed: 60, scoreValue: 300, texture: 'enemy_chaser' },
        { x: 1910, y: 156, type: 'grunt', behavior: 'patrol', patrolRange: 25, health: 45, damage: 20, speed: 50, scoreValue: 200, texture: 'enemy' },
        { x: 2030, y: 172, type: 'chaser', behavior: 'chase', patrolRange: 35, health: 50, damage: 22, speed: 55, scoreValue: 350, texture: 'enemy_chaser' },
        { x: 2150, y: 100, type: 'flyer', behavior: 'flying', patrolRange: 50, health: 35, damage: 22, speed: 45, scoreValue: 300, texture: 'enemy_flyer' },
      ],

      pickups: [
        { x: 110, y: 176, type: 'coin', value: 20 },
        { x: 230, y: 158, type: 'coin', value: 20 },
        { x: 340, y: 142, type: 'coin', value: 30 },
        { x: 540, y: 46, type: 'coin', value: 50 },
        { x: 700, y: 108, type: 'coin', value: 40 },
        { x: 810, y: 30, type: 'coin', value: 75 },
        { x: 970, y: 158, type: 'coin', value: 25 },
        { x: 1080, y: 94, type: 'coin', value: 40 },
        { x: 1200, y: 158, type: 'coin', value: 30 },
        { x: 1320, y: 110, type: 'coin', value: 40 },
        { x: 1460, y: 158, type: 'coin', value: 30 },
        { x: 1640, y: 94, type: 'coin', value: 50 },
        { x: 1820, y: 142, type: 'coin', value: 30 },
        { x: 2020, y: 174, type: 'coin', value: 30 },
        { x: 2130, y: 158, type: 'coin', value: 40 },
        // Full heal + ammo before final boss
        { x: 2240, y: 174, type: 'health', value: 100 },
        { x: 2270, y: 174, type: 'ammo', value: 8 },
      ],

      boss: {
        name: 'THE PAYWALL',
        health: 400,
        damage: 22,
        scoreValue: 5000,
        attackPattern: 'multi',
        attackInterval: 1800,
        phaseThresholds: [0.7, 0.4, 0.15],
        texture: 'boss3'
      }
    };
  }

  onBossDefeated() {
    // Final boss — special ending
    const config = this.levelConfig;
    const scoreManager = (async () => {
      const { default: sm } = await import('../systems/ScoreManager.js');
      return sm;
    })();

    import('../events/EventBus.js').then(({ default: eventBus }) => {
      eventBus.emit('game.completed', {
        level: 3,
        finalBoss: 'THE PAYWALL'
      });
    });

    import('../systems/ScoreManager.js').then(({ default: sm }) => {
      sm.addScore(5000);
      const playerId = this.registry.get('playerId');
      if (playerId) sm.submitScore(playerId);
    });

    this.time.delayedCall(3000, () => {
      this.scene.start('Cutscene', {
        cutsceneId: 'ending',
        nextScene: 'GameOver',
        nextSceneData: { won: true }
      });
    });
  }
}
