import { prisma } from "../config/prisma";
import { ApiError } from "../utils/ApiError";
import { Prisma, WorkMode } from "@prisma/client";

export interface InternshipFilters {
  role?: string;
  location?: string;
  skills?: string[];
  salaryMin?: number;
  workMode?: WorkMode;
  page?: number;
  pageSize?: number;
}

export async function search(filters: InternshipFilters) {
  const page = filters.page ?? 1;
  const pageSize = Math.min(filters.pageSize ?? 20, 50);

  const where: Prisma.InternshipWhereInput = {
    isActive: true,
    ...(filters.role && { title: { contains: filters.role, mode: "insensitive" } }),
    ...(filters.location && { location: { contains: filters.location, mode: "insensitive" } }),
    ...(filters.workMode && { workMode: filters.workMode }),
    ...(filters.salaryMin && { salaryMin: { gte: filters.salaryMin } }),
    ...(filters.skills?.length && { skills: { hasSome: filters.skills } }),
  };

  const [items, total] = await Promise.all([
    prisma.internship.findMany({
      where,
      orderBy: { postedAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.internship.count({ where }),
  ]);

  return { items, total, page, pageSize, totalPages: Math.ceil(total / pageSize) };
}

export async function getById(id: string) {
  const internship = await prisma.internship.findUnique({ where: { id } });
  if (!internship) throw ApiError.notFound("Internship not found");
  return internship;
}

export async function bookmark(userId: string, internshipId: string) {
  await getById(internshipId);
  return prisma.bookmark.upsert({
    where: { userId_internshipId: { userId, internshipId } },
    create: { userId, internshipId },
    update: {},
  });
}

export async function unbookmark(userId: string, internshipId: string) {
  await prisma.bookmark.deleteMany({ where: { userId, internshipId } });
}

export async function listBookmarks(userId: string) {
  return prisma.bookmark.findMany({ where: { userId }, include: { internship: true }, orderBy: { createdAt: "desc" } });
}
