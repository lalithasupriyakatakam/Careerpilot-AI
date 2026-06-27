import { Router } from "express";
import { z } from "zod";
import * as roadmapController from "../controllers/roadmap.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { validateBody } from "../middleware/validate";

const router = Router();
router.use(requireAuth);

router.post("/", validateBody(z.object({ targetRole: z.string().min(1) })), roadmapController.create);
router.get("/", roadmapController.list);
router.patch(
  "/:id/step",
  validateBody(z.object({ skill: z.string(), status: z.enum(["not_started", "in_progress", "done"]) })),
  roadmapController.updateStep
);

export default router;
