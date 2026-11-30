const GBIF = "https://api.gbif.org/v1";
const cache = new Map();
const TTL = 1000 * 60 * 60 * 12; // 12 hours

function getCached(key) {
  const hit = cache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.time > TTL) {
    cache.delete(key);
    return null;
  }
  return hit.value;
}

function setCached(key, value) {
  cache.set(key, { time: Date.now(), value });
  if (cache.size > 300) cache.delete(cache.keys().next().value);
}

async function gbifJson(url) {
  const response = await fetch(url, {
    headers: { "User-Agent": "FloraVisionAI/1.0 (educational project)" },
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) throw new Error(`GBIF ${response.status}`);
  return response.json();
}

/**
 * Taxonomic backbone lookup + native distribution + observed countries.
 * All values are returned from GBIF; nothing is invented.
 */
export async function enrichFromGbif(scientificName) {
  const cacheKey = `gbif:${scientificName.toLowerCase()}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  let match;
  try {
    match = await gbifJson(
      `${GBIF}/species/match?name=${encodeURIComponent(scientificName)}&kingdom=Plantae&verbose=true`
    );
  } catch {
    return null;
  }

  if (!match?.usageKey || match.matchType === "NONE") return null;

  const key = match.usageKey;

  const [species, distributions, occurrences] = await Promise.allSettled([
    gbifJson(`${GBIF}/species/${key}`),
    gbifJson(`${GBIF}/species/${key}/distributions?limit=200`),
    gbifJson(`${GBIF}/occurrence/search?taxonKey=${key}&limit=0&facet=country&facetLimit=15`),
  ]);

  const speciesData = species.status === "fulfilled" ? species.value : {};
  const distData = distributions.status === "fulfilled" ? distributions.value?.results || [] : [];
  const countryFacet =
    occurrences.status === "fulfilled" ? occurrences.value?.facets?.[0]?.counts || [] : [];

  const nativeCountries = [];
  const introducedCountries = [];
  for (const d of distData) {
    if (!d.country) continue;
    const entry = { country: d.country, status: d.status || undefined, establishmentMeans: d.establishmentMeans || undefined };
    if (d.establishmentMeans === "INTRODUCED" || d.status === "INTRODUCED") introducedCountries.push(entry);
    else nativeCountries.push(entry);
  }

  const value = {
    source: "GBIF Backbone Taxonomy",
    sourceUrl: `https://www.gbif.org/species/${key}`,
    key,
    scientificName: speciesData.scientificName || match.scientificName,
    canonicalName: speciesData.canonicalName || match.canonicalName,
    rank: speciesData.rank || match.rank,
    taxonomicStatus: speciesData.taxonomicStatus || match.status,
    kingdom: speciesData.kingdom,
    phylum: speciesData.phylum,
    class: speciesData.class,
    order: speciesData.order,
    family: speciesData.family,
    genus: speciesData.genus,
    species: speciesData.species,
    authorship: speciesData.authorship,
    year: speciesData.namePublishedInYear,
    accordingTo: speciesData.accordingTo,
    nativeCountries: dedupeCountries(nativeCountries).slice(0, 40),
    introducedCountries: dedupeCountries(introducedCountries).slice(0, 25),
    observedCountries: countryFacet.slice(0, 12).map((c) => ({ code: c.name, records: c.count })),
  };

  setCached(cacheKey, value);
  return value;
}

function dedupeCountries(list) {
  const seen = new Set();
  return list.filter((item) => {
    if (seen.has(item.country)) return false;
    seen.add(item.country);
    return true;
  });
}

export function powoUrl(scientificName) {
  return `https://powo.science.kew.org/?q=${encodeURIComponent(scientificName)}`;
}
