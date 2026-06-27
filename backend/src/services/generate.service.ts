import { prisma } from "../config/prisma";
import { generateText } from "./ai.service";

interface SummaryInput {
  role: string;
  yearsExperience: string;
  highlights: string;
}
interface BulletInput {
  role: string;
  company: string;
  rawDescription: string;
}
interface SkillsInput {
  targetRole: string;
  knownSkills: string[];
}
interface CoverLetterInput {
  company: string;
  role: string;
  resumeSummary: string;
  whyThisCompany?: string;
}

async function logAndReturn(userId: string, type: string, input: unknown, output: string) {
  await prisma.generatedContent.create({ data: { userId, type, input: input as object, output } });
  return output;
}

export async function generateSummary(userId: string, input: SummaryInput) {
  const prompt = `Write a 2-3 sentence professional resume summary for a candidate targeting "${input.role}" roles.
Experience level: ${input.yearsExperience}. Key highlights to weave in: ${input.highlights}.
Tone: confident, specific, no buzzword filler like "results-driven" or "team player". Return only the summary text.`;
  const output = await generateText([{ role: "user", content: prompt }], { maxTokens: 200 });
  return logAndReturn(userId, "summary", input, output);
}

export async function generateExperienceBullets(userId: string, input: BulletInput) {
  const prompt = `Convert this rough description of a role into 3-4 resume bullet points using strong action verbs
and quantified impact where plausible. Role: ${input.role} at ${input.company}.
Rough description: "${input.rawDescription}"
Return only the bullets, one per line, starting with "- ". No header, no extra commentary.`;
  const output = await generateText([{ role: "user", content: prompt }], { maxTokens: 300 });
  return logAndReturn(userId, "experience_bullet", input, output);
}

export async function generateSkillsSection(userId: string, input: SkillsInput) {
  const prompt = `Given a candidate targeting "${input.targetRole}" roles with known skills [${input.knownSkills.join(
    ", "
  )}], produce a clean, categorized resume Skills section (e.g. "Languages:", "Frameworks:", "Tools:").
Only include the candidate's known skills plus directly adjacent/standard tools they'd plausibly also know
(e.g. if they know React, it's fine to imply npm). Do not invent unrelated skills. Return only the formatted section.`;
  const output = await generateText([{ role: "user", content: prompt }], { maxTokens: 250 });
  return logAndReturn(userId, "skills", input, output);
}

export async function generateCoverLetter(userId: string, input: CoverLetterInput) {
  const prompt = `Write a concise, specific cover letter (under 300 words) for a "${input.role}" position at ${input.company}.
Candidate background summary: "${input.resumeSummary}".
${input.whyThisCompany ? `Why this company matters to the candidate: "${input.whyThisCompany}".` : ""}
Avoid generic phrases like "I am writing to express my interest". Open with something specific. Return only the letter body, no salutation boilerplate beyond a simple greeting and sign-off.`;
  const output = await generateText([{ role: "user", content: prompt }], { maxTokens: 500 });
  return logAndReturn(userId, "cover_letter", input, output);
}
