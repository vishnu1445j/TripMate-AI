import { createHash } from 'node:crypto';
import RateLimit from '../models/RateLimit.js';

const DUPLICATE_KEY = 11000;

/**
 * Counts for express-rate-limit, kept in the database. Online the API runs as several copies that come and go,
 * so a count in memory would start again all the time.
 */
export function createLimitStore(name) {
  let windowMs;
  // Hashed, so the database holds no list of addresses and emails.
  const idOf = (key) => `${name}:${createHash('sha256').update(key).digest('base64url')}`;

  async function increment(key) {
    const now = new Date();
    const running = { $gt: ['$resetTime', now] };
    const count = () =>
      RateLimit.findOneAndUpdate(
        { _id: idOf(key) },
        [
          {
            $set: {
              hits: { $cond: [running, { $add: ['$hits', 1] }, 1] },
              resetTime: { $cond: [running, '$resetTime', new Date(now.getTime() + windowMs)] },
            },
          },
        ],
        { upsert: true, returnDocument: 'after', updatePipeline: true }
      ).lean();
    // Two first requests at the same moment: one creates the row, the other has to count again.
    const { hits, resetTime } = await count().catch((error) => {
      if (error.code === DUPLICATE_KEY) return count();
      throw error;
    });
    return { totalHits: hits, resetTime };
  }

  return {
    init: (options) => { windowMs = options.windowMs; },
    increment,
    decrement: async (key) => { await RateLimit.updateOne({ _id: idOf(key), hits: { $gt: 0 } }, { $inc: { hits: -1 } }); },
    resetKey: async (key) => { await RateLimit.deleteOne({ _id: idOf(key) }); },
  };
}
