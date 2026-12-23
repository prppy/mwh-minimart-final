import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import express from "express";
import multer from "multer";
import sharp from "sharp";
import { staffOnly } from "../middlewares/jwtMiddleware.js";

const router = express.Router();
const MAX_SIDE = 1200; // pixels

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
}).single("image");

const receiveImage = (req, res, next) =>
  upload(req, res, (error) => {
    if (error?.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ error: { message: "The picture is larger than 10 MB" } });
    }
    next(error);
  });

/** Stores a picture and returns the path to save as a product's imageUrl */
router.post("/", staffOnly, receiveImage, async (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({ error: { message: "No picture was sent" } });
  }

  let picture;
  try {
    // Converting it also proves that it is a picture
    picture = await sharp(req.file.buffer)
      .rotate() // phones store which way up a photo is, and WebP output drops that
      .resize(MAX_SIDE, MAX_SIDE, { fit: "inside", withoutEnlargement: true })
      .webp()
      .toBuffer();
  } catch {
    return res.status(400).json({ error: { message: "This file type can't be used. Try a JPG or PNG" } });
  }

  try {
    const name = `picture-${randomUUID()}.webp`;
    await mkdir("uploads", { recursive: true });
    await writeFile(`uploads/${name}`, picture);
    res.status(201).json({ success: true, data: { imageUrl: `/uploads/${name}` } });
  } catch (error) {
    next(error);
  }
});

export default router;
