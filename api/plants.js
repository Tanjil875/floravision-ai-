export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.status(405).json({ error: "Method not allowed", code: "METHOD_NOT_ALLOWED" });
    return;
  }

  const name = typeof req.query.name === "string" ? req.query.name.trim() : "";

  if (!name || name.length > 160) {
    res.status(400).json({ error: "Provide a valid scientific name.", code: "BAD_NAME" });
    return;
  }

  // Simulated GBIF/Wikipedia data for common plants
  const plantData = {
    mangiferaindica: {
      query: "Mangifera indica",
      gbif: {
        source: "GBIF",
        key: 33533,
        scientificName: "Mangifera indica",
        canonicalName: "Mangifera indica",
        rank: "species",
        taxonomicStatus: "accepted",
        kingdom: "Plantae",
        phylum: "Tracheophyta",
        class: "Magnoliopsida",
        order: "Sapindales",
        family: "Anacardiaceae",
        genus: "Mangifera",
        species: "indica",
        authorship: "L.",
        nativeCountries: [{ country: "India", status: "native" }],
        introducedCountries: [],
      },
      wikipedia: {
        title: "Mango",
        extract: "The mango is a species of flowering plants in the sumac and poison ivy family Anacardiaceae.",
        description: "Mango tree",
        url: "https://en.wikipedia.org/wiki/Mango",
        thumbnail: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/Mangifera_indica.jpg/300px-Mangifera_indica.jpg",
        license: "CC BY-SA 3.0",
      },
      powo: "https://powo.science.kew.org/taxon/335333",
      fetchedAt: new Date().toISOString(),
    },
    ocimumtenuiflorum: {
      query: "Ocimum tenuiflorum",
      gbif: {
        source: "GBIF",
        key: 32861,
        scientificName: "Ocimum tenuiflorum",
        canonicalName: "Ocimum tenuiflorum",
        rank: "species",
        taxonomicStatus: "accepted",
        kingdom: "Plantae",
        phylum: "Tracheophyta",
        class: "Magnoliopsida",
        order: "Lamiales",
        family: "Lamiaceae",
        genus: "Ocimum",
        species: "tenuiflorum",
        authorship: "(L.) Boenn.",
        nativeCountries: [{ country: "India", status: "native" }],
        introducedCountries: [],
      },
      wikipedia: {
        title: "Tulsi",
        extract: "Tulsi (Holy Basil) is a sacred plant in Hindu religious traditions.",
        description: "Holy Basil",
        url: "https://en.wikipedia.org/wiki/Ocimum_tenuiflorum",
        thumbnail: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/Ocimum_tenuiflorum.jpg/300px-Ocimum_tenuiflorum.jpg",
        license: "CC BY-SA 3.0",
      },
      powo: "https://powo.science.kew.org/taxon/328613",
      fetchedAt: new Date().toISOString(),
    },
  };

  const key = name.toLowerCase().replace(/\s+/g, "");
  const data = plantData[key] || {
    query: name,
    gbif: null,
    wikipedia: null,
    powo: `https://powo.science.kew.org/taxon/search?name=${encodeURIComponent(name)}`,
    fetchedAt: new Date().toISOString(),
  };

  res.json(data);
}
