import { Router } from "express";
import { z } from "zod";
import * as mentorController from "../controllers/mentor.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { validateBody } from "../middleware/validate";
import { aiLimiter } from "../middleware/rateLimiter";

const router = Router();
router.use(requireAuth);

router.post("/chat", aiLimiter, validateBody(z.object({ message: z.string().min(1).max(2000) })), mentorController.chat);
router.get("/history", mentorController.history);
router.delete("/history", mentorController.clear);

export default router;
