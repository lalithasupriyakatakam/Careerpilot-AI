import { prisma } from "../config/prisma";
import { generateText } from "./ai.service";
import { QuestionCategory } from "@prisma/client";

export async function listQuestions(category?: QuestionCategory, difficulty?: string) {
  return prisma.question.findMany({
    where: { ...(category && { category }), ...(difficulty && { difficulty }) },
    orderBy: { title: "asc" },
  });
}

export async function recordAttempt(userId: string, questionId: string, status: string, notes?: string) {
  return prisma.attempt.create({ data: { userId, questionId, status, notes } });
}

export async function getUserProgress(userId: string) {
  const attempts = await prisma.attempt.findMany({ where: { userId }, include: { question: true } });
  const solved = attempts.filter((a) => a.status === "solved");

  const byCategory = solved.reduce<Record<string, number>>((acc, a) => {
    acc[a.question.category] = (acc[a.question.category] ?? 0) + 1;
    return acc;
  }, {});

  return { totalSolved: solved.length, byCategory };
}

// AI Mock Interviewer: stateless turn-based interview simulation.
// The client sends the running transcript; we return the interviewer's next line.
export async function mockInterviewTurn(
  category: QuestionCategory,
  transcript: { role: "interviewer" | "candidate"; content: string }[]
) {
  const system = `You are conducting a mock ${category.replace("_", " ")} interview for a software engineering
internship candidate. Ask one question at a time, follow up on weak or vague answers, and stay realistic —
do not give away answers. If the transcript is empty, open with a first question. Keep each message under 80 words.`;

  const messages = transcript.map((t) => ({
    role: t.role === "interviewer" ? ("assistant" as const) : ("user" as const),
    content: t.content,
  }));

  if (messages.length === 0) {
    messages.push({ role: "user", content: "(interview is starting — ask your first question)" });
  }

  return generateText([{ role: "system", content: system }, ...messages], { maxTokens: 200 });
}
