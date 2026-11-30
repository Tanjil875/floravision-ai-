import sharp from "sharp";
import { config } from "../config.js";

const PLANTNET_BASE = "https://my-api.plantnet.org/v2/identify";

// PlantNet only accepts JPEG and PNG. Convert WEBP (and any other unsupported
// format) to JPEG before forwarding.
const PLANTNET_ACCEPTED = new Set(["image/jpeg", "image/png"]);

export class PlantNetError extends Error {
  constructor(message, { code = "PLANTNET_ERROR", status = 502 } = {}) {
    super(message);
    this.name = "PlantNetError";
    this.code = code;
    this.status = status;
  }
}

/**
 * Convert an image buffer to JPEG if it is not already JPEG or PNG.
 * PlantNet rejects WEBP and other formats with "Unsupported file type".
 *
 * @param {Buffer} buffer image bytes
 * @param {string} mimetype e.g. image/jpeg
 * @returns {Promise<{ buffer: Buffer; mimetype: string }>}
 */
async function normaliseForPlantNet(buffer, mimetype) {
  if (PLANTNET_ACCEPTED.has(mimetype)) {
    return { buffer, mimetype };
  }
  const converted = await sharp(buffer).jpeg({ quality: 85 }).toBuffer();
  return { buffer: converted, mimetype: "image/jpeg" };
}

/**
 * Identify a plant with the PlantNet API (v2).
 * The API key never leaves this server.
 *
 * @param {Buffer} buffer image bytes
 * @param {string} mimetype e.g. image/jpeg
 * @param {string} organ leaf | flower | fruit | bark | habit | auto
 */
export async function identifyWithPlantNet(buffer, mimetype, organ = "auto") {
  if (!config.plantNetKey) {
    throw new PlantNetError("PlantNet is not configured.", { code: "NO_API_KEY", status: 503 });
  }

  const { buffer: normalisedBuffer, mimetype: normalisedMimetype } = await normaliseForPlantNet(
    buffer,
    mimetype,
  );

  const ext = normalisedMimetype === "image/png" ? "png" : "jpg";
  const form = new FormData();
  form.append("images", new Blob([normalisedBuffer], { type: normalisedMimetype }), `specimen.${ext}`);
  form.append("organs", organ);

  const url = `${PLANTNET_BASE}/${encodeURIComponent(config.plantNetProject)}?api-key=${encodeURIComponent(
    config.plantNetKey
  )}&lang=en&include-related-images=false`;

  let response;
  try {
    response = await fetch(url, {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(30_000),
    });
  } catch (error) {
    throw new PlantNetError(
      error.name === "TimeoutError"
        ? "The PlantNet service took too long to respond. Please try again."
        : "Could not reach PlantNet. Check this computer's internet connection.",
      { code: "NETWORK", status: 504 }
    );
  }

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    let apiMessage = "";
    try {
      const parsed = JSON.parse(text);
      apiMessage = parsed?.message || parsed?.error || "";
    } catch {
      apiMessage = "";
    }

    if (response.status === 401 || response.status === 403) {
      throw new PlantNetError("PlantNet rejected the API key. Check PLANTNET_API_KEY in .env.", {
        code: "INVALID_KEY",
        status: 502,
      });
    }
    if (response.status === 404) {
      throw new PlantNetError("PlantNet could not find a match for this photo. Try a clearer, closer photo.", {
        code: "NO_MATCH",
        status: 404,
      });
    }
    if (response.status === 429) {
      throw new PlantNetError("The daily PlantNet quota has been reached. Try again tomorrow or use Demo mode.", {
        code: "QUOTA",
        status: 429,
      });
    }
    throw new PlantNetError(apiMessage || `PlantNet returned an error (${response.status}).`, {
      code: "UPSTREAM",
      status: 502,
    });
  }

  const data = await response.json();
  const results = Array.isArray(data?.results) ? data.results : [];

  if (!results.length) {
    throw new PlantNetError("No species matched this photo. Try a close-up of a leaf or flower.", {
      code: "NO_MATCH",
      status: 404,
    });
  }

  return results.slice(0, 6).map((result) => ({
    confidence: Number(result.score) || 0,
    scientificName: result.species?.scientificNameWithoutAuthor || "Unidentified species",
    scientificNameWithAuthor: result.species?.scientificNameAuthorship
      ? `${result.species.scientificNameWithoutAuthor} ${result.species.scientificNameAuthorship}`
      : undefined,
    commonName: Array.isArray(result.species?.commonNames) ? result.species.commonNames[0] : undefined,
    commonNames: Array.isArray(result.species?.commonNames) ? result.species.commonNames.slice(0, 6) : [],
    genus: result.species?.genus?.scientificNameWithoutAuthor,
    family: result.species?.family?.scientificNameWithoutAuthor,
  }));
}
