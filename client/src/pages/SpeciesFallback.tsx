import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  BookmarkCheck,
  ExternalLink,
  Globe2,
  Heart,
  Info,
  Leaf,
  Loader2,
  RefreshCw,
  ScanLine,
  Search,
  ShieldAlert,
} from "lucide-react";
import type { EnrichmentData } from "../types";
import { useApp } from "../context/AppContext";
import { fetchEnrichment, ApiError } from "../lib/api";
import { countryName, formatDate } from "../lib/utils";
import { Badge } from "../components/Feedback";
import { Button, buttonStyles } from "../components/Button";
import { SavePlantDialog, type SaveDraft } from "../components/SavePlantDialog";

export default function SpeciesFallbackPage() {
  const [searchParams] = useSearchParams();
  const name = searchParams.get("name") || "";
  const common = searchParams.get("common") || "";
  const family = searchParams.get("family") || "";
  const { findSaved } = useApp();

  const [data, setData] = useState<EnrichmentData | null>(null);
  const [loading, setLoading] = useState(Boolean(name));
  const [error, setError] = useState<string | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);
  const [draft, setDraft] = useState<SaveDraft | null>(null);

  const load = useCallback(async () => {
    if (!name) return;
    setLoading(true);
    setError(null);
    try {
      setData(await fetchEnrichment(name, common));
    } catch (failure) {
      setError(failure instanceof ApiError ? failure.message : "Could not load live botanical data.");
    } finally {
      setLoading(false);
    }
  }, [common, name]);

  useEffect(() => {
    void load();
  }, [load]);

  const saved = name ? findSaved(name) : undefined;
  const wiki = data?.wikipedia;
  const gbif = data?.gbif;
  const image = wiki?.thumbnail || "/images/placeholder-leaf.svg";
  const hasPhoto = Boolean(wiki?.thumbnail);

  function openSave() {
    setDraft({
      commonName: common || wiki?.title || name,
      scientificName: name,
      family: family || gbif?.family || undefined,
      image,
      source: "plantnet",
      demo: false,
    });
    setSaveOpen(true);
  }

  if (!name) {
    return (
      <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
        <p className="eyebrow">No species selected</p>
        <h1 className="mt-3 max-w-lg text-[34px] leading-tight sm:text-[42px]">Start with a photograph.</h1>
        <p className="mt-3 max-w-md text-[13.5px] leading-relaxed text-moss">
          This page shows live botanical data for a species that is not in the curated atlas. Identify a plant to reach
          it.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link to="/identify" className={buttonStyles({ variant: "primary", size: "md" })}>
            <ScanLine className="h-4 w-4" /> Identify a plant
          </Link>
          <Link to="/explore" className={buttonStyles({ variant: "secondary", size: "md" })}>
            Browse the atlas
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="container-page pt-5 sm:pt-7">
        <nav className="flex flex-wrap items-center gap-1.5 text-[11.5px] text-moss" aria-label="Breadcrumb">
          <Link to="/identify" className="inline-flex items-center gap-1 hover:text-forest">
            <ArrowLeft className="h-3 w-3" /> Identify
          </Link>
          <span className="text-moss/40">/</span>
          <span className="truncate text-forest">{common || name}</span>
        </nav>
      </div>

      <article className="container-page pb-10 pt-4 sm:pt-6">
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10">
          <div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-[26px] border border-forest/10 bg-sage shadow-soft">
              <img src={image} alt={common || name} className="h-full w-full object-cover" />
              {!hasPhoto && (
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-forest/70 to-transparent p-3 pt-10">
                  <p className="text-[10px] leading-relaxed text-cream/85">
                    No licensed photograph was available for this record. The illustration is a placeholder.
                  </p>
                </div>
              )}
            </div>
            {hasPhoto && wiki && (
              <p className="mt-2 text-[10px] text-moss/70">
                Photograph from Wikipedia · {wiki.license} ·{" "}
                <a href={wiki.url} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-forest">
                  source
                </a>
              </p>
            )}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="gold">Outside the curated atlas</Badge>
              {(family || gbif?.family) && <Badge tone="outline">{family || gbif?.family}</Badge>}
            </div>
            <h1 className="mt-3 text-balance text-[36px] leading-[1.02] sm:text-[48px]">
              {common || wiki?.title || name}
            </h1>
            <p className="mt-2 font-display text-[17px] italic text-moss">{name}</p>

            <p className="mt-4 text-pretty text-[14px] leading-relaxed text-ink/85">
              {wiki?.extract ||
                "This species is not in the curated atlas. Live taxonomic data is shown below when GBIF is reachable. Verify the identification with a regional flora before relying on it."}
            </p>

            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              {saved ? (
                <Link to="/library" className={buttonStyles({ variant: "sage", size: "lg" })}>
                  <BookmarkCheck className="h-4 w-4" /> In your herbarium
                </Link>
              ) : (
                <Button size="lg" onClick={openSave}>
                  <Heart className="h-4 w-4" /> Save to herbarium
                </Button>
              )}
              <Link to="/identify" className={buttonStyles({ variant: "secondary", size: "lg" })}>
                <ScanLine className="h-4 w-4" /> Identify another
              </Link>
            </div>

            <div className="mt-6 rounded-2xl border border-gold/25 bg-gold/[0.06] px-4 py-3">
              <p className="flex items-start gap-2 text-[11.5px] leading-relaxed text-[#6f5719]">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                AI identification is a suggestion. Check the scientific name, the family and the alternative matches
                before saving or acting on a result.
              </p>
            </div>
          </div>
        </div>

        <section className="mt-10 border-t border-forest/10 pt-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Live botanical data</p>
              <h2 className="mt-1 text-[26px] leading-tight sm:text-[30px]">Taxonomy & distribution.</h2>
            </div>
            <Button variant="secondary" size="sm" onClick={() => void load()} loading={loading}>
              <RefreshCw className="h-3.5 w-3.5" /> Refresh
            </Button>
          </div>

          {loading ? (
            <div className="mt-5 flex min-h-[180px] flex-col items-center justify-center gap-2 text-moss">
              <Loader2 className="h-5 w-5 animate-spin text-botanical" />
              <p className="text-[12.5px]">Consulting GBIF and Wikipedia…</p>
            </div>
          ) : error ? (
            <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-clay/20 bg-clay/[0.04] p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-start gap-2 text-[12.5px] leading-relaxed text-clay">
                <Info className="mt-0.5 h-4 w-4 shrink-0" /> {error}
              </p>
              <Button size="sm" variant="secondary" onClick={() => void load()}>
                <RefreshCw className="h-3.5 w-3.5" /> Retry
              </Button>
            </div>
          ) : (
            <div className="mt-5 grid gap-4 lg:grid-cols-2">
              <div className="rounded-2xl border border-forest/10 bg-paper p-5">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-botanical">GBIF backbone</p>
                  {gbif ? <Badge tone="sage">Matched</Badge> : <Badge tone="outline">No match</Badge>}
                </div>
                {gbif ? (
                  <>
                    <p className="mt-3 font-display text-[19px] italic text-forest">{gbif.scientificName}</p>
                    <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-[11.5px]">
                      {[
                        ["Kingdom", gbif.kingdom],
                        ["Family", gbif.family],
                        ["Genus", gbif.genus],
                        ["Rank", gbif.rank],
                        ["Status", gbif.taxonomicStatus],
                        ["Year", gbif.year ? String(gbif.year) : undefined],
                      ].map(([label, value]) => (
                        <div key={label as string}>
                          <dt className="text-[9px] uppercase tracking-[0.12em] text-moss">{label}</dt>
                          <dd className="truncate text-forest">{value || "—"}</dd>
                        </div>
                      ))}
                    </dl>
                    {gbif.nativeCountries.length > 0 && (
                      <div className="mt-4">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-moss">Native to</p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {gbif.nativeCountries.slice(0, 12).map((country) => (
                            <span key={country.country} className="rounded-full bg-sage/60 px-2 py-0.5 text-[10.5px] text-forest">
                              {countryName(country.country)}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    <a
                      href={gbif.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-4 inline-flex items-center gap-1.5 text-[11.5px] font-medium text-botanical hover:text-forest"
                    >
                      View GBIF record <ExternalLink className="h-3 w-3" />
                    </a>
                  </>
                ) : (
                  <p className="mt-3 text-[12.5px] leading-relaxed text-moss">
                    GBIF returned no match for this name. The identification may use a synonym or a misspelling.
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-forest/10 bg-paper p-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-botanical">Wikipedia</p>
                {wiki ? (
                  <>
                    <p className="mt-3 text-[16px] font-medium text-forest">{wiki.title}</p>
                    {wiki.description && <p className="mt-0.5 text-[11.5px] capitalize text-moss">{wiki.description}</p>}
                    <p className="mt-3 line-clamp-6 text-[12.5px] leading-relaxed text-moss">{wiki.extract}</p>
                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-forest/[0.08] pt-3">
                      <span className="text-[10px] text-moss/60">{wiki.license}</span>
                      <a href={wiki.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-botanical hover:text-forest">
                        Read more <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </>
                ) : (
                  <p className="mt-3 text-[12.5px] leading-relaxed text-moss">
                    No Wikipedia summary was found.{" "}
                    <a
                      href={`https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(name)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-botanical underline underline-offset-2"
                    >
                      Search Wikipedia
                    </a>
                  </p>
                )}
                {data?.powo && (
                  <a href={data.powo} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 border-t border-forest/[0.08] pt-3 text-[11.5px] font-medium text-botanical hover:text-forest">
                    <Leaf className="h-3.5 w-3.5" /> Kew Plants of the World Online <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          )}

          {data && (
            <p className="mt-3 text-[10px] text-moss/60">
              Live data fetched {formatDate(data.fetchedAt)} · GBIF taxonomic backbone and Wikipedia · verify with a
              regional flora.
            </p>
          )}
        </section>

        <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-forest/10 bg-paper/70 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-2 text-[11.5px] leading-relaxed text-moss">
            <Globe2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-botanical" />
            Looking for a fully sourced profile? The curated atlas covers 35 species with local photographs.
          </p>
          <Link to="/explore" className="inline-flex shrink-0 items-center gap-1.5 text-[12px] font-medium text-botanical hover:text-forest">
            <Search className="h-3.5 w-3.5" /> Search the atlas
          </Link>
        </div>
      </article>

      <SavePlantDialog open={saveOpen} onClose={() => setSaveOpen(false)} draft={draft} />
    </>
  );
}
