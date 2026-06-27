import { prisma } from "../config/prisma";
import { ApiError } from "../utils/ApiError";
import { WorkMode } from "@prisma/client";

interface CreateInternshipInput {
  title: string;
  company: string;
  location: string;
  workMode: WorkMode;
  skills: string[];
  salaryMin?: number;
  salaryMax?: number;
  description: string;
  applyUrl: string;
}

export async function addInternship(input: CreateInternshipInput) {
  return prisma.internship.create({ data: input });
}

export async function deactivateInternship(id: string) {
  return prisma.internship.update({ where: { id }, data: { isActive: false } });
}

export async function listUsers(page = 1, pageSize = 25) {
  const [users, total] = await Promise.all([
    prisma.user.findMany({
      select: { id: true, email: true, name: true, role: true, isEmailVerified: true, createdAt: true },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.user.count(),
  ]);
  return { users, total, page, pageSize };
}

export async function setUserRole(userId: string, role: "STUDENT" | "ADMIN") {
  return prisma.user.update({ where: { id: userId }, data: { role } });
}

export async function listReports(status?: string) {
  return prisma.report.findMany({ where: status ? { status } : {}, orderBy: { createdAt: "desc" } });
}

export async function resolveReport(reportId: string, status: "reviewed" | "dismissed") {
  const report = await prisma.report.findUnique({ where: { id: reportId } });
  if (!report) throw ApiError.notFound("Report not found");
  return prisma.report.update({ where: { id: reportId }, data: { status } });
}

export async function platformAnalytics() {
  const [userCount, applicationCount, internshipCount, resumeCount] = await Promise.all([
    prisma.user.count(),
    prisma.application.count(),
    prisma.internship.count({ where: { isActive: true } }),
    prisma.resume.count(),
  ]);
  return { userCount, applicationCount, internshipCount, resumeCount };
}
