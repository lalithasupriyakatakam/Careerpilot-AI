import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import * as analyticsService from "../services/analytics.service";

export const dashboard = asyncHandler(async (req: Request, res: Response) => {
  res.json(await analyticsService.getDashboard(req.user!.sub));
});
