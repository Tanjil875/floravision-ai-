import { Router } from "express";
import multer from "multer";
import { hasPlantNet } from "../config.js";
import { identifyWithPlantNet, PlantNetError } from "../services/plantnet.js";
import { demoBySlug } from "../data/demoSpecies.js";

export const identifyRouter = Router();

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);
const ORGANS = new Set(["auto", "leaf", "flower", "fruit", "bark", "habit"]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 12 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED.has(file.mimetype)) {
      const error = new Error("Unsupported file type. Use JPG, PNG or WEBP.");
      error.code = "BAD_TYPE";
      cb(error);
      return;
    }
    cb(null, true);
  },
});

// Very small in-memory rate limiter (per IP, 40 requests / 10 min).
const hits = new Map();
function rateLimit(req, res, next) {
  const ip = req.ip || "unknown";
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const list = (hits.get(ip) || []).filter((t) => now - t < windowMs);
  if (list.length >= 40) {
    res.status(429).json({ error: "Too many identification requests. Please wait a few minutes.", code: "RATE_LIMIT" });
    return;
  }
  list.push(now);
  hits.set(ip, list);
  next();
}

identifyRouter.post("/identify", rateLimit, (req, res) => {
  upload.single("image")(req, res, async (uploadError) => {
    if (uploadError) {
      const message =
        uploadError.code === "LIMIT_FILE_SIZE"
          ? "That image is larger than 12 MB. Please choose a smaller photo."
          : uploadError.message || "Could not read the uploaded image.";
      res.status(400).json({ error: message, code: uploadError.code || "UPLOAD" });
      return;
    }

    if (!req.file) {
      res.status(400).json({ error: "No image was received. Choose a photo or capture one first.", code: "NO_FILE" });
      return;
    }

    const organ = ORGANS.has(req.body?.organ) ? req.body.organ : "auto";
    const sampleSlug = typeof req.body?.sampleSlug === "string" ? req.body.sampleSlug : "";

    // ── Live AI identification ────────────────────────────────
    if (hasPlantNet()) {
      try {
        const results = await identifyWithPlantNet(req.file.buffer, req.file.mimetype, organ);
        res.json({
          mode: "live",
          demo: false,
          organ,
          provider: "PlantNet",
          results,
        });
      } catch (error) {
        if (error instanceof PlantNetError) {
          res.status(error.status).json({ error: error.message, code: error.code });
          return;
        }
        console.error("[identify] unexpected", error);
        res.status(500).json({ error: "Identification failed unexpectedly. Please try again.", code: "UNKNOWN" });
      }
      return;
    }

    // ── Demo identification (no API key) ──────────────────────
    if (!sampleSlug) {
      res.status(422).json({
        error:
          "AI identification needs a PlantNet API key. Demo mode can only analyse the curated sample specimens.",
        code: "DEMO_REQUIRES_SAMPLE",
      });
      return;
    }

    const demo = demoBySlug.get(sampleSlug);
    if (!demo) {
      res.status(404).json({ error: "Unknown sample specimen.", code: "UNKNOWN_SAMPLE" });
      return;
    }

    res.json({
      mode: "demo",
      demo: true,
      organ,
      provider: "Curated demonstration record",
      notice:
        "Demonstration result: this is a curated sample record, not an AI prediction. Add a PlantNet API key for live identification.",
      results: [
        {
          slug: demo.slug,
          commonName: demo.commonName,
          scientificName: demo.scientificName,
          family: demo.family,
          confidence: demo.confidence,
        },
        ...demo.alternatives.map((alt) => ({
          commonName: alt.commonName,
          scientificName: alt.scientificName,
          family: alt.family,
          confidence: alt.confidence,
        })),
      ],
    });
  });
});
