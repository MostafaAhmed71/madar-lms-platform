import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";

const LOCAL_UPLOAD_DIR = path.join(process.cwd(), "uploads");

function useR2(): boolean {
  return !!(process.env.STORAGE_ENDPOINT && process.env.STORAGE_ACCESS_KEY);
}

function getS3Client() {
  return new S3Client({
    region: "auto",
    endpoint: process.env.STORAGE_ENDPOINT,
    credentials: {
      accessKeyId: process.env.STORAGE_ACCESS_KEY!,
      secretAccessKey: process.env.STORAGE_SECRET_KEY!,
    },
  });
}

export async function uploadFile(
  file: Express.Multer.File,
  folder: "videos" | "pdfs"
): Promise<string> {
  const ext = path.extname(file.originalname) || "";
  const key = `${folder}/${randomUUID()}${ext}`;

  if (useR2()) {
    const client = getS3Client();
    await client.send(
      new PutObjectCommand({
        Bucket: process.env.STORAGE_BUCKET || "madar-content",
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
      })
    );
    const publicUrl = process.env.STORAGE_PUBLIC_URL;
    return publicUrl ? `${publicUrl}/${key}` : key;
  }

  const dir = path.join(LOCAL_UPLOAD_DIR, folder);
  fs.mkdirSync(dir, { recursive: true });
  const filename = `${randomUUID()}${ext}`;
  fs.writeFileSync(path.join(dir, filename), file.buffer);
  return `/uploads/${folder}/${filename}`;
}

export function getPublicUrl(storedPath: string): string {
  if (storedPath.startsWith("http") || storedPath.startsWith("/uploads")) {
    return storedPath;
  }
  const publicUrl = process.env.STORAGE_PUBLIC_URL;
  return publicUrl ? `${publicUrl}/${storedPath}` : storedPath;
}
