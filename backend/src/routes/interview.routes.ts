import { Router } from "express";
import { z } from "zod";
import * as interviewController from "../controllers/interview.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { validateBody } from "../middleware/validate";
import { aiLimiter } from "../middleware/rateLimiter";

const router = Router();
router.use(requireAuth);

router.get("/questions", interviewController.listQuestions);
router.post(
  "/attempts",
  validateBody(z.object({ questionId: z.string().uuid(), status: z.enum(["solved", "attempted", "skipped"]), notes: z.string().optional() })),
  interviewController.recordAttempt
);
router.get("/progress", interviewController.progress);
router.post(
  "/mock/turn",
  aiLimiter,
  validateBody(
    z.object({
      category: z.enum(["DSA", "SQL", "SYSTEM_DESIGN", "BEHAVIORAL"]),
      transcript: z.array(z.object({ role: z.enum(["interviewer", "candidate"]), content: z.string() })).optional(),
    })
  ),
  interviewController.mockInterviewTurn
);

export default router;
