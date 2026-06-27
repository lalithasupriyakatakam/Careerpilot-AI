import { prisma } from "../config/prisma";
import { ApiError } from "../utils/ApiError";
import { ApplicationStage } from "@prisma/client";

interface CreateApplicationInput {
  companyName: string;
  roleTitle: string;
  internshipId?: string;
  notes?: string;
}

export async function createApplication(userId: string, input: CreateApplicationInput) {
  const application = await prisma.application.create({
    data: {
      userId,
      companyName: input.companyName,
      roleTitle: input.roleTitle,
      internshipId: input.internshipId,
      notes: input.notes,
      stage: ApplicationStage.APPLIED,
      stageHistory: { create: { stage: ApplicationStage.APPLIED } },
    },
    include: { stageHistory: true },
  });
  return application;
}

// Returns applications grouped by stage, ready for a Kanban board UI
export async function getBoard(userId: string) {
  const applications = await prisma.application.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    include: { internship: true },
  });

  const board: Record<ApplicationStage, typeof applications> = {
    APPLIED: [],
    ASSESSMENT: [],
    INTERVIEW: [],
    OFFER: [],
    REJECTED: [],
  };

  for (const app of applications) {
    board[app.stage].push(app);
  }

  return board;
}

export async function listApplications(userId: string) {
  return prisma.application.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    include: { internship: true },
  });
}

const STAGE_ORDER: ApplicationStage[] = ["APPLIED", "ASSESSMENT", "INTERVIEW", "OFFER", "REJECTED"];

export async function moveStage(userId: string, applicationId: string, newStage: ApplicationStage) {
  const application = await prisma.application.findFirst({ where: { id: applicationId, userId } });
  if (!application) throw ApiError.notFound("Application not found");

  if (!STAGE_ORDER.includes(newStage)) {
    throw ApiError.badRequest(`Invalid stage: ${newStage}`);
  }

  const updated = await prisma.application.update({
    where: { id: applicationId },
    data: {
      stage: newStage,
      stageHistory: { create: { stage: newStage } },
    },
    include: { stageHistory: { orderBy: { changedAt: "asc" } } },
  });

  return updated;
}

export async function updateApplication(
  userId: string,
  applicationId: string,
  data: { companyName?: string; roleTitle?: string; notes?: string }
) {
  const application = await prisma.application.findFirst({ where: { id: applicationId, userId } });
  if (!application) throw ApiError.notFound("Application not found");

  return prisma.application.update({ where: { id: applicationId }, data });
}

export async function deleteApplication(userId: string, applicationId: string) {
  const application = await prisma.application.findFirst({ where: { id: applicationId, userId } });
  if (!application) throw ApiError.notFound("Application not found");
  await prisma.application.delete({ where: { id: applicationId } });
}

// Powers the Analytics Dashboard's funnel metrics
export async function getFunnelStats(userId: string) {
  const applications = await prisma.application.findMany({ where: { userId } });
  const total = applications.length;
  const counts = STAGE_ORDER.reduce((acc, stage) => {
    acc[stage] = applications.filter((a) => a.stage === stage).length;
    return acc;
  }, {} as Record<ApplicationStage, number>);

  const reachedAssessment = counts.ASSESSMENT + counts.INTERVIEW + counts.OFFER;
  const reachedInterview = counts.INTERVIEW + counts.OFFER;

  return {
    total,
    counts,
    oaSuccessRate: total ? Math.round((reachedAssessment / total) * 100) : 0,
    interviewRate: total ? Math.round((reachedInterview / total) * 100) : 0,
    offerRate: total ? Math.round((counts.OFFER / total) * 100) : 0,
  };
}
