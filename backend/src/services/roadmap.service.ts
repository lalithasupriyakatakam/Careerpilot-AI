import { prisma } from "../config/prisma";
import { generateJSON } from "./ai.service";
import { ApiError } from "../utils/ApiError";

interface RoadmapStep {
  skill: string;
  status: "not_started" | "in_progress" | "done";
  order: number;
}

// Common roadmaps used as instant fallbacks; AI is used to tailor/expand them
const TEMPLATES: Record<string, string[]> = {
  "backend engineer": ["Python", "SQL", "Node.js", "Docker", "AWS", "System Design"],
  "frontend engineer": ["HTML/CSS", "JavaScript", "React", "TypeScript", "Testing", "Performance"],
  "data analyst": ["Excel", "SQL", "Python (pandas)", "Statistics", "Tableau/PowerBI", "A/B Testing"],
};

export async function createRoadmap(userId: string, targetRole: string) {
  const key = targetRole.toLowerCase().trim();
  let skills = TEMPLATES[key];

  if (!skills) {
    try {
      const result = await generateJSON<{ skills: string[] }>([
        {
          role: "user",
          content: `List 5-8 skills, in learning order, for someone becoming a "${targetRole}". Return JSON: {"skills": ["...", ...]}`,
        },
      ]);
      skills = result.skills;
    } catch {
      skills = ["Core fundamentals", "Tooling", "Frameworks", "Testing", "Deployment", "System Design"];
    }
  }

  const steps: RoadmapStep[] = skills.map((skill, i) => ({ skill, status: "not_started", order: i }));

  return prisma.skillRoadmap.create({ data: { userId, targetRole, steps: steps as object } });
}

export async function listRoadmaps(userId: string) {
  return prisma.skillRoadmap.findMany({ where: { userId }, orderBy: { createdAt: "desc" } });
}

export async function updateStepStatus(userId: string, roadmapId: string, skill: string, status: RoadmapStep["status"]) {
  const roadmap = await prisma.skillRoadmap.findFirst({ where: { id: roadmapId, userId } });
  if (!roadmap) throw ApiError.notFound("Roadmap not found");

  const steps = (roadmap.steps as unknown as RoadmapStep[]).map((s) =>
    s.skill === skill ? { ...s, status } : s
  );

  return prisma.skillRoadmap.update({ where: { id: roadmapId }, data: { steps: steps as object } });
}
