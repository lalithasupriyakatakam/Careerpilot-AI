import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import * as generateService from "../services/generate.service";

export const summary = asyncHandler(async (req: Request, res: Response) => {
  const output = await generateService.generateSummary(req.user!.sub, req.body);
  res.json({ output });
});

export const experienceBullets = asyncHandler(async (req: Request, res: Response) => {
  const output = await generateService.generateExperienceBullets(req.user!.sub, req.body);
  res.json({ output });
});

export const skills = asyncHandler(async (req: Request, res: Response) => {
  const output = await generateService.generateSkillsSection(req.user!.sub, req.body);
  res.json({ output });
});

export const coverLetter = asyncHandler(async (req: Request, res: Response) => {
  const output = await generateService.generateCoverLetter(req.user!.sub, req.body);
  res.json({ output });
});
