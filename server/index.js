const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..')));

// --- JSON File DB ---
const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'data.json');

function loadDB() {
  try {
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  } catch {
    return { players: [], scores: [], events: [], webhooks: [], nextId: 1 };
  }
}

function saveDB(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

// --- Player Routes ---
app.post('/api/players', (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'Name required' });
  const db = loadDB();
  let player = db.players.find(p => p.name === name);
  if (!player) {
    player = { id: db.nextId++, name, created_at: new Date().toISOString() };
    db.players.push(player);
    saveDB(db);
  }
  res.json(player);
});

app.get('/api/players/:id', (req, res) => {
  const db = loadDB();
  const player = db.players.find(p => p.id === parseInt(req.params.id));
  if (!player) return res.status(404).json({ error: 'Not found' });
  res.json(player);
});

// --- Score / Leaderboard Routes ---
app.post('/api/scores', (req, res) => {
  const { player_id, score, level_reached, time_seconds } = req.body;
  const db = loadDB();
  const entry = {
    id: db.nextId++, player_id, score, level_reached,
    time_seconds: time_seconds || null,
    created_at: new Date().toISOString()
  };
  db.scores.push(entry);
  saveDB(db);
  res.json({ id: entry.id });
});

app.get('/api/leaderboard', (req, res) => {
  const limit = Math.min(parseInt(req.query.limit) || 20, 100);
  const db = loadDB();
  const rows = db.scores
    .map(s => {
      const player = db.players.find(p => p.id === s.player_id);
      return { ...s, name: player ? player.name : 'UNKNOWN' };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
  res.json(rows);
});

// --- Event Logging + Webhook Dispatch ---
app.post('/api/events', async (req, res) => {
  const { player_id, event_type, event_data } = req.body;
  const db = loadDB();

  db.events.push({
    id: db.nextId++, player_id: player_id || null,
    event_type, event_data: event_data || {},
    created_at: new Date().toISOString()
  });

  // Keep only last 1000 events
  if (db.events.length > 1000) db.events = db.events.slice(-1000);
  saveDB(db);

  // Fire webhooks
  const hooks = db.webhooks.filter(h => h.event_type === event_type && h.active);
  const webhookResults = [];

  for (const hook of hooks) {
    try {
      const headers = { 'Content-Type': 'application/json', ...JSON.parse(hook.headers || '{}') };
      const resp = await fetch(hook.url, {
        method: hook.method || 'POST',
        headers,
        body: JSON.stringify({ event_type, event_data, player_id, timestamp: new Date().toISOString() })
      });
      webhookResults.push({ url: hook.url, status: resp.status });
    } catch (e) {
      webhookResults.push({ url: hook.url, error: e.message });
    }
  }

  res.json({ logged: true, webhooks_fired: webhookResults.length, webhookResults });
});

// --- Webhook Config CRUD ---
app.get('/api/webhooks', (req, res) => {
  const db = loadDB();
  res.json(db.webhooks);
});

app.post('/api/webhooks', (req, res) => {
  const { event_type, url, method, headers } = req.body;
  const db = loadDB();
  const hook = {
    id: db.nextId++, event_type, url,
    method: method || 'POST',
    headers: JSON.stringify(headers || {}),
    active: true
  };
  db.webhooks.push(hook);
  saveDB(db);
  res.json(hook);
});

app.delete('/api/webhooks/:id', (req, res) => {
  const db = loadDB();
  db.webhooks = db.webhooks.filter(h => h.id !== parseInt(req.params.id));
  saveDB(db);
  res.json({ deleted: true });
});

// --- Recent Events (for debugging) ---
app.get('/api/events', (req, res) => {
  const db = loadDB();
  const limit = Math.min(parseInt(req.query.limit) || 50, 200);
  res.json(db.events.slice(-limit).reverse());
});

app.listen(PORT, () => {
  console.log(`⚔️  KashGaiden server running on http://localhost:${PORT}`);
});
