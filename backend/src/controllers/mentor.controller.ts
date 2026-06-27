import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import * as mentorService from "../services/mentor.service";

export const chat = asyncHandler(async (req: Request, res: Response) => {
  const reply = await mentorService.sendMessage(req.user!.sub, req.body.message);
  res.json({ reply });
});

export const history = asyncHandler(async (req: Request, res: Response) => {
  const messages = await mentorService.getHistory(req.user!.sub);
  res.json(messages);
});

export const clear = asyncHandler(async (req: Request, res: Response) => {
  await mentorService.clearHistory(req.user!.sub);
  res.status(204).send();
});
