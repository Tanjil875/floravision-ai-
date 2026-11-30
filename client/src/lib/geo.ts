export interface GeoPosition {
  lat: number;
  lng: number;
  accuracy: number;
}

export class GeoError extends Error {
  code: "denied" | "unavailable" | "timeout" | "unsupported";

  constructor(message: string, code: GeoError["code"]) {
    super(message);
    this.name = "GeoError";
    this.code = code;
  }
}

export function getCurrentPosition(timeout = 12_000): Promise<GeoPosition> {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(new GeoError("This browser does not support location access. Enter coordinates manually instead.", "unsupported"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: Number(position.coords.latitude.toFixed(6)),
          lng: Number(position.coords.longitude.toFixed(6)),
          accuracy: Math.round(position.coords.accuracy),
        });
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          reject(
            new GeoError(
              "Location permission was denied. You can still type coordinates manually — nothing is stored unless you save it.",
              "denied"
            )
          );
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          reject(new GeoError("Your location is unavailable right now. Enter coordinates manually instead.", "unavailable"));
        } else {
          reject(new GeoError("Location lookup timed out. Try again or enter coordinates manually.", "timeout"));
        }
      },
      { enableHighAccuracy: true, timeout, maximumAge: 30_000 }
    );
  });
}

export function isValidLat(value: number): boolean {
  return Number.isFinite(value) && value >= -90 && value <= 90;
}

export function isValidLng(value: number): boolean {
  return Number.isFinite(value) && value >= -180 && value <= 180;
}

export const DEMO_PLACES = [
  { label: "Guwahati, Assam", lat: 26.1445, lng: 91.7362 },
  { label: "Shillong, Meghalaya", lat: 25.5788, lng: 91.8933 },
  { label: "Kaziranga, Assam", lat: 26.5775, lng: 93.1711 },
  { label: "Tawang, Arunachal Pradesh", lat: 27.5859, lng: 91.8594 },
  { label: "Kolkata, West Bengal", lat: 22.5726, lng: 88.3639 },
];
