export default async function handler(req, res) {
  // Only allow POST
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed", code: "METHOD_NOT_ALLOWED" });
    return;
  }

  try {
    const { image, organ, sampleSlug } = req.body;

    // If no PlantNet key configured, return demo result
    const plantNetKey = process.env.PLANTNET_API_KEY || "";
    if (!plantNetKey) {
      // Return a demo mango result
      res.status(200).json({
        mode: "demo",
        demo: true,
        organ: organ || "auto",
        provider: "Curated demonstration record",
        notice:
          "Demonstration result: this is a curated sample record, not an AI prediction. Add a PlantNet API key for live identification.",
        results: [
          {
            slug: "mangifera-indica",
            commonName: "Mango",
            scientificName: "Mangifera indica",
            family: "Anacardiaceae",
            confidence: 0.968,
          },
        ],
      });
      return;
    }

    // If key is configured, we would forward to PlantNet API
    // For now, return placeholder
    res.status(200).json({
      mode: "live",
      demo: false,
      organ: organ || "auto",
      provider: "PlantNet (API key configured)",
      results: [],
      note: "PlantNet integration pending key configuration",
    });
  } catch (error) {
    console.error("[api/identify] error", error);
    res.status(500).json({ error: "Identification failed. Please try again.", code: "UNKNOWN" });
  }
}
