import Redis from 'ioredis';
import dotenv from 'dotenv';

dotenv.config();

const redisUrl = (process.env.REDIS_URL || 'redis://127.0.0.1:6379').trim();

export const redisClient = new Redis(redisUrl, {
  maxRetriesPerRequest: 1,
  connectTimeout: 2000,
  enableOfflineQueue: false,
  lazyConnect: true,
  retryStrategy: (times) => (times > 2 ? null : Math.min(times * 500, 1500)),
});

redisClient.on('error', (err) => {
  console.warn('[Redis cache warning]', err?.message || err);
});

const ensureReady = async () => {
  if (redisClient.status === 'ready') return true;
  if (redisClient.status === 'wait') {
    try {
      await Promise.race([
        redisClient.connect(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Redis connect timeout')), 2000)),
      ]);
      return redisClient.status === 'ready';
    } catch {
      return false;
    }
  }
  return false;
};

export const getCache = async (key) => {
  try {
    if (!(await ensureReady())) return null;
    const raw = await redisClient.get(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const setCache = async (key, value, ttlSeconds = 300) => {
  try {
    if (!(await ensureReady())) return false;
    await redisClient.set(key, JSON.stringify(value), 'EX', ttlSeconds);
    return true;
  } catch {
    return false;
  }
};

// Uses non-blocking SCAN instead of KEYS * for production safety
export const invalidateCacheByPrefix = async (prefix) => {
  try {
    if (!(await ensureReady())) return 0;
    let cursor = '0';
    let deleted = 0;
    do {
      const [nextCursor, keys] = await redisClient.scan(
        cursor,
        'MATCH',
        `${prefix}*`,
        'COUNT',
        100
      );
      cursor = nextCursor;
      if (keys.length > 0) {
        await redisClient.del(...keys);
        deleted += keys.length;
      }
    } while (cursor !== '0');
    return deleted;
  } catch {
    return 0;
  }
};
