import { Router } from "express";
import { z } from "zod";
import * as codingController from "../controllers/coding.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { validateBody } from "../middleware/validate";

const router = Router();
router.use(requireAuth);

router.get("/stats", codingController.getStats);
router.put("/handles", validateBody(z.object({ leetcodeHandle: z.string().optional(), githubHandle: z.string().optional() })), codingController.setHandles);
router.post("/sync", codingController.sync);

export default router;
