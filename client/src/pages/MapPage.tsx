import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Compass,
  Crosshair,
  ExternalLink,
  Info,
  Layers,
  Loader2,
  MapPin,
  Navigation,
  Plus,
  ScanLine,
  TriangleAlert,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { PageHeader } from "../components/PageHeader";
import { MapView, type MapMarker } from "../components/MapView";
import { Badge } from "../components/Feedback";
import { Button, buttonStyles } from "../components/Button";
import { DEMO_PLACES, getCurrentPosition, GeoError, type GeoPosition } from "../lib/geo";
import { cn, formatCoord, formatDate } from "../lib/utils";

const DEFAULT_CENTER: [number, number] = [26.1445, 91.7362];

export default function MapPage() {
  const { library, config, configError } = useApp();
  const [focusId, setFocusId] = useState<string | null>(null);
  const [userPosition, setUserPosition] = useState<GeoPosition | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [placeCenter, setPlaceCenter] = useState<[number, number]>(DEFAULT_CENTER);

  const mapped = useMemo(
    () => library.filter((record) => record.location).sort((a, b) => +new Date(b.identifiedAt) - +new Date(a.identifiedAt)),
    [library]
  );

  const markers = useMemo<MapMarker[]>(() => {
    const list: MapMarker[] = mapped.map((record) => ({
      id: record.id,
      lat: record.location!.lat,
      lng: record.location!.lng,
      title: record.commonName,
      subtitle: record.location!.label || record.scientificName,
      image: record.image,
      href: record.slug ? `/plant/${record.slug}` : undefined,
      tone: record.favourite ? "favourite" : "record",
    }));

    DEMO_PLACES.forEach((place, index) => {
      list.push({
        id: `place-${index}`,
        lat: place.lat,
        lng: place.lng,
        title: place.label,
        subtitle: "Reference place · Northeast India",
        tone: "place",
      });
    });

    if (userPosition) {
      list.push({
        id: "user-location",
        lat: userPosition.lat,
        lng: userPosition.lng,
        title: "Your location",
        subtitle: userPosition.accuracy ? `Accurate to about ${userPosition.accuracy} m` : undefined,
        tone: "user",
      });
    }

    return list;
  }, [mapped, userPosition]);

  const center = userPosition ? ([userPosition.lat, userPosition.lng] as [number, number]) : placeCenter;

  async function locateMe() {
    setLocating(true);
    setLocationError(null);
    try {
      const position = await getCurrentPosition();
      setUserPosition(position);
      setFocusId("user-location");
      setPlaceCenter([position.lat, position.lng]);
    } catch (failure) {
      setLocationError(failure instanceof GeoError ? failure.message : "Could not read your location.");
    } finally {
      setLocating(false);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Discovery map"
        title={
          <>
            Every specimen has a <span className="italic">place.</span>
          </>
        }
        description="Your mapped discoveries, the reference places of Northeast India, and your current position — all private to this browser."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={config?.googleMaps ? "forest" : "outline"}>
              <Layers className="h-3 w-3" /> {config?.googleMaps ? "Google Maps" : "OpenStreetMap preview"}
            </Badge>
            <Button size="sm" variant="secondary" onClick={() => void locateMe()} loading={locating}>
              <Crosshair className="h-3.5 w-3.5" /> Use my location
            </Button>
          </div>
        }
      />

      <div className="container-page py-7 sm:py-9">
        {!config?.googleMaps && (
          <div className="mb-5 flex flex-col gap-2 rounded-2xl border border-gold/25 bg-gold/[0.06] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-start gap-2 text-[12px] leading-relaxed text-[#6f5719]">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                <span className="font-semibold">OpenStreetMap preview.</span> Google Maps is not active because no key is
                configured. Markers, popups and location still work; the basemap is OpenStreetMap.
              </span>
            </p>
            <a
              href="https://console.cloud.google.com/google/maps-apis"
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center gap-1 text-[11.5px] font-semibold text-[#7a5f1c] hover:underline"
            >
              Add a key <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        )}

        {configError && (
          <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-clay/20 bg-clay/[0.05] px-4 py-3 text-[12px] text-clay">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
            The API is offline, so the map falls back to OpenStreetMap. Your saved records are still available.
          </div>
        )}

        <div className="grid gap-4 lg:grid-cols-[340px_minmax(0,1fr)] lg:items-start">
          <aside className="order-2 space-y-4 lg:order-1">
            <div className="rounded-2xl border border-forest/10 bg-paper p-4 shadow-soft">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-botanical">Mapped discoveries</p>
                  <p className="mt-1 display text-[34px] leading-none tabular-nums text-forest">
                    {String(mapped.length).padStart(2, "0")}
                  </p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-sage text-botanical">
                  <MapPin className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2 border-t border-forest/[0.08] pt-3">
                <Button
                  type="button"
                  size="sm"
                  variant={userPosition ? "sage" : "secondary"}
                  onClick={() => void locateMe()}
                  loading={locating}
                  className="flex-1"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  {userPosition ? "Location found" : "Find me"}
                </Button>
                <Link to="/library" className={buttonStyles({ variant: "ghost", size: "sm" })}>
                  Library
                </Link>
              </div>
              {userPosition && (
                <p className="mt-2 flex items-center gap-1.5 text-[10.5px] text-moss">
                  <Crosshair className="h-3 w-3 text-botanical" />
                  {formatCoord(userPosition.lat, "lat")}, {formatCoord(userPosition.lng, "lng")}
                  {userPosition.accuracy ? ` · ±${userPosition.accuracy} m` : ""}
                </p>
              )}
              {locationError && (
                <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-snug text-clay">
                  <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {locationError}
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-forest/10 bg-paper p-4 shadow-soft">
              <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-botanical">
                <Compass className="h-3.5 w-3.5" /> Reference places
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-moss">Jump to a place to preview the map.</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {DEMO_PLACES.map((place) => (
                  <button
                    key={place.label}
                    type="button"
                    onClick={() => {
                      setPlaceCenter([place.lat, place.lng]);
                      setFocusId(null);
                    }}
                    className={cn(
                      "rounded-full border border-forest/[0.12] bg-cream px-2.5 py-1 text-[10.5px] font-medium text-moss transition hover:border-botanical/40 hover:text-forest",
                      placeCenter[0] === place.lat && placeCenter[1] === place.lng && "border-forest bg-forest text-cream hover:text-cream"
                    )}
                  >
                    {place.label.split(",")[0]}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-forest/10 bg-paper p-4 shadow-soft">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-botanical">Recent discoveries</p>
                <span className="text-[10px] text-moss/60">{mapped.length} mapped</span>
              </div>
              {mapped.length === 0 ? (
                <div className="mt-3 rounded-xl border border-dashed border-forest/20 bg-cream/60 px-3 py-5 text-center">
                  <MapPin className="mx-auto h-5 w-5 text-moss/50" />
                  <p className="mt-2 text-[12px] font-medium text-forest">No mapped specimens yet.</p>
                  <p className="mt-1 text-[10.5px] leading-relaxed text-moss">
                    Add a location when you save a plant and it will appear here.
                  </p>
                  <Link to="/identify" className={buttonStyles({ variant: "primary", size: "sm", className: "mt-3" })}>
                    <ScanLine className="h-3.5 w-3.5" /> Identify a plant
                  </Link>
                </div>
              ) : (
                <ul className="mt-2 max-h-[330px] space-y-1 overflow-y-auto pr-1 lg:max-h-[360px]">
                  {mapped.map((record) => (
                    <li key={record.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setFocusId(record.id);
                          setPlaceCenter([record.location!.lat, record.location!.lng]);
                        }}
                        className={cn(
                          "flex w-full items-center gap-2.5 rounded-xl p-1.5 text-left transition",
                          focusId === record.id ? "bg-sage/70" : "hover:bg-cream"
                        )}
                      >
                        <img src={record.image} alt="" className="h-10 w-10 shrink-0 rounded-lg object-cover" loading="lazy" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[12px] font-medium text-forest">{record.commonName}</span>
                          <span className="block truncate text-[10px] text-moss">
                            {record.location!.label || `${formatCoord(record.location!.lat, "lat")}, ${formatCoord(record.location!.lng, "lng")}`}
                          </span>
                        </span>
                        <span className="shrink-0 text-[9px] text-moss/60">{formatDate(record.identifiedAt).replace(/,.*/, "")}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </aside>

          <div className="order-1 lg:order-2">
            <div className="relative">
              <MapView
                markers={markers}
                center={center}
                zoom={7}
                focusId={focusId}
                googleKey={config?.googleMapsKey}
                onMarkerClick={setFocusId}
                className="h-[380px] shadow-soft sm:h-[460px] lg:h-[calc(100svh-210px)] lg:min-h-[560px]"
              />
              <div className="pointer-events-none absolute left-3 top-3 rounded-full bg-paper/95 px-3 py-1.5 text-[9.5px] font-semibold uppercase tracking-[0.12em] text-forest shadow-soft backdrop-blur">
                {config?.googleMaps ? "Google Maps · live" : "OpenStreetMap · preview"}
              </div>
              {locating && (
                <div className="absolute inset-0 flex items-center justify-center rounded-[24px] bg-forest/20 backdrop-blur-[1px]">
                  <span className="flex items-center gap-2 rounded-full bg-paper px-4 py-2 text-[12px] font-medium text-forest shadow-lift">
                    <Loader2 className="h-4 w-4 animate-spin text-botanical" /> Finding your location…
                  </span>
                </div>
              )}
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-moss">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-botanical" /> Your records
                <span className="ml-2 h-2 w-2 rounded-full bg-gold" /> Reference places
                {userPosition && <><span className="ml-2 h-2 w-2 rounded-full bg-clay" /> You</>}
              </span>
              <Link to="/identify" className="inline-flex items-center gap-1 font-medium text-botanical hover:text-forest">
                <Plus className="h-3 w-3" /> Add a discovery
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-forest/10 bg-sage/25 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-2 text-[11.5px] leading-relaxed text-moss">
            <Crosshair className="mt-0.5 h-3.5 w-3.5 shrink-0 text-botanical" />
            Location is requested only when you tap “Use my location”. Coordinates are stored locally with the specimen
            you choose — never uploaded or published.
          </p>
          <Link to="/profile" className="inline-flex shrink-0 items-center gap-1 text-[11.5px] font-medium text-botanical hover:text-forest">
            Data & privacy <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </>
  );
}
