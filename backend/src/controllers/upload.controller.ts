import { Response } from "express";
import multer from "multer";
import { AuthRequest } from "../middleware/auth";
import { uploadFile } from "../lib/storage";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 500 * 1024 * 1024 },
});

export const uploadMiddleware = upload.single("file");

export async function handleUpload(req: AuthRequest, res: Response) {
  if (!req.file) {
    res.status(400).json({ error: "لم يتم رفع ملف" });
    return;
  }

  const type = req.body.type as string;
  if (!["video", "pdf"].includes(type)) {
    res.status(400).json({ error: "نوع الملف غير مدعوم" });
    return;
  }

  const folder = type === "video" ? "videos" : "pdfs";
  const allowedVideo = ["video/mp4", "video/webm", "video/quicktime"];
  const allowedPdf = ["application/pdf"];

  if (type === "video" && !allowedVideo.includes(req.file.mimetype)) {
    res.status(400).json({ error: "صيغة الفيديو غير مدعومة (mp4, webm)" });
    return;
  }
  if (type === "pdf" && !allowedPdf.includes(req.file.mimetype)) {
    res.status(400).json({ error: "يجب أن يكون الملف PDF" });
    return;
  }

  try {
    const url = await uploadFile(req.file, folder);
    res.json({ url, message: "تم الرفع بنجاح" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "فشل رفع الملف" });
  }
}
