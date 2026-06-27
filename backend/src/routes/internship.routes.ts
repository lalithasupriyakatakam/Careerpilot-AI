import { Router } from "express";
import * as internshipController from "../controllers/internship.controller";
import { requireAuth } from "../middleware/auth.middleware";

const router = Router();

router.get("/", internshipController.search); // public browse
router.get("/bookmarks", requireAuth, internshipController.listBookmarks);
router.get("/:id", internshipController.getOne);
router.post("/:id/bookmark", requireAuth, internshipController.bookmark);
router.delete("/:id/bookmark", requireAuth, internshipController.unbookmark);

export default router;
