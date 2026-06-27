import Redis from "ioredis";
import { env } from "./env";
import { logger } from "./logger";

export const redis = new Redis(env.redisUrl, {
  maxRetriesPerRequest: 3,
  lazyConnect: true,
});

redis.on("error", (err) => logger.error("Redis connection error", { err: err.message }));

export async function connectRedis() {
  try {
    await redis.connect();
    logger.info("Redis connected");
  } catch (err) {
    logger.warn("Redis unavailable, continuing without cache", { err });
  }
}
