import { prisma } from "../config/prisma";
import { getFunnelStats } from "./application.service";

export async function getDashboard(userId: string) {
  const [funnel, resumes, codingStats, roadmaps] = await Promise.all([
    getFunnelStats(userId),
    prisma.resume.findMany({ where: { userId }, select: { atsScore: true, views: true, createdAt: true } }),
    prisma.codingStats.findUnique({ where: { userId } }),
    prisma.skillRoadmap.findMany({ where: { userId } }),
  ]);

  const resumeViews = resumes.reduce((sum, r) => sum + r.views, 0);
  const latestAtsScore = resumes[0]?.atsScore ?? null;

  const skillsProgress = roadmaps.map((r) => {
    const steps = r.steps as unknown as { status: string }[];
    const done = steps.filter((s) => s.status === "done").length;
    return { targetRole: r.targetRole, progressPercent: steps.length ? Math.round((done / steps.length) * 100) : 0 };
  });

  return {
    applicationsSent: funnel.total,
    oaSuccessRate: funnel.oaSuccessRate,
    interviewRate: funnel.interviewRate,
    offerRate: funnel.offerRate,
    stageBreakdown: funnel.counts,
    resumeViews,
    latestAtsScore,
    codingStreak: codingStats?.currentStreak ?? 0,
    problemsSolved: codingStats?.problemsSolved ?? 0,
    skillsProgress,
  };
}
