import pdfParse from "pdf-parse";
import { prisma } from "../config/prisma";
import { uploadResumeBuffer } from "./cloudinary.service";
import { generateJSON } from "./ai.service";
import { ApiError } from "../utils/ApiError";

interface AnalysisResult {
  atsScore: number;
  missingSkills: string[];
  grammarIssues: { message: string; suggestion: string }[];
  keywords: string[];
  suggestions: string[];
}

const ANALYSIS_PROMPT = `You are an ATS (Applicant Tracking System) and resume expert reviewing a resume for a
software engineering / technology internship. Analyze the resume text below and return a JSON object with
exactly this shape:

{
  "atsScore": <integer 0-100, how well this resume would pass ATS keyword/format screening>,
  "missingSkills": [<array of up to 8 in-demand technical skills/keywords that are absent but expected for this candidate's apparent target roles>],
  "grammarIssues": [{ "message": <short description of the issue>, "suggestion": <how to fix it> }, ... up to 6],
  "keywords": [<array of strong keywords/skills already present that should be kept/emphasized, up to 10>],
  "suggestions": [<array of up to 6 concrete, actionable suggestions to improve the resume>]
}

Resume text:
"""
{{RESUME_TEXT}}
"""`;

export async function analyzeResumeBuffer(userId: string, buffer: Buffer, fileName: string) {
  const parsed = await pdfParse(buffer).catch(() => {
    throw ApiError.badRequest("Could not read this PDF. Please upload a text-based (not scanned) resume.");
  });

  const rawText = parsed.text.trim();
  if (rawText.length < 50) {
    throw ApiError.badRequest("This PDF doesn't contain enough readable text to analyze.");
  }

  const fileUrl = await uploadResumeBuffer(buffer, fileName);

  const analysis = await generateJSON<AnalysisResult>([
    { role: "user", content: ANALYSIS_PROMPT.replace("{{RESUME_TEXT}}", rawText.slice(0, 12000)) },
  ]);

  const resume = await prisma.resume.create({
    data: {
      userId,
      fileName,
      fileUrl,
      rawText,
      atsScore: clamp(analysis.atsScore, 0, 100),
      missingSkills: analysis.missingSkills ?? [],
      grammarIssues: analysis.grammarIssues ?? [],
      keywords: analysis.keywords ?? [],
      suggestions: analysis.suggestions ?? [],
    },
  });

  return resume;
}

export async function getResumeById(userId: string, resumeId: string) {
  const resume = await prisma.resume.findFirst({ where: { id: resumeId, userId } });
  if (!resume) throw ApiError.notFound("Resume not found");

  await prisma.resume.update({ where: { id: resumeId }, data: { views: { increment: 1 } } });
  return resume;
}

export async function listResumes(userId: string) {
  return prisma.resume.findMany({ where: { userId }, orderBy: { createdAt: "desc" } });
}

export async function deleteResume(userId: string, resumeId: string) {
  const resume = await prisma.resume.findFirst({ where: { id: resumeId, userId } });
  if (!resume) throw ApiError.notFound("Resume not found");
  await prisma.resume.delete({ where: { id: resumeId } });
}

function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) return min;
  return Math.max(min, Math.min(max, Math.round(value)));
}
