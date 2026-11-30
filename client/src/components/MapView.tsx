import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { cn, escapeHtml } from "../lib/utils";

export interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  title: string;
  subtitle?: string;
  image?: string;
  href?: string;
  tone?: "record" | "place" | "user" | "favourite";
}

interface MapViewProps {
  markers: MapMarker[];
  center: [number, number];
  zoom?: number;
  focusId?: string | null;
  googleKey?: string | null;
  className?: string;
  onMarkerClick?: (id: string) => void;
}

const GOOGLE_SCRIPT_ID = "floravision-google-maps";

function loadGoogleMaps(key: string): Promise<void> {
  const existing = (window as unknown as { __fvGoogleMaps?: Promise<void> }).__fvGoogleMaps;
  if (existing) return existing;

  const promise = new Promise<void>((resolve, reject) => {
    if ((window as unknown as { google?: { maps?: unknown } }).google?.maps) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.id = GOOGLE_SCRIPT_ID;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&v=weekly&loading=async`;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Google Maps failed to load"));
    document.head.appendChild(script);
  });

  (window as unknown as { __fvGoogleMaps?: Promise<void> }).__fvGoogleMaps = promise;
  return promise;
}

function popupHtml(marker: MapMarker): string {
  const image =
    marker.image && !marker.image.startsWith("data:")
      ? `<img src="${escapeHtml(marker.image)}" alt="" style="width:100%;height:88px;object-fit:cover;border-radius:10px;margin-bottom:8px" />`
      : "";
  const subtitle = marker.subtitle
    ? `<div style="font-family:Georgia,serif;font-style:italic;font-size:11px;color:#5F7F69;margin-top:1px">${escapeHtml(marker.subtitle)}</div>`
    : "";
  const link = marker.href
    ? `<a href="${escapeHtml(marker.href)}" style="display:inline-block;margin-top:7px;font-size:11px;font-weight:600;color:#2F704C;text-decoration:none">Open record →</a>`
    : "";
  return `<div style="min-width:150px;max-width:200px">${image}<div style="font-size:13px;font-weight:600;color:#173C2C;line-height:1.2">${escapeHtml(
    marker.title
  )}</div>${subtitle}${link}</div>`;
}

function markerClass(tone: MapMarker["tone"]): string {
  return `fv-marker fv-marker--${tone || "record"}`;
}

export function MapView({
  markers,
  center,
  zoom = 7,
  focusId,
  googleKey,
  className,
  onMarkerClick,
}: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const leafletRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const markerMapRef = useRef<Map<string, L.Marker>>(new Map());
  const googleRef = useRef<{
    map: unknown;
    info: unknown;
    markers: Map<string, { setMap: (value: null) => void }>;
  } | null>(null);

  // Leaflet fallback (default when no Google Maps key is configured).
  useEffect(() => {
    if (googleKey) return;
    const node = containerRef.current;
    if (!node || leafletRef.current) return;

    const map = L.map(node, {
      center,
      zoom,
      zoomControl: false,
      attributionControl: true,
      scrollWheelZoom: true,
    });
    L.control.zoom({ position: "bottomright" }).addTo(map);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    leafletRef.current = map;
    layerRef.current = L.layerGroup().addTo(map);

    return () => {
      map.remove();
      leafletRef.current = null;
      layerRef.current = null;
      markerMapRef.current.clear();
    };
    // Center/zoom are initial values only; focus is handled separately.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [googleKey]);

  // Leaflet markers.
  useEffect(() => {
    if (googleKey) return;
    const map = leafletRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    markerMapRef.current.clear();

    markers.forEach((marker) => {
      const icon = L.divIcon({
        className: "fv-marker-wrap",
        html: `<span class="${markerClass(marker.tone)}" aria-hidden="true"><span></span></span>`,
        iconSize: [26, 26],
        iconAnchor: [13, 26],
        popupAnchor: [0, -24],
      });
      const instance = L.marker([marker.lat, marker.lng], { icon, title: marker.title })
        .bindPopup(popupHtml(marker), { closeButton: true, minWidth: 160 })
        .on("click", () => onMarkerClick?.(marker.id))
        .addTo(layer);
      markerMapRef.current.set(marker.id, instance);
    });

    if (markers.length > 1) {
      const bounds = L.latLngBounds(markers.map((marker) => [marker.lat, marker.lng] as [number, number]));
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 11 });
    }
  }, [googleKey, markers, onMarkerClick]);

  // Leaflet focus.
  useEffect(() => {
    if (googleKey || !focusId) return;
    const map = leafletRef.current;
    const marker = markerMapRef.current.get(focusId);
    if (!map || !marker) return;
    map.flyTo(marker.getLatLng(), Math.max(map.getZoom(), 12), { duration: 0.8 });
    window.setTimeout(() => marker.openPopup(), 500);
  }, [focusId, googleKey]);

  // Google Maps path.
  useEffect(() => {
    if (!googleKey) return;
    let cancelled = false;

    loadGoogleMaps(googleKey)
      .then(() => {
        if (cancelled || !containerRef.current) return;
        const g = (window as unknown as { google: any }).google;
        const map = new g.maps.Map(containerRef.current, {
          center: { lat: center[0], lng: center[1] },
          zoom,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: true,
          backgroundColor: "#DCE9D8",
        });
        const info = new g.maps.InfoWindow();
        const mapMarkers = new Map<string, { setMap: (value: null) => void }>();

        markers.forEach((marker) => {
          const pin = new g.maps.Marker({
            position: { lat: marker.lat, lng: marker.lng },
            map,
            title: marker.title,
          });
          pin.addListener("click", () => {
            info.setContent(popupHtml(marker));
            info.open({ map, anchor: pin });
            onMarkerClick?.(marker.id);
          });
          mapMarkers.set(marker.id, pin);
        });

        googleRef.current = { map, info, markers: mapMarkers };

        if (focusId) {
          const target = mapMarkers.get(focusId);
          const item = markers.find((marker) => marker.id === focusId);
          if (target && item) {
            map.setCenter({ lat: item.lat, lng: item.lng });
            map.setZoom(Math.max(zoom, 12));
            info.setContent(popupHtml(item));
            info.open({ map, anchor: target });
          }
        }
      })
      .catch(() => {
        // If Google Maps cannot load, fall back to Leaflet.
        const node = containerRef.current;
        if (!node || cancelled) return;
        const map = L.map(node, { center, zoom, zoomControl: true });
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(map);
        const layer = L.layerGroup().addTo(map);
        markers.forEach((marker) => {
          L.marker([marker.lat, marker.lng], {
            icon: L.divIcon({
              className: "fv-marker-wrap",
              html: `<span class="${markerClass(marker.tone)}" aria-hidden="true"><span></span></span>`,
              iconSize: [26, 26],
              iconAnchor: [13, 26],
              popupAnchor: [0, -24],
            }),
          })
            .bindPopup(popupHtml(marker))
            .addTo(layer);
        });
      });

    return () => {
      cancelled = true;
      if (googleRef.current) {
        googleRef.current.markers.forEach((marker) => marker.setMap(null));
        googleRef.current = null;
      }
    };
    // Markers are re-rendered only on mount for the Google path; the map is
    // rebuilt when the key changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [googleKey]);

  return (
    <div className={cn("relative overflow-hidden rounded-[24px] border border-forest/10 bg-sage", className)}>
      <div ref={containerRef} className="h-full w-full" role="application" aria-label="Discovery map" />
    </div>
  );
}
