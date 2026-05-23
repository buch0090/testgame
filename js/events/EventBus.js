// Central event bus — decoupled from Phaser, can be used anywhere
class EventBus {
  constructor() {
    this.listeners = {};
    this.playerId = null;
    this.serverUrl = window.location.origin;
  }

  on(event, fn) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(fn);
    return () => this.off(event, fn);
  }

  off(event, fn) {
    if (!this.listeners[event]) return;
    this.listeners[event] = this.listeners[event].filter(f => f !== fn);
  }

  emit(event, data = {}) {
    const payload = { ...data, timestamp: Date.now() };
    console.log(`[Event] ${event}`, payload);

    // Notify local listeners
    if (this.listeners[event]) {
      this.listeners[event].forEach(fn => fn(payload));
    }

    // Wildcard listeners
    if (this.listeners['*']) {
      this.listeners['*'].forEach(fn => fn(event, payload));
    }

    // Send to server for logging + webhook dispatch
    this.sendToServer(event, payload);
  }

  async sendToServer(eventType, eventData) {
    try {
      await fetch(`${this.serverUrl}/api/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          player_id: this.playerId,
          event_type: eventType,
          event_data: eventData
        })
      });
    } catch (e) {
      // Silent fail — game continues regardless
    }
  }

  setPlayer(id) {
    this.playerId = id;
  }
}

// Singleton
const eventBus = new EventBus();
export default eventBus;
