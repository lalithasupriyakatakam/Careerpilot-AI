import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import * as applicationService from "../services/application.service";

export const create = asyncHandler(async (req: Request, res: Response) => {
  const application = await applicationService.createApplication(req.user!.sub, req.body);
  res.status(201).json(application);
});

export const board = asyncHandler(async (req: Request, res: Response) => {
  const result = await applicationService.getBoard(req.user!.sub);
  res.json(result);
});

export const list = asyncHandler(async (req: Request, res: Response) => {
  const result = await applicationService.listApplications(req.user!.sub);
  res.json(result);
});

export const moveStage = asyncHandler(async (req: Request, res: Response) => {
  const result = await applicationService.moveStage(req.user!.sub, req.params.id, req.body.stage);
  res.json(result);
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const result = await applicationService.updateApplication(req.user!.sub, req.params.id, req.body);
  res.json(result);
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  await applicationService.deleteApplication(req.user!.sub, req.params.id);
  res.status(204).send();
});

export const stats = asyncHandler(async (req: Request, res: Response) => {
  const result = await applicationService.getFunnelStats(req.user!.sub);
  res.json(result);
});
