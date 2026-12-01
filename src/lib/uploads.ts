import { promises as fs } from "fs";
import path from "path";
import { pgGetUploadedFile, pgSaveUploadedFile } from "./pg-db";

const UPLOAD_DIR = path.join(process.cwd(), "data", "uploads");

/**
 * Persist an uploaded image either in Neon PostgreSQL (required for read-only
 * serverless platforms like Vercel) or local disk in dev environments.
 */
export async function saveUploadedImage(
  filename: string,
  mimeType: string,
  bytes: Buffer
): Promise<void> {
  if (process.env.DATABASE_URL) {
    await pgSaveUploadedFile(filename, mimeType, bytes);
    return;
  }

  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, filename), bytes);
}

/**
 * Load a persisted uploaded image from Neon PostgreSQL or local disk.
 */
export async function readUploadedImage(
  filename: string,
  fallbackMimeType: string
): Promise<{ mimeType: string; data: Buffer } | null> {
  if (process.env.DATABASE_URL) {
    const pgFile = await pgGetUploadedFile(filename);
    if (pgFile) return pgFile;
  }

  try {
    const filePath = path.join(UPLOAD_DIR, filename);
    const data = await fs.readFile(filePath);
    return { mimeType: fallbackMimeType, data };
  } catch {
    return null;
  }
}
