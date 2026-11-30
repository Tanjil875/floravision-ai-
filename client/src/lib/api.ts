import type { AppConfig, EnrichmentData, IdentifyResponse } from "../types";

export class ApiError extends Error {
  code: string;
  status: number;

  constructor(message: string, code = "UNKNOWN", status = 0) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
  }
}

async function readError(response: Response): Promise<ApiError> {
  let message = `Request failed (${response.status}).`;
  let code = "HTTP_ERROR";
  try {
    const body = await response.json();
    if (body?.error) message = body.error;
    if (body?.code) code = body.code;
  } catch {
    /* keep default */
  }
  return new ApiError(message, code, response.status);
}

export async function fetchConfig(): Promise<AppConfig> {
  try {
    const response = await fetch("/api/config");
    if (!response.ok) throw await readError(response);
    return (await response.json()) as AppConfig;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(
      "The FloraVision API is offline. Start it with `npm run dev` in the project folder.",
      "API_OFFLINE"
    );
  }
}

export async function identifyPlant(params: {
  file: Blob;
  filename: string;
  organ: string;
  sampleSlug?: string;
}): Promise<IdentifyResponse> {
  const form = new FormData();
  form.append("image", params.file, params.filename);
  form.append("organ", params.organ);
  if (params.sampleSlug) form.append("sampleSlug", params.sampleSlug);

  let response: Response;
  try {
    response = await fetch("/api/identify", { method: "POST", body: form });
  } catch {
    throw new ApiError("Could not reach the identification server. Check your connection and try again.", "NETWORK");
  }

  if (!response.ok) throw await readError(response);
  return (await response.json()) as IdentifyResponse;
}

export async function fetchEnrichment(name: string, common?: string): Promise<EnrichmentData> {
  const query = new URLSearchParams({ name });
  if (common) query.set("common", common);

  let response: Response;
  try {
    response = await fetch(`/api/enrich?${query.toString()}`);
  } catch {
    throw new ApiError("Could not reach the botanical databases. Check your connection.", "NETWORK");
  }
  if (!response.ok) throw await readError(response);
  return (await response.json()) as EnrichmentData;
}

export async function fetchHealth(): Promise<{ ok: boolean; plantNet: boolean; googleMaps: boolean }> {
  const response = await fetch("/api/health");
  if (!response.ok) throw await readError(response);
  return response.json();
}
