import express from "express";
import cors from "cors";
import path from "node:path";
import fs from "node:fs";
import { config } from "./config.js";
import { identifyRouter } from "./routes/identify.js";
import { plantsRouter } from "./routes/plants.js";
import { configRouter } from "./routes/config.js";

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);

app.use(cors({ origin: true }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    plantNet: Boolean(config.plantNetKey),
    googleMaps: Boolean(config.googleMapsKey),
    time: new Date().toISOString(),
  });
});

app.use("/api", configRouter);
app.use("/api", identifyRouter);
app.use("/api", plantsRouter);

app.use("/api", (_req, res) => {
  res.status(404).json({ error: "Unknown API endpoint.", code: "NOT_FOUND" });
});

// Production: serve the built SPA from the same Express process.
if (fs.existsSync(config.clientDist)) {
  app.use(express.static(config.clientDist, { maxAge: "1h", index: false }));
  app.use((req, res, next) => {
    if (req.method !== "GET") return next();
    res.sendFile(path.join(config.clientDist, "index.html"));
  });
}

// Multer / body errors and anything unexpected.
app.use((error, _req, res, _next) => {
  console.error("[server]", error);
  res.status(500).json({ error: "Unexpected server error.", code: "SERVER" });
});

app.listen(config.port, () => {
  console.log(`\n  FloraVision AI API  →  http://localhost:${config.port}`);
  console.log(`  PlantNet:   ${config.plantNetKey ? "live key configured" : "DEMO MODE (no key)"}`);
  console.log(`  Google Maps:${config.googleMapsKey ? " key configured" : " OSM preview (no key)"}\n`);
});
