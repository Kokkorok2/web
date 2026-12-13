// Кеш запитів: in-memory Map + дублювання в localStorage (переживає перезавантаження)
export class RequestCache {
  #memory = new Map();

  constructor({ ttl = 60_000, storageKey = 'itcourses:cache' } = {}) {
    this.ttl = ttl;
    this.storageKey = storageKey;
    this.#restore();
  }

  get(key) {
    const entry = this.#memory.get(key);
    if (!entry) return undefined;
    if (Date.now() - entry.time > this.ttl) {
      this.#memory.delete(key);
      this.#persist();
      return undefined;
    }
    return entry.value;
  }

  set(key, value) {
    this.#memory.set(key, { value, time: Date.now() });
    this.#persist();
  }

  // Скидає всі записи, ключ яких починається з prefix (після POST/PATCH)
  invalidate(prefix) {
    for (const key of [...this.#memory.keys()]) {
      if (key.startsWith(prefix)) this.#memory.delete(key);
    }
    this.#persist();
  }

  #restore() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (raw) this.#memory = new Map(Object.entries(JSON.parse(raw)));
    } catch {
      // сховище недоступне або пошкоджене: працюємо лише в пам'яті
    }
  }

  #persist() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(Object.fromEntries(this.#memory)));
    } catch {
      // переповнене сховище не повинно ламати застосунок
    }
  }
}
