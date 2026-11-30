import { Router } from "express";
import { enrichFromGbif, powoUrl } from "../services/gbif.js";
import { getWikipediaSummary } from "../services/wikipedia.js";

export const plantsRouter = Router();

plantsRouter.get("/enrich", async (req, res) => {
  const name = typeof req.query.name === "string" ? req.query.name.trim() : "";
  const common = typeof req.query.common === "string" ? req.query.common.trim() : "";

  if (!name || name.length > 160) {
    res.status(400).json({ error: "Provide a valid scientific name.", code: "BAD_NAME" });
    return;
  }

  const [gbif, wikipedia] = await Promise.all([
    enrichFromGbif(name).catch(() => null),
    getWikipediaSummary(name, common).catch(() => null),
  ]);

  res.json({
    query: name,
    gbif,
    wikipedia,
    powo: powoUrl(name),
    fetchedAt: new Date().toISOString(),
  });
});
