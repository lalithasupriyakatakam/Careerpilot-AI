import { prisma } from "../config/prisma";
import { generateText, ChatMessage } from "./ai.service";

const MENTOR_SYSTEM_PROMPT = `You are CareerPilot AI's career mentor, helping a student land a software engineering
or technology internship. You have access to context about their resumes, applications, and skills below.
Be direct, specific, and practical — give concrete next actions, not generic encouragement. Keep responses
under 200 words unless the question genuinely requires more depth. Never fabricate facts about the student
that aren't in their context.`;

async function buildUserContext(userId: string): Promise<string> {
  const [latestResume, applications] = await Promise.all([
    prisma.resume.findFirst({ where: { userId }, orderBy: { createdAt: "desc" } }),
    prisma.application.findMany({ where: { userId } }),
  ]);

  const lines: string[] = [];

  if (latestResume) {
    lines.push(`Latest resume ATS score: ${latestResume.atsScore ?? "not yet analyzed"}/100.`);
    if (latestResume.missingSkills.length) {
      lines.push(`Missing skills flagged: ${latestResume.missingSkills.join(", ")}.`);
    }
  } else {
    lines.push("Student has not uploaded a resume for analysis yet.");
  }

  if (applications.length) {
    const byStage = applications.reduce<Record<string, number>>((acc, a) => {
      acc[a.stage] = (acc[a.stage] ?? 0) + 1;
      return acc;
    }, {});
    lines.push(
      `Application pipeline: ${Object.entries(byStage)
        .map(([stage, count]) => `${count} ${stage}`)
        .join(", ")}.`
    );
  } else {
    lines.push("Student has not logged any internship applications yet.");
  }

  return lines.join("\n");
}

export async function sendMessage(userId: string, message: string) {
  await prisma.mentorChat.create({ data: { userId, role: "user", content: message } });

  const history = await prisma.mentorChat.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
    take: 20, // recent context window
  });

  const context = await buildUserContext(userId);

  const messages: ChatMessage[] = [
    { role: "system", content: `${MENTOR_SYSTEM_PROMPT}\n\nStudent context:\n${context}` },
    ...history.map((h) => ({ role: h.role as "user" | "assistant", content: h.content })),
  ];

  const reply = await generateText(messages, { maxTokens: 400 });

  await prisma.mentorChat.create({ data: { userId, role: "assistant", content: reply } });

  return reply;
}

export async function getHistory(userId: string) {
  return prisma.mentorChat.findMany({ where: { userId }, orderBy: { createdAt: "asc" } });
}

export async function clearHistory(userId: string) {
  await prisma.mentorChat.deleteMany({ where: { userId } });
}
