import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import * as resumeService from "../services/resume.service";
import { ApiError } from "../utils/ApiError";

export const uploadAndAnalyze = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) throw ApiError.badRequest("No file uploaded. Attach a PDF under field name 'resume'.");
  const resume = await resumeService.analyzeResumeBuffer(req.user!.sub, req.file.buffer, req.file.originalname);
  res.status(201).json(resume);
});

export const list = asyncHandler(async (req: Request, res: Response) => {
  const resumes = await resumeService.listResumes(req.user!.sub);
  res.json(resumes);
});

export const getOne = asyncHandler(async (req: Request, res: Response) => {
  const resume = await resumeService.getResumeById(req.user!.sub, req.params.id);
  res.json(resume);
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  await resumeService.deleteResume(req.user!.sub, req.params.id);
  res.status(204).send();
});
