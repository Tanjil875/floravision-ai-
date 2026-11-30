import { Router } from "express";
import { config, hasGoogleMaps, hasPlantNet } from "../config.js";

export const configRouter = Router();

configRouter.get("/config", (_req, res) => {
  res.json({
    plantNet: hasPlantNet(),
    googleMaps: hasGoogleMaps(),
    // Google Maps JavaScript API keys are public by design.
    // Restrict yours by HTTP referrer in Google Cloud Console.
    googleMapsKey: hasGoogleMaps() ? config.googleMapsKey : null,
    plantNetProject: config.plantNetProject,
    mode: hasPlantNet() ? "live" : "demo",
  });
});
