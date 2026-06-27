import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import * as internshipService from "../services/internship.service";

export const search = asyncHandler(async (req: Request, res: Response) => {
  const { role, location, workMode, salaryMin, skills, page, pageSize } = req.query;
  const result = await internshipService.search({
    role: role as string,
    location: location as string,
    workMode: workMode as never,
    salaryMin: salaryMin ? Number(salaryMin) : undefined,
    skills: skills ? (skills as string).split(",") : undefined,
    page: page ? Number(page) : undefined,
    pageSize: pageSize ? Number(pageSize) : undefined,
  });
  res.json(result);
});

export const getOne = asyncHandler(async (req: Request, res: Response) => {
  res.json(await internshipService.getById(req.params.id));
});

export const bookmark = asyncHandler(async (req: Request, res: Response) => {
  res.status(201).json(await internshipService.bookmark(req.user!.sub, req.params.id));
});

export const unbookmark = asyncHandler(async (req: Request, res: Response) => {
  await internshipService.unbookmark(req.user!.sub, req.params.id);
  res.status(204).send();
});

export const listBookmarks = asyncHandler(async (req: Request, res: Response) => {
  res.json(await internshipService.listBookmarks(req.user!.sub));
});
