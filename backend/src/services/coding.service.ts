import { prisma } from "../config/prisma";
import { logger } from "../config/logger";

const LEETCODE_API_BASE = process.env.LEETCODE_API_BASE || "https://leetcode-stats-api.herokuapp.com";

export async function getStats(userId: string) {
  return prisma.codingStats.findUnique({ where: { userId } });
}

export async function setHandles(userId: string, leetcodeHandle?: string, githubHandle?: string) {
  return prisma.codingStats.upsert({
    where: { userId },
    create: { userId, leetcodeHandle, githubHandle },
    update: { leetcodeHandle, githubHandle },
  });
}

// Pulls latest stats from LeetCode's public stats API and GitHub's contribution data,
// then stores a merged snapshot. Designed to be called on-demand or via a scheduled job.
export async function syncStats(userId: string) {
  const existing = await prisma.codingStats.findUnique({ where: { userId } });
  if (!existing) throw new Error("No coding handles configured for this user");

  let problemsSolved = existing.problemsSolved;
  let heatmap = (existing.heatmap as Record<string, number>) ?? {};

  if (existing.leetcodeHandle) {
    try {
      const res = await fetch(`${LEETCODE_API_BASE}/${existing.leetcodeHandle}`);
      if (res.ok) {
        const data = await res.json();
        problemsSolved = data.totalSolved ?? problemsSolved;
      }
    } catch (err) {
      logger.warn("LeetCode sync failed", { err, handle: existing.leetcodeHandle });
    }
  }

  if (existing.githubHandle) {
    try {
      const res = await fetch(`https://api.github.com/users/${existing.githubHandle}/events/public`);
      if (res.ok) {
        const events = await res.json();
        const today = new Date().toISOString().slice(0, 10);
        const todayCount = Array.isArray(events)
          ? events.filter((e: { created_at: string }) => e.created_at?.startsWith(today)).length
          : 0;
        heatmap = { ...heatmap, [today]: todayCount };
      }
    } catch (err) {
      logger.warn("GitHub sync failed", { err, handle: existing.githubHandle });
    }
  }

  const { currentStreak, longestStreak } = computeStreaks(heatmap, existing.currentStreak, existing.longestStreak);

  return prisma.codingStats.update({
    where: { userId },
    data: { problemsSolved, heatmap, currentStreak, longestStreak, lastSyncedAt: new Date() },
  });
}

function computeStreaks(
  heatmap: Record<string, number>,
  prevCurrent: number,
  prevLongest: number
): { currentStreak: number; longestStreak: number } {
  const today = new Date().toISOString().slice(0, 10);
  const active = (heatmap[today] ?? 0) > 0;
  const currentStreak = active ? prevCurrent + 1 : 0;
  const longestStreak = Math.max(prevLongest, currentStreak);
  return { currentStreak, longestStreak };
}
