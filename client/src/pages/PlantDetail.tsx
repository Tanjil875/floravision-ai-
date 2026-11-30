import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  BookmarkCheck,
  Check,
  Droplets,
  ExternalLink,
  FlaskConical,
  Globe2,
  Heart,
  Info,
  Leaf,
  RefreshCw,
  ScanLine,
  ShieldAlert,
  Sprout,
  Sun,
  Thermometer,
  TreePine,
} from "lucide-react";
import type { EnrichmentData, Species } from "../types";
import { getSpecies, categories, allSpecies } from "../data";
import { useApp } from "../context/AppContext";
import { fetchEnrichment, ApiError } from "../lib/api";
import { cn, countryName } from "../lib/utils";
import { Badge, Skeleton } from "../components/Feedback";
import { Button, buttonStyles } from "../components/Button";
import { SavePlantDialog, type SaveDraft } from "../components/SavePlantDialog";
import { PlantCard } from "../components/PlantCard";
import { Reveal } from "../components/Reveal";

const SAFETY_NOTES: Record<string, string> = {
  "nerium-oleander":
    "All parts of oleander — leaves, flowers, sap and smoke from burning it — contain cardiac glycosides and are highly toxic if eaten. Keep it away from children and pets, and never use it in food or home remedies.",
  "ficus-lyrata":
    "The milky sap can irritate skin and eyes, and the plant is toxic to cats and dogs if chewed. Wear gloves when pruning.",
  "monstera-deliciosa":
    "Leaves and stems contain calcium oxalate crystals and are toxic to cats and dogs if chewed. The fruit is edible only when fully ripe.",
  "anthurium-andraeanum":
    "All parts contain calcium oxalate crystals and can irritate the mouth and skin. Keep out of reach of children and pets.",
  "plumeria-rubra":
    "The milky sap can irritate skin and eyes. Do not eat any part of the plant.",
  "aloe-vera":
    "The clear gel is used topically, but the yellow latex just under the leaf skin is a strong laxative and should not be consumed casually.",
  "azadirachta-indica":
    "Neem oil and neem preparations must never be swallowed; ingestion can be seriously toxic, especially for children. Use only as directed and keep away from pets.",
};

function Section({
  id,
  index,
  title,
  children,
  className,
}: {
  id: string;
  index: string;
  title: string;
  children: import("react").ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={cn("scroll-mt-24 border-t border-forest/10 py-8 sm:py-10", className)}>
      <div className="flex items-baseline gap-3">
        <span className="text-[10px] font-semibold tabular-nums tracking-[0.18em] text-forest/30">{index}</span>
        <h2 className="text-[26px] leading-tight sm:text-[30px]">{title}</h2>
      </div>
      <div className="mt-4 sm:mt-5">{children}</div>
    </section>
  );
}

function Missing() {
  return <p className="text-[13px] italic text-moss/60">Not available in this record.</p>;
}

function FactRow({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-forest/[0.08] py-2.5 last:border-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
      <dt className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-moss">{label}</dt>
      <dd className="text-[13px] text-forest sm:text-right">{value || <span className="italic text-moss/50">Not available</span>}</dd>
    </div>
  );
}

function GrowingTile({ icon: Icon, label, value }: { icon: typeof Sun; label: string; value?: string }) {
  return (
    <div className="rounded-2xl border border-forest/10 bg-paper p-4">
      <div className="flex items-center gap-2 text-botanical">
        <Icon className="h-4 w-4" />
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em]">{label}</p>
      </div>
      <p className="mt-2 text-[13px] leading-relaxed text-forest">{value || <span className="italic text-moss/50">Not available</span>}</p>
    </div>
  );
}

function EnrichmentPanel({ species }: { species: Species }) {
  const [data, setData] = useState<EnrichmentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchEnrichment(species.scientificName, species.commonName);
      setData(result);
    } catch (failure) {
      setError(failure instanceof ApiError ? failure.message : "Could not reach the botanical databases.");
    } finally {
      setLoading(false);
    }
  }, [species.commonName, species.scientificName]);

  useEffect(() => {
    void load();
  }, [load]);

  const gbif = data?.gbif;
  const wiki = data?.wikipedia;
  const maxObserved = gbif?.observedCountries[0]?.records || 1;

  return (
    <section id="live-data" className="scroll-mt-24 border-t border-forest/10 py-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-baseline gap-3">
          <span className="text-[10px] font-semibold tabular-nums tracking-[0.18em] text-forest/30">07</span>
          <h2 className="text-[26px] leading-tight sm:text-[30px]">Live botanical data</h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-forest/10 px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.12em] text-moss">
          <span className="h-1.5 w-1.5 rounded-full bg-botanical" /> GBIF · Wikipedia
        </span>
      </div>
      <p className="mt-2 max-w-2xl text-[12.5px] leading-relaxed text-moss">
        Fetched live from the GBIF taxonomic backbone and Wikipedia. If the network is unavailable, the curated record
        above still works offline.
      </p>

      {loading ? (
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {[0, 1].map((key) => (
            <div key={key} className="rounded-2xl border border-forest/10 bg-paper p-5">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="mt-3 h-5 w-48" />
              <Skeleton className="mt-4 h-3 w-full" />
              <Skeleton className="mt-2 h-3 w-5/6" />
              <Skeleton className="mt-2 h-3 w-2/3" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-clay/20 bg-clay/[0.04] p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-2 text-[12.5px] leading-relaxed text-clay">
            <Info className="mt-0.5 h-4 w-4 shrink-0" /> {error} The curated record is unaffected.
          </p>
          <Button type="button" size="sm" variant="secondary" onClick={() => void load()}>
            <RefreshCw className="h-3.5 w-3.5" /> Retry
          </Button>
        </div>
      ) : (
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <div className="flex flex-col rounded-2xl border border-forest/10 bg-paper p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-botanical">GBIF backbone</p>
              {gbif ? <Badge tone="sage">Matched</Badge> : <Badge tone="outline">No match</Badge>}
            </div>
            {gbif ? (
              <>
                <p className="mt-3 font-display text-[19px] italic text-forest">{gbif.scientificName}</p>
                <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-moss">
                  {gbif.rank && <span>Rank: {gbif.rank}</span>}
                  {gbif.taxonomicStatus && <span>Status: {gbif.taxonomicStatus}</span>}
                  {gbif.family && <span>Family: {gbif.family}</span>}
                </div>

                {gbif.nativeCountries.length > 0 && (
                  <div className="mt-4">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-moss">Native to</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {gbif.nativeCountries.slice(0, 14).map((country) => (
                        <span key={country.country} className="rounded-full bg-sage/60 px-2 py-0.5 text-[10.5px] text-forest">
                          {countryName(country.country)}
                        </span>
                      ))}
                      {gbif.nativeCountries.length > 14 && (
                        <span className="px-1 py-0.5 text-[10.5px] text-moss">+{gbif.nativeCountries.length - 14} more</span>
                      )}
                    </div>
                  </div>
                )}

                {gbif.introducedCountries.length > 0 && (
                  <div className="mt-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-moss">Introduced to</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {gbif.introducedCountries.slice(0, 10).map((country) => (
                        <span key={country.country} className="rounded-full border border-forest/[0.12] px-2 py-0.5 text-[10.5px] text-moss">
                          {countryName(country.country)}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {gbif.observedCountries.length > 0 && (
                  <div className="mt-4">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-moss">Most observed in</p>
                    <div className="mt-2 space-y-1.5">
                      {gbif.observedCountries.slice(0, 6).map((country) => (
                        <div key={country.code} className="flex items-center gap-2">
                          <span className="w-24 shrink-0 truncate text-[11px] text-forest">{countryName(country.code)}</span>
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-forest/[0.08]">
                            <div
                              className="h-full rounded-full bg-botanical/60"
                              style={{ width: `${Math.max(6, (country.records / maxObserved) * 100)}%` }}
                            />
                          </div>
                          <span className="w-12 shrink-0 text-right text-[10px] tabular-nums text-moss">
                            {country.records.toLocaleString("en-GB")}
                          </span>
                        </div>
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
                  View the GBIF record <ExternalLink className="h-3 w-3" />
                </a>
              </>
            ) : (
              <p className="mt-3 text-[12.5px] leading-relaxed text-moss">
                GBIF returned no backbone match for this name. The curated record above is shown instead.
              </p>
            )}
          </div>

          <div className="flex flex-col rounded-2xl border border-forest/10 bg-paper p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-botanical">Wikipedia</p>
            {wiki ? (
              <>
                <div className="mt-3 flex gap-3">
                  {wiki.thumbnail && (
                    <img
                      src={wiki.thumbnail}
                      alt=""
                      className="h-16 w-16 shrink-0 rounded-xl object-cover"
                      loading="lazy"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-[16px] font-medium text-forest">{wiki.title}</p>
                    {wiki.description && <p className="mt-0.5 text-[11.5px] capitalize text-moss">{wiki.description}</p>}
                  </div>
                </div>
                <p className="mt-3 line-clamp-6 text-[12.5px] leading-relaxed text-moss">{wiki.extract}</p>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4">
                  <span className="text-[10px] text-moss/60">Text: {wiki.license}</span>
                  <a
                    href={wiki.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-botanical hover:text-forest"
                  >
                    Read on Wikipedia <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </>
            ) : (
              <p className="mt-3 text-[12.5px] leading-relaxed text-moss">
                No Wikipedia summary was found for this name. Try the{" "}
                <a
                  href={`https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(species.scientificName)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-botanical underline underline-offset-2"
                >
                  Wikipedia search
                </a>
                .
              </p>
            )}
            {data?.powo && (
              <a
                href={data.powo}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 border-t border-forest/[0.08] pt-3 text-[11.5px] font-medium text-botanical hover:text-forest"
              >
                <Leaf className="h-3.5 w-3.5" /> Search Kew Plants of the World Online <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default function PlantDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const species = getSpecies(slug);
  const { findSaved } = useApp();
  const [saveOpen, setSaveOpen] = useState(false);
  const [draft, setDraft] = useState<SaveDraft | null>(null);

  const saved = species ? findSaved(species.scientificName) : undefined;

  const related = useMemo(() => {
    if (!species) return [];
    const sameFamily = allSpecies.filter((item) => item.slug !== species.slug && item.family === species.family);
    const sharedCategory = allSpecies.filter(
      (item) =>
        item.slug !== species.slug &&
        item.family !== species.family &&
        item.categories.some((category) => species.categories.includes(category))
    );
    return [...sameFamily, ...sharedCategory].slice(0, 3);
  }, [species]);

  if (!species) {
    return (
      <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
        <p className="eyebrow">Species not found</p>
        <h1 className="mt-3 max-w-lg text-[34px] leading-tight sm:text-[42px]">
          This specimen is not in the atlas yet.
        </h1>
        <p className="mt-3 max-w-md text-[13.5px] leading-relaxed text-moss">
          The link may be out of date, or the plant may need to be identified from a photograph first.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link to="/explore" className={buttonStyles({ variant: "primary", size: "md" })}>
            Browse the atlas
          </Link>
          <Link to="/identify" className={buttonStyles({ variant: "secondary", size: "md" })}>
            Identify a plant
          </Link>
        </div>
      </div>
    );
  }

  const conservationFlag = species.conservation && /endangered|vulnerable|threatened|declin/i.test(species.conservation);
  const safety = SAFETY_NOTES[species.slug];

  function openSave() {
    if (!species) return;
    setDraft({
      slug: species.slug,
      commonName: species.commonName,
      scientificName: species.scientificName,
      family: species.family,
      image: species.image,
      source: "sample",
      demo: false,
    });
    setSaveOpen(true);
  }

  return (
    <>
      <div className="container-page pt-5 sm:pt-7">
        <nav className="flex flex-wrap items-center gap-1.5 text-[11.5px] text-moss" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-forest">Home</Link>
          <span className="text-moss/40">/</span>
          <Link to="/explore" className="hover:text-forest">Explore</Link>
          <span className="text-moss/40">/</span>
          <span className="truncate text-forest">{species.commonName}</span>
        </nav>
      </div>

      <article className="container-page pb-6 pt-4 sm:pt-6">
        <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
          <Reveal className="relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[26px] border border-forest/10 bg-sage shadow-soft sm:aspect-[5/4]">
              <img
                src={species.image}
                alt={`${species.commonName} (${species.scientificName})`}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-forest/75 via-forest/20 to-transparent p-3 pt-12">
                <a
                  href={species.imageCredit.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-black/25 px-2.5 py-1 text-[9.5px] text-cream/85 backdrop-blur transition hover:bg-black/40"
                >
                  Photo: {species.imageCredit.author} · {species.imageCredit.license} · {species.imageCredit.source}
                  <ExternalLink className="h-2.5 w-2.5" />
                </a>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {species.categories.map((category) => (
                <Link
                  key={category}
                  to={`/explore?category=${category}`}
                  className="rounded-full border border-forest/[0.12] bg-paper px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.1em] text-moss transition hover:border-botanical/40 hover:text-forest"
                >
                  {categories.find((item) => item.id === category)?.label || category}
                </Link>
              ))}
            </div>
          </Reveal>

          <div className="flex flex-col">
            <p className="eyebrow">{species.family} · {species.genus}</p>
            <h1 className="mt-2 text-balance text-[38px] leading-[0.98] sm:text-[50px] lg:text-[56px]">
              {species.commonName}
            </h1>
            <p className="mt-2 font-display text-[17px] italic text-moss sm:text-[19px]">{species.scientificName}</p>

            <p className="mt-4 text-pretty text-[14.5px] leading-relaxed text-ink/85">{species.summary}</p>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sage/70 px-3 py-1.5 text-[11px] font-medium text-forest">
                <Leaf className="h-3.5 w-3.5 text-botanical" /> {species.type}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-forest/[0.12] px-3 py-1.5 text-[11px] text-moss">
                <Globe2 className="h-3.5 w-3.5" /> {species.nativeRegion}
              </span>
            </div>

            {conservationFlag && (
              <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-clay/20 bg-clay/[0.05] px-3.5 py-3">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-clay">Conservation note</p>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-clay/90">{species.conservation}</p>
                </div>
              </div>
            )}

            {safety && (
              <div className="mt-3 flex items-start gap-2.5 rounded-2xl border border-gold/30 bg-gold/[0.07] px-3.5 py-3">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#8a6a1e]" />
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7a5f1c]">Safety</p>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-[#6f5719]">{safety}</p>
                </div>
              </div>
            )}

            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              {saved ? (
                <Link to="/library" className={buttonStyles({ variant: "sage", size: "lg", className: "w-full sm:w-auto" })}>
                  <BookmarkCheck className="h-4 w-4" /> In your herbarium
                </Link>
              ) : (
                <Button size="lg" onClick={openSave} className="w-full sm:w-auto">
                  <Heart className="h-4 w-4" /> Save to herbarium
                </Button>
              )}
              <Link
                to="/identify"
                className={buttonStyles({ variant: "secondary", size: "lg", className: "w-full sm:w-auto" })}
              >
                <ScanLine className="h-4 w-4" /> Identify another
              </Link>
            </div>

            <dl className="mt-6 border-t border-forest/10 pt-1">
              <FactRow label="Family" value={species.family} />
              <FactRow label="Genus" value={species.genus} />
              <FactRow label="Species epithet" value={species.speciesEpithet} />
              <FactRow label="Growth form" value={species.type} />
              <FactRow label="Native range" value={species.nativeRegion} />
              <FactRow label="Habitat" value={species.habitat} />
            </dl>
          </div>
        </div>

        <div className="mt-10 grid gap-x-10 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0">
            <Section id="overview" index="01" title="Overview">
              <div className="max-w-2xl space-y-4 text-[14px] leading-[1.75] text-ink/85">
                {species.description.split("\n\n").map((paragraph) => (
                  <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                ))}
              </div>
              {species.countries && species.countries.length > 0 && (
                <div className="mt-5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-moss">Countries of origin</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {species.countries.map((country) => (
                      <span key={country} className="rounded-full border border-forest/[0.12] bg-paper px-2.5 py-1 text-[11px] text-forest">
                        {country}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </Section>

            <Section id="characteristics" index="02" title="Characteristics">
              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  { icon: Leaf, label: "Leaves", value: species.leaves },
                  { icon: Sprout, label: "Flowers", value: species.flowers },
                  { icon: TreePine, label: "Fruit", value: species.fruit },
                ].map((item) => (
                  <div key={item.label} className="rounded-2xl border border-forest/10 bg-paper p-4">
                    <div className="flex items-center gap-2 text-botanical">
                      <item.icon className="h-4 w-4" />
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em]">{item.label}</p>
                    </div>
                    <p className="mt-2 text-[12.5px] leading-relaxed text-ink/80">
                      {item.value || <span className="italic text-moss/50">Not available in this record.</span>}
                    </p>
                  </div>
                ))}
              </div>
            </Section>

            <Section id="range" index="03" title="Habitat & range">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-moss">Habitat</p>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink/80">{species.habitat || <Missing />}</p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-moss">Distribution</p>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink/80">{species.distribution || <Missing />}</p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-moss">Native region</p>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink/80">{species.nativeRegion}</p>
                </div>
              </div>
            </Section>

            <Section id="ecology" index="04" title="Ecology & uses">
              <div className="space-y-5">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-moss">Ecology</p>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink/80">{species.ecology || <Missing />}</p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-moss">Benefits</p>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink/80">{species.benefits || <Missing />}</p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-moss">Uses</p>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink/80">{species.uses || <Missing />}</p>
                </div>
                {species.traditionalUses && (
                  <div className="flex items-start gap-3 rounded-2xl border border-gold/25 bg-gold/[0.06] px-4 py-3.5">
                    <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-[#8a6a1e]" />
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7a5f1c]">
                        Traditional use — not medical advice
                      </p>
                      <p className="mt-1 text-[12.5px] leading-relaxed text-[#6f5719]">{species.traditionalUses}</p>
                    </div>
                  </div>
                )}
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-moss">Conservation</p>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink/80">
                    {species.conservation || <Missing />}
                  </p>
                </div>
              </div>
            </Section>

            <Section id="growing" index="05" title="Growing notes">
              {species.growing ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  <GrowingTile icon={Sun} label="Light" value={species.growing.sunlight} />
                  <GrowingTile icon={Droplets} label="Water" value={species.growing.water} />
                  <GrowingTile icon={Sprout} label="Soil" value={species.growing.soil} />
                  <GrowingTile icon={Thermometer} label="Climate" value={species.growing.climate} />
                </div>
              ) : (
                <Missing />
              )}
            </Section>

            <Section id="facts" index="06" title="Field notes">
              {species.facts && species.facts.length > 0 ? (
                <ul className="grid gap-2.5 sm:grid-cols-2">
                  {species.facts.map((fact) => (
                    <li key={fact} className="flex items-start gap-2.5 rounded-2xl border border-forest/10 bg-paper p-3.5">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-botanical" />
                      <span className="text-[12.5px] leading-relaxed text-ink/80">{fact}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <Missing />
              )}
            </Section>

            <EnrichmentPanel species={species} />
          </div>

          <aside className="mt-8 space-y-4 lg:mt-0 lg:pt-10">
            <div className="rounded-2xl border border-forest/10 bg-sage/30 p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-botanical">Record sources</p>
              <p className="mt-2 text-[12px] leading-relaxed text-moss">
                Curated from Kew Plants of the World Online, GBIF and Wikipedia. Where a fact could not be verified, the
                field is left blank rather than guessed.
              </p>
              <div className="mt-4 space-y-2">
                <a
                  href={`https://powo.science.kew.org/?q=${encodeURIComponent(species.scientificName)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between gap-2 rounded-xl border border-forest/10 bg-paper px-3 py-2.5 text-[12px] font-medium text-forest transition hover:border-botanical/40"
                >
                  <span className="inline-flex items-center gap-2"><BookOpen className="h-3.5 w-3.5 text-botanical" /> Plants of the World Online</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-moss" />
                </a>
                <a
                  href={`https://www.gbif.org/species/search?q=${encodeURIComponent(species.scientificName)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between gap-2 rounded-xl border border-forest/10 bg-paper px-3 py-2.5 text-[12px] font-medium text-forest transition hover:border-botanical/40"
                >
                  <span className="inline-flex items-center gap-2"><Globe2 className="h-3.5 w-3.5 text-botanical" /> GBIF species search</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-moss" />
                </a>
                <a
                  href={`https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(species.scientificName)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between gap-2 rounded-xl border border-forest/10 bg-paper px-3 py-2.5 text-[12px] font-medium text-forest transition hover:border-botanical/40"
                >
                  <span className="inline-flex items-center gap-2"><BookOpen className="h-3.5 w-3.5 text-botanical" /> Wikipedia</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-moss" />
                </a>
              </div>
            </div>

            <div className="rounded-2xl border border-forest/10 bg-paper p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-botanical">Image credit</p>
              <p className="mt-2 text-[12px] leading-relaxed text-moss">
                {species.imageCredit.author} · {species.imageCredit.license} · via {species.imageCredit.source}
              </p>
              <a
                href={species.imageCredit.url}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 text-[11.5px] font-medium text-botanical hover:text-forest"
              >
                View the original observation <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <div className="rounded-2xl border border-forest/10 bg-paper p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-botanical">Keep exploring</p>
              <div className="mt-3 space-y-1">
                {["overview", "characteristics", "range", "ecology", "growing", "facts"].map((anchor, index) => (
                  <a
                    key={anchor}
                    href={`#${anchor}`}
                    className="flex items-center justify-between rounded-lg px-2 py-1.5 text-[12px] capitalize text-moss transition hover:bg-sage/40 hover:text-forest"
                  >
                    {anchor === "range" ? "Habitat & range" : anchor === "ecology" ? "Ecology & uses" : anchor === "facts" ? "Field notes" : anchor}
                    <span className="text-[9px] tabular-nums text-forest/25">0{index + 1}</span>
                  </a>
                ))}
              </div>
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <section className="mt-10 border-t border-forest/10 pt-8">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Related specimens</p>
                <h2 className="mt-1 text-[26px] leading-tight sm:text-[30px]">More from the same corner of the atlas.</h2>
              </div>
              <Link to="/explore" className="hidden shrink-0 items-center gap-1.5 text-[12.5px] font-medium text-botanical hover:text-forest sm:inline-flex">
                All plants <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item, index) => (
                <Reveal key={item.slug} delay={index * 60}>
                  <PlantCard species={item} />
                </Reveal>
              ))}
            </div>
          </section>
        )}

        <div className="mt-10 flex flex-col gap-3 rounded-2xl border border-forest/10 bg-paper/70 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-2 text-[11.5px] leading-relaxed text-moss">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-botanical" />
            This record is for education. Never eat a wild plant based on an app identification, and always verify
            traditional uses with a qualified professional.
          </p>
          <Link to="/identify" className="inline-flex shrink-0 items-center gap-1.5 text-[12px] font-medium text-botanical hover:text-forest">
            <ScanLine className="h-3.5 w-3.5" /> Identify a plant
          </Link>
        </div>

        <div className="mt-6 flex items-center justify-between">
          <Link to="/explore" className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-moss hover:text-forest">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to the atlas
          </Link>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="inline-flex items-center gap-1.5 text-[12px] text-moss hover:text-forest"
          >
            Back to top <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </article>

      <SavePlantDialog open={saveOpen} onClose={() => setSaveOpen(false)} draft={draft} />
    </>
  );
}
