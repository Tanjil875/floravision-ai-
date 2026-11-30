const cache = new Map();
const TTL = 1000 * 60 * 60 * 24;

function getCached(key) {
  const hit = cache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.time > TTL) {
    cache.delete(key);
    return null;
  }
  return hit.value;
}

/**
 * Fetch a plain-language summary from Wikipedia (CC BY-SA 4.0).
 * The client always shows the source link and licence note.
 */
export async function getWikipediaSummary(scientificName, commonName) {
  const cacheKey = `wiki:${scientificName.toLowerCase()}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const candidates = [scientificName, commonName].filter(Boolean);

  for (const title of candidates) {
    try {
      const response = await fetch(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}?redirect=true`,
        {
          headers: {
            "User-Agent": "FloraVisionAI/1.0 (educational project; botanical demo)",
            Accept: "application/json",
          },
          signal: AbortSignal.timeout(10_000),
        }
      );
      if (!response.ok) continue;
      const data = await response.json();
      if (!data?.extract || data.type === "disambiguation") continue;

      const value = {
        title: data.title,
        extract: data.extract,
        description: data.description || null,
        url: data.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(title)}`,
        thumbnail: data.thumbnail?.source || null,
        license: "CC BY-SA 4.0",
      };
      setCached(cacheKey, value);
      return value;
    } catch {
      // try the next candidate title
    }
  }

  return null;
}

function setCached(key, value) {
  cache.set(key, { time: Date.now(), value });
  if (cache.size > 200) cache.delete(cache.keys().next().value);
}
