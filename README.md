# ⚔️ KashGaiden — KashKick The Game

A retro Ninja Gaiden-style side-scroller built to demonstrate how to use KashKick and earn money playing games.

**NES-resolution (256×240)** • **Mobile-first touch controls** • **3 levels with boss fights** • **Event system with webhook support**

## Quick Start

```bash
npm install
npm start
# Open http://localhost:3000
```

## Controls

| Action | Keyboard | Mobile |
|--------|----------|--------|
| Move | ← → or A/D | D-pad |
| Jump | Z or Space | A button |
| Attack (Slash) | X or J | B button |
| Shuriken | C or K | — |
| Wall Jump | Jump while sliding on wall | Same |

## Game Structure

### 3 Levels
1. **The Sign-Up Dojo** — Learn the basics. Boss: **Sensei Signup**
2. **The Offer Gauntlet** — City rooftops. Boss: **Captain Cashback**
3. **Payout Peak** — Mountain fortress. Boss: **The Paywall** (multi-phase)

### Cutscene System
Dialog loaded from static JSON files in `/cutscenes/`. Each cutscene has:
- Typewriter text effect
- Speaker portraits with color coding
- KashKick tips woven into the story

Edit cutscene files to change dialog without touching code:
```json
{
  "id": "intro",
  "background": "#0a0a2e",
  "lines": [
    { "speaker": "KASH", "text": "Your dialog here.", "color": "#00ff88" }
  ]
}
```

## Event System & Webhooks

Every game action emits events through a central `EventBus`:

```
enemy.killed    boss.defeated    boss.phaseChange    boss.triggered
coin.collected  score.changed    player.hit          player.died
level.started   level.completed  game.started        game.completed
```

Events are automatically sent to the server and can trigger external webhooks.

### Configure Webhooks

```bash
# Add a webhook
curl -X POST http://localhost:3000/api/webhooks \
  -H 'Content-Type: application/json' \
  -d '{"event_type":"boss.defeated","url":"https://your-api.com/webhook"}'

# List webhooks
curl http://localhost:3000/api/webhooks

# Delete a webhook
curl -X DELETE http://localhost:3000/api/webhooks/1

# View recent events
curl http://localhost:3000/api/events
```

When a matching event fires in-game, the server POSTs the payload:
```json
{
  "event_type": "boss.defeated",
  "event_data": { "boss": "SENSEI SIGNUP", "scoreValue": 1000 },
  "player_id": 1,
  "timestamp": "2024-01-15T12:00:00.000Z"
}
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/players` | Create/get player `{ name }` |
| GET | `/api/players/:id` | Get player by ID |
| POST | `/api/scores` | Submit score `{ player_id, score, level_reached, time_seconds }` |
| GET | `/api/leaderboard?limit=20` | Top scores |
| POST | `/api/events` | Log event + fire webhooks |
| GET | `/api/events?limit=50` | Recent events |
| GET | `/api/webhooks` | List webhook configs |
| POST | `/api/webhooks` | Add webhook `{ event_type, url, method?, headers? }` |
| DELETE | `/api/webhooks/:id` | Remove webhook |

## Project Structure

```
kashgaiden/
├── index.html              # Game page (NES-res, pixel-perfect scaling)
├── js/
│   ├── main.js             # Phaser config & scene registration
│   ├── scenes/
│   │   ├── BootScene.js    # Generates all placeholder pixel art
│   │   ├── TitleScene.js   # Title screen, menu, player login
│   │   ├── CutsceneScene.js # Retro dialog system (loads from JSON)
│   │   ├── BaseLevelScene.js # Shared level logic (platforms, HUD, collisions)
│   │   ├── Level1Scene.js  # Sign-Up Dojo
│   │   ├── Level2Scene.js  # Offer Gauntlet
│   │   ├── Level3Scene.js  # Payout Peak
│   │   ├── GameOverScene.js # Score submit, leaderboard, KashKick CTA
│   │   ├── LeaderboardScene.js
│   │   └── HowToPlayScene.js
│   ├── entities/
│   │   ├── Player.js       # Ninja (run, jump, wall-cling, slash, shuriken)
│   │   ├── Enemy.js        # Patrol / chase / flying enemies
│   │   ├── Boss.js         # Multi-phase bosses (charge, ranged, multi)
│   │   └── Pickup.js       # Coins, health, ammo
│   ├── events/
│   │   └── EventBus.js     # Central event emitter → server → webhooks
│   └── systems/
│       ├── ScoreManager.js # Score, lives, coins tracking
│       └── TouchControls.js # Mobile virtual gamepad
├── cutscenes/              # Editable dialog JSON files
├── server/
│   └── index.js            # Express backend (players, scores, events, webhooks)
└── assets/                 # (placeholder art generated at runtime)
```

## Extending

- **Add enemies**: Create new configs in level scene `getLevelConfig()` 
- **Add levels**: Copy `Level1Scene.js`, change config, register in `main.js`
- **Add cutscenes**: Drop a new JSON in `/cutscenes/`, reference by ID
- **Add pickups**: New type in `Pickup.js`, handle in `BaseLevelScene.setupCollisions()`
- **Custom webhooks**: POST to `/api/webhooks` with any event type
- **Replace art**: Swap `generateSprites()` in BootScene with real sprite loads
