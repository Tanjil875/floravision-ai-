import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Crosshair, Heart, Loader2, MapPin, ShieldCheck, TriangleAlert } from "lucide-react";
import type { DiscoveryLocation, PlantRecord, RecordSource } from "../types";
import { useApp } from "../context/AppContext";
import { getCurrentPosition, GeoError, isValidLat, isValidLng } from "../lib/geo";
import { cn } from "../lib/utils";
import { Modal } from "./Modal";
import { Button } from "./Button";

export interface SaveDraft {
  slug?: string;
  commonName: string;
  scientificName: string;
  family?: string;
  image: string;
  confidence?: number;
  source: RecordSource;
  demo: boolean;
}

export function SavePlantDialog({
  open,
  onClose,
  draft,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  draft: SaveDraft | null;
  onSaved?: (record: PlantRecord) => void;
}) {
  const { addRecord, findSaved, addToast } = useApp();
  const [notes, setNotes] = useState("");
  const [favourite, setFavourite] = useState(false);
  const [locationMode, setLocationMode] = useState<"none" | "current" | "manual">("none");
  const [location, setLocation] = useState<DiscoveryLocation | undefined>();
  const [manualLat, setManualLat] = useState("");
  const [manualLng, setManualLng] = useState("");
  const [manualLabel, setManualLabel] = useState("");
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const duplicate = draft ? findSaved(draft.scientificName) : undefined;

  useEffect(() => {
    if (!open) return;
    setNotes("");
    setFavourite(false);
    setLocationMode("none");
    setLocation(undefined);
    setManualLat("");
    setManualLng("");
    setManualLabel("");
    setLocationError(null);
    setLocating(false);
  }, [open, draft?.scientificName]);

  if (!draft) return null;

  async function requestLocation() {
    setLocating(true);
    setLocationError(null);
    try {
      const position = await getCurrentPosition();
      setLocation({ lat: position.lat, lng: position.lng, accuracy: position.accuracy, label: "Current location" });
      setLocationMode("current");
    } catch (error) {
      setLocationError(error instanceof GeoError ? error.message : "Could not read your location.");
      setLocationMode("none");
    } finally {
      setLocating(false);
    }
  }

  function applyManual() {
    const lat = Number(manualLat);
    const lng = Number(manualLng);
    if (!isValidLat(lat) || !isValidLng(lng)) {
      setLocationError("Enter a latitude between -90 and 90 and a longitude between -180 and 180.");
      return;
    }
    setLocation({ lat, lng, label: manualLabel.trim() || "Manually entered location" });
    setLocationMode("manual");
    setLocationError(null);
  }

  function save() {
    if (!draft) return;
    const chosenLocation = locationMode === "none" ? undefined : location;
    const result = addRecord({
      slug: draft.slug,
      commonName: draft.commonName,
      scientificName: draft.scientificName,
      family: draft.family,
      image: draft.image,
      confidence: draft.confidence,
      identifiedAt: new Date().toISOString(),
      notes: notes.trim(),
      favourite,
      location: chosenLocation,
      source: draft.source,
      demo: draft.demo,
    });
    if (result.ok) {
      const record = { ...draft, id: "new", notes, favourite, location: chosenLocation, identifiedAt: new Date().toISOString() } as PlantRecord;
      onSaved?.(record);
      onClose();
    } else if (result.duplicate) {
      addToast("That specimen is already in your herbarium.", "info");
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={duplicate ? "Already in your herbarium" : "Save to my herbarium"}
      description={
        duplicate
          ? "Each species is stored once to keep your collection tidy. You can edit the saved record instead."
          : "Add a field note and, if you like, the place where you found it."
      }
      icon={<Heart className="h-4 w-4" />}
      size="md"
      footer={
        duplicate ? (
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={onClose}>Close</Button>
            <Link to="/library" onClick={onClose} className="inline-flex h-11 items-center justify-center rounded-full bg-forest px-5 text-sm font-medium text-cream">
              Open my library
            </Link>
          </div>
        ) : (
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[11px] leading-snug text-moss">
              Stored only in this browser. Nothing is uploaded or published.
            </p>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={onClose}>Cancel</Button>
              <Button onClick={save} disabled={locationMode !== "none" && !location}>
                Save specimen
              </Button>
            </div>
          </div>
        )
      }
    >
      <div className="flex gap-3.5 rounded-2xl border border-forest/10 bg-cream p-3">
        <img src={draft.image} alt="" className="h-20 w-20 shrink-0 rounded-xl object-cover" />
        <div className="min-w-0 py-0.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-botanical">
            {draft.family || "Unclassified"}
          </p>
          <p className="mt-1 truncate text-[17px] font-medium text-forest">{draft.commonName}</p>
          <p className="truncate font-display text-[12.5px] italic text-moss">{draft.scientificName}</p>
          {draft.demo && (
            <span className="mt-1.5 inline-flex rounded-full bg-gold/15 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#7a5f1c]">
              Demonstration record
            </span>
          )}
        </div>
      </div>

      {!duplicate && (
        <div className="mt-5 space-y-5">
          <div>
            <label htmlFor="save-notes" className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-moss">
              Field note <span className="font-normal normal-case tracking-normal text-moss/60">(optional)</span>
            </label>
            <textarea
              id="save-notes"
              value={notes}
              onChange={(event) => setNotes(event.target.value.slice(0, 500))}
              rows={3}
              placeholder="Where did it grow? What caught your eye?"
              className="field resize-none"
            />
            <p className="mt-1 text-right text-[10.5px] text-moss/60">{notes.length}/500</p>
          </div>

          <button
            type="button"
            onClick={() => setFavourite((value) => !value)}
            aria-pressed={favourite}
            className={cn(
              "flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition",
              favourite ? "border-clay/30 bg-clay/[0.06]" : "border-forest/[0.12] bg-paper hover:border-forest/25"
            )}
          >
            <span className="flex items-center gap-2.5">
              <Heart className={cn("h-4 w-4", favourite ? "fill-clay text-clay" : "text-moss")} />
              <span className="text-[13.5px] font-medium text-forest">Mark as a favourite</span>
            </span>
            <span className={cn("flex h-5 w-9 items-center rounded-full p-0.5 transition", favourite ? "bg-clay/80" : "bg-forest/15")}>
              <span className={cn("h-4 w-4 rounded-full bg-white shadow-sm transition-transform", favourite && "translate-x-4")} />
            </span>
          </button>

          <div>
            <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-moss">
              <MapPin className="h-3.5 w-3.5" /> Discovery location
            </p>
            <div className="grid grid-cols-3 gap-1.5 rounded-full border border-forest/10 bg-cream p-1">
              {[
                { id: "none", label: "Not now" },
                { id: "current", label: "My location" },
                { id: "manual", label: "Manual" },
              ].map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => {
                    if (option.id === "current") {
                      void requestLocation();
                    } else {
                      setLocationMode(option.id as typeof locationMode);
                      setLocationError(null);
                    }
                  }}
                  className={cn(
                    "rounded-full px-2 py-2 text-[11.5px] font-medium transition",
                    locationMode === option.id ? "bg-forest text-cream" : "text-moss hover:text-forest"
                  )}
                >
                  {option.id === "current" && locating ? "Locating…" : option.label}
                </button>
              ))}
            </div>

            {locationMode === "current" && location && (
              <div className="mt-2.5 flex items-start gap-2 rounded-xl bg-sage/40 px-3 py-2.5 text-[12px] text-forest">
                <Crosshair className="mt-0.5 h-3.5 w-3.5 shrink-0 text-botanical" />
                <div>
                  <p className="font-medium">Current location attached</p>
                  <p className="text-[11px] text-moss">
                    {location.lat.toFixed(5)}, {location.lng.toFixed(5)}
                    {location.accuracy ? ` · ±${location.accuracy} m` : ""}
                  </p>
                </div>
              </div>
            )}

            {locationMode === "manual" && (
              <div className="mt-2.5 space-y-2 rounded-xl border border-forest/10 bg-cream p-3">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="manual-lat" className="mb-1 block text-[10px] uppercase tracking-wider text-moss">Latitude</label>
                    <input
                      id="manual-lat"
                      inputMode="decimal"
                      value={manualLat}
                      onChange={(event) => setManualLat(event.target.value)}
                      placeholder="26.1445"
                      className="field px-3 py-2 text-[13px]"
                    />
                  </div>
                  <div>
                    <label htmlFor="manual-lng" className="mb-1 block text-[10px] uppercase tracking-wider text-moss">Longitude</label>
                    <input
                      id="manual-lng"
                      inputMode="decimal"
                      value={manualLng}
                      onChange={(event) => setManualLng(event.target.value)}
                      placeholder="91.7362"
                      className="field px-3 py-2 text-[13px]"
                    />
                  </div>
                </div>
                <input
                  value={manualLabel}
                  onChange={(event) => setManualLabel(event.target.value.slice(0, 80))}
                  placeholder="Place label (optional)"
                  className="field px-3 py-2 text-[13px]"
                  aria-label="Place label"
                />
                <Button type="button" variant="sage" size="sm" full onClick={applyManual}>
                  Use these coordinates
                </Button>
                {location && locationMode === "manual" && (
                  <p className="text-[11px] text-botanical">Attached: {location.lat}, {location.lng}</p>
                )}
              </div>
            )}

            {locationError && (
              <p className="mt-2 flex items-start gap-1.5 text-[11.5px] leading-snug text-clay">
                <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                {locationError}
              </p>
            )}

            <p className="mt-2 flex items-start gap-1.5 text-[10.5px] leading-snug text-moss/70">
              <ShieldCheck className="mt-0.5 h-3 w-3 shrink-0" />
              Location is requested only when you tap “My location”, and is saved only in this browser.
            </p>
          </div>
        </div>
      )}

      {locating && (
        <p className="mt-3 flex items-center gap-2 text-[11.5px] text-moss">
          <Loader2 className="h-3.5 w-3.5 animate-spin" /> Waiting for your device's location permission…
        </p>
      )}
    </Modal>
  );
}
