import { Router } from "express";
import { z } from "zod";
import * as adminController from "../controllers/admin.controller";
import { requireAuth, requireRole } from "../middleware/auth.middleware";
import { validateBody } from "../middleware/validate";

const router = Router();
router.use(requireAuth, requireRole("ADMIN"));

const internshipSchema = z.object({
  title: z.string(),
  company: z.string(),
  location: z.string(),
  workMode: z.enum(["REMOTE", "HYBRID", "ONSITE"]),
  skills: z.array(z.string()),
  salaryMin: z.number().optional(),
  salaryMax: z.number().optional(),
  description: z.string(),
  applyUrl: z.string().url(),
});

router.post("/internships", validateBody(internshipSchema), adminController.addInternship);
router.patch("/internships/:id/deactivate", adminController.deactivateInternship);

router.get("/users", adminController.listUsers);
router.patch("/users/:id/role", validateBody(z.object({ role: z.enum(["STUDENT", "ADMIN"]) })), adminController.setUserRole);

router.get("/reports", adminController.listReports);
router.patch("/reports/:id", validateBody(z.object({ status: z.enum(["reviewed", "dismissed"]) })), adminController.resolveReport);

router.get("/analytics", adminController.analytics);

export default router;
