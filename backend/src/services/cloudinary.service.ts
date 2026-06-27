import { v2 as cloudinary } from "cloudinary";
import { env } from "../config/env";

cloudinary.config({
  cloud_name: env.cloudinary.cloudName,
  api_key: env.cloudinary.apiKey,
  api_secret: env.cloudinary.apiSecret,
});

export async function uploadResumeBuffer(buffer: Buffer, filename: string): Promise<string> {
  if (!env.cloudinary.cloudName) {
    // Dev fallback: no Cloudinary configured — return a placeholder reference.
    return `local://uploads/${Date.now()}-${filename}`;
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "careerpilot/resumes", resource_type: "auto", public_id: filename.replace(/\.[^/.]+$/, "") },
      (error, result) => {
        if (error || !result) return reject(error);
        resolve(result.secure_url);
      }
    );
    stream.end(buffer);
  });
}
