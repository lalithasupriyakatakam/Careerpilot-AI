import { Router } from "express";
import * as resumeController from "../controllers/resume.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { uploadResume } from "../middleware/upload";
import { aiLimiter } from "../middleware/rateLimiter";

const router = Router();
router.use(requireAuth);

router.post("/upload", aiLimiter, uploadResume.single("resume"), resumeController.uploadAndAnalyze);
router.get("/", resumeController.list);
router.get("/:id", resumeController.getOne);
router.delete("/:id", resumeController.remove);

export default router;
