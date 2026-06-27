import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import * as interviewService from "../services/interview.service";

export const listQuestions = asyncHandler(async (req: Request, res: Response) => {
  res.json(await interviewService.listQuestions(req.query.category as never, req.query.difficulty as string));
});

export const recordAttempt = asyncHandler(async (req: Request, res: Response) => {
  const { questionId, status, notes } = req.body;
  res.status(201).json(await interviewService.recordAttempt(req.user!.sub, questionId, status, notes));
});

export const progress = asyncHandler(async (req: Request, res: Response) => {
  res.json(await interviewService.getUserProgress(req.user!.sub));
});

export const mockInterviewTurn = asyncHandler(async (req: Request, res: Response) => {
  const { category, transcript } = req.body;
  const reply = await interviewService.mockInterviewTurn(category, transcript ?? []);
  res.json({ reply });
});
