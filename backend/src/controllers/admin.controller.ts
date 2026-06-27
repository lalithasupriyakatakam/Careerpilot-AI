import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import * as adminService from "../services/admin.service";

export const addInternship = asyncHandler(async (req: Request, res: Response) => {
  res.status(201).json(await adminService.addInternship(req.body));
});

export const deactivateInternship = asyncHandler(async (req: Request, res: Response) => {
  res.json(await adminService.deactivateInternship(req.params.id));
});

export const listUsers = asyncHandler(async (req: Request, res: Response) => {
  const { page, pageSize } = req.query;
  res.json(await adminService.listUsers(page ? Number(page) : undefined, pageSize ? Number(pageSize) : undefined));
});

export const setUserRole = asyncHandler(async (req: Request, res: Response) => {
  res.json(await adminService.setUserRole(req.params.id, req.body.role));
});

export const listReports = asyncHandler(async (req: Request, res: Response) => {
  res.json(await adminService.listReports(req.query.status as string));
});

export const resolveReport = asyncHandler(async (req: Request, res: Response) => {
  res.json(await adminService.resolveReport(req.params.id, req.body.status));
});

export const analytics = asyncHandler(async (req: Request, res: Response) => {
  res.json(await adminService.platformAnalytics());
});
