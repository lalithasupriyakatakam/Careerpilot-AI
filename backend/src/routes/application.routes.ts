import { Router } from "express";
import { z } from "zod";
import * as applicationController from "../controllers/application.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { validateBody } from "../middleware/validate";

const router = Router();
router.use(requireAuth);

const createSchema = z.object({
  companyName: z.string().min(1),
  roleTitle: z.string().min(1),
  internshipId: z.string().uuid().optional(),
  notes: z.string().optional(),
});

const stageSchema = z.object({
  stage: z.enum(["APPLIED", "ASSESSMENT", "INTERVIEW", "OFFER", "REJECTED"]),
});

const updateSchema = z.object({
  companyName: z.string().min(1).optional(),
  roleTitle: z.string().min(1).optional(),
  notes: z.string().optional(),
});

router.post("/", validateBody(createSchema), applicationController.create);
router.get("/board", applicationController.board);
router.get("/stats", applicationController.stats);
router.get("/", applicationController.list);
router.patch("/:id/stage", validateBody(stageSchema), applicationController.moveStage);
router.patch("/:id", validateBody(updateSchema), applicationController.update);
router.delete("/:id", applicationController.remove);

export default router;
