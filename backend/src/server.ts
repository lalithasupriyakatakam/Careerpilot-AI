import { app } from "./app";
import { env } from "./config/env";
import { logger } from "./config/logger";
import { connectRedis } from "./config/redis";
import { prisma } from "./config/prisma";

async function main() {
  await connectRedis();
  await prisma.$connect();

  app.listen(env.port, () => {
    logger.info(`CareerPilot AI backend listening on port ${env.port} [${env.nodeEnv}]`);
  });
}

main().catch((err) => {
  logger.error("Failed to start server", { err });
  process.exit(1);
});

process.on("SIGTERM", async () => {
  await prisma.$disconnect();
  process.exit(0);
});
