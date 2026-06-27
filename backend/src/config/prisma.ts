import { PrismaClient } from "@prisma/client";
import { logger } from "./logger";

export const prisma = new PrismaClient({
  log: [
    { level: "warn", emit: "event" },
    { level: "error", emit: "event" },
  ],
});

prisma.$on("warn" as never, (e: unknown) => logger.warn("Prisma warning", { e }));
prisma.$on("error" as never, (e: unknown) => logger.error("Prisma error", { e }));
