import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import * as roadmapService from "../services/roadmap.service";

export const create = asyncHandler(async (req: Request, res: Response) => {
  res.status(201).json(await roadmapService.createRoadmap(req.user!.sub, req.body.targetRole));
});

export const list = asyncHandler(async (req: Request, res: Response) => {
  res.json(await roadmapService.listRoadmaps(req.user!.sub));
});

export const updateStep = asyncHandler(async (req: Request, res: Response) => {
  const { skill, status } = req.body;
  res.json(await roadmapService.updateStepStatus(req.user!.sub, req.params.id, skill, status));
});
