import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "../..");

// Load the single root .env file (shared by client config + server secrets)
dotenv.config({ path: path.join(projectRoot, ".env") });

export const config = {
  port: Number(process.env.PORT || 8787),
  projectRoot,
  clientDist: path.join(projectRoot, "client", "dist"),
  plantNetKey: (process.env.PLANTNET_API_KEY || "").trim(),
  plantNetProject: (process.env.PLANTNET_PROJECT || "all").trim(),
  googleMapsKey: (process.env.GOOGLE_MAPS_API_KEY || "").trim(),
  isProduction: process.env.NODE_ENV === "production",
};

export const hasPlantNet = () => Boolean(config.plantNetKey);
export const hasGoogleMaps = () => Boolean(config.googleMapsKey);
