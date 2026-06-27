import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import * as codingService from "../services/coding.service";

export const getStats = asyncHandler(async (req: Request, res: Response) => {
  res.json(await codingService.getStats(req.user!.sub));
});

export const setHandles = asyncHandler(async (req: Request, res: Response) => {
  const { leetcodeHandle, githubHandle } = req.body;
  res.json(await codingService.setHandles(req.user!.sub, leetcodeHandle, githubHandle));
});

export const sync = asyncHandler(async (req: Request, res: Response) => {
  res.json(await codingService.syncStats(req.user!.sub));
});
