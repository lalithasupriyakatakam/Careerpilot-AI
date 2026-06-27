import { Router } from "express";
import { z } from "zod";
import * as generateController from "../controllers/generate.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { validateBody } from "../middleware/validate";
import { aiLimiter } from "../middleware/rateLimiter";

const router = Router();
router.use(requireAuth, aiLimiter);

router.post(
  "/summary",
  validateBody(z.object({ role: z.string(), yearsExperience: z.string(), highlights: z.string() })),
  generateController.summary
);

router.post(
  "/experience-bullets",
  validateBody(z.object({ role: z.string(), company: z.string(), rawDescription: z.string() })),
  generateController.experienceBullets
);

router.post(
  "/skills",
  validateBody(z.object({ targetRole: z.string(), knownSkills: z.array(z.string()) })),
  generateController.skills
);

router.post(
  "/cover-letter",
  validateBody(
    z.object({
      company: z.string(),
      role: z.string(),
      resumeSummary: z.string(),
      whyThisCompany: z.string().optional(),
    })
  ),
  generateController.coverLetter
);

export default router;
