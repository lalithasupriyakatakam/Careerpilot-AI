import multer from "multer";
import { ApiError } from "../utils/ApiError";

const storage = multer.memoryStorage();

export const uploadResume = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (_req, file, cb) => {
    if (file.mimetype !== "application/pdf") {
      return cb(ApiError.badRequest("Only PDF files are accepted") as unknown as Error);
    }
    cb(null, true);
  },
});
