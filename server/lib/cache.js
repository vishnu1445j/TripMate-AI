/** A small in-memory cache. The oldest entry goes first when it is full. */
export function createCache({ maxAgeMs, maxItems = 1000 }) {
  const items = new Map();
  return {
    get(key) {
      const item = items.get(key);
      if (item && item.expires > Date.now()) return item.value;
      items.delete(key);
      return undefined;
    },
    set(key, value) {
      items.delete(key);
      if (items.size >= maxItems) items.delete(items.keys().next().value);
      items.set(key, { value, expires: Date.now() + maxAgeMs });
      return value;
    },
  };
}
