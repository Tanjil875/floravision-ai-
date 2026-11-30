import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowUpRight,
  Compass,
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import type { Category, Species } from "../types";
import { allSpecies, categories } from "../data";
import { PageHeader } from "../components/PageHeader";
import { PlantCard } from "../components/PlantCard";
import { Reveal } from "../components/Reveal";
import { EmptyState } from "../components/EmptyState";
import { Badge } from "../components/Feedback";
import { cn } from "../lib/utils";

const sortOptions = [
  { id: "common", label: "Common name" },
  { id: "scientific", label: "Scientific name" },
  { id: "family", label: "Family" },
] as const;

type SortId = (typeof sortOptions)[number]["id"];

function matchesQuery(species: Species, query: string): boolean {
  if (!query) return true;
  const haystack = [
    species.commonName,
    species.scientificName,
    species.family,
    species.genus,
    species.nativeRegion,
    species.summary,
    species.uses || "",
    species.traditionalUses || "",
  ]
    .join(" ")
    .toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((token) => haystack.includes(token));
}

function ListRow({ species }: { species: Species }) {
  return (
    <article className="group relative flex gap-4 overflow-hidden rounded-2xl border border-forest/10 bg-paper p-3 shadow-soft transition hover:border-forest/20 hover:shadow-lift sm:p-4">
      <Link to={`/plant/${species.slug}`} className="absolute inset-0 z-10" aria-label={`View ${species.commonName}`} />
      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-sage sm:h-28 sm:w-32">
        <img
          src={species.image}
          alt={`${species.commonName} (${species.scientificName})`}
          loading="lazy"
          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col py-0.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="eyebrow text-[9px]">{species.family}</p>
            <h3 className="mt-0.5 truncate text-[20px] leading-tight sm:text-[22px]">{species.commonName}</h3>
            <p className="truncate font-display text-[12px] italic text-moss">{species.scientificName}</p>
          </div>
          <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-moss transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-forest" />
        </div>
        <p className="mt-1.5 line-clamp-2 text-[12px] leading-relaxed text-moss">{species.summary}</p>
        <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-2">
          {species.categories.slice(0, 2).map((category) => (
            <span key={category} className="rounded-full bg-sage/60 px-2 py-0.5 text-[9px] font-medium uppercase tracking-[0.1em] text-forest/80">
              {categories.find((item) => item.id === category)?.label || category}
            </span>
          ))}
          <span className="truncate text-[10px] text-moss/70">{species.nativeRegion}</span>
        </div>
      </div>
    </article>
  );
}

export default function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const query = searchParams.get("q") || "";
  const activeCategory = (searchParams.get("category") as Category | "all" | null) || "all";
  const family = searchParams.get("family") || "all";
  const view = searchParams.get("view") === "list" ? "list" : "grid";
  const sort = (searchParams.get("sort") as SortId) || "common";

  const families = useMemo(
    () => Array.from(new Set(allSpecies.map((species) => species.family))).sort((a, b) => a.localeCompare(b)),
    []
  );

  const results = useMemo(() => {
    const filtered = allSpecies.filter((species) => {
      if (activeCategory !== "all" && !species.categories.includes(activeCategory)) return false;
      if (family !== "all" && species.family !== family) return false;
      return matchesQuery(species, query);
    });
    return filtered.sort((a, b) => {
      if (sort === "scientific") return a.scientificName.localeCompare(b.scientificName);
      if (sort === "family") return a.family.localeCompare(b.family) || a.commonName.localeCompare(b.commonName);
      return a.commonName.localeCompare(b.commonName);
    });
  }, [activeCategory, family, query, sort]);

  function update(key: string, value: string | null) {
    const next = new URLSearchParams(searchParams);
    if (!value || value === "all" || (key === "sort" && value === "common") || (key === "view" && value === "grid")) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  }

  const filtersActive = Boolean(query) || activeCategory !== "all" || family !== "all";

  return (
    <>
      <PageHeader
        eyebrow="The botanical atlas"
        title={
          <>
            Explore plants by <span className="italic">name, place or story.</span>
          </>
        }
        description="Thirty-five sourced profiles: garden favourites, tropical curiosities, and plants native to India and the eastern Himalaya."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="forest">
              <Compass className="h-3 w-3" /> {allSpecies.length} species
            </Badge>
            <Badge tone="outline">{families.length} families</Badge>
          </div>
        }
      >
        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-moss/60" />
            <input
              type="search"
              value={query}
              onChange={(event) => update("q", event.target.value)}
              placeholder="Search a plant, family or place — try “fig” or “Meghalaya”"
              aria-label="Search plants"
              className="field h-12 pl-11 pr-10"
            />
            {query && (
              <button
                type="button"
                onClick={() => update("q", null)}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-moss transition hover:bg-forest/[0.06] hover:text-forest"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <label className="sr-only" htmlFor="family-filter">
              Filter by family
            </label>
            <select
              id="family-filter"
              value={family}
              onChange={(event) => update("family", event.target.value)}
              className="field h-12 w-full min-w-0 cursor-pointer appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%235F7F69%22 stroke-width=%221.6%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[length:16px] bg-[right_14px_center] bg-no-repeat pl-4 pr-10 sm:w-[170px]"
            >
              <option value="all">All families</option>
              {families.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </div>
      </PageHeader>

      <div className="container-page py-7 sm:py-9">
        <div className="flex flex-col gap-4 border-b border-forest/10 pb-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="no-scrollbar -mx-5 flex gap-1.5 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {categories.map((category) => {
              const active = activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => update("category", category.id)}
                  aria-pressed={active}
                  className={cn("shrink-0", "chip", active && "chip-active")}
                >
                  {category.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-2 sm:justify-end">
            <div className="flex items-center gap-1.5">
              <SlidersHorizontal className="hidden h-3.5 w-3.5 text-moss sm:block" />
              <label className="sr-only" htmlFor="sort-select">
                Sort plants
              </label>
              <select
                id="sort-select"
                value={sort}
                onChange={(event) => update("sort", event.target.value)}
                className="rounded-full border border-forest/[0.12] bg-paper px-3 py-1.5 text-[12px] font-medium text-forest focus:outline-none focus:ring-2 focus:ring-botanical/20"
              >
                {sortOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center rounded-full border border-forest/[0.12] bg-paper p-0.5">
              <button
                type="button"
                onClick={() => update("view", "grid")}
                aria-label="Grid view"
                aria-pressed={view === "grid"}
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full transition",
                  view === "grid" ? "bg-forest text-cream" : "text-moss hover:text-forest"
                )}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => update("view", "list")}
                aria-label="List view"
                aria-pressed={view === "list"}
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full transition",
                  view === "list" ? "bg-forest text-cream" : "text-moss hover:text-forest"
                )}
              >
                <List className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[12.5px] text-moss">
            <span className="font-semibold text-forest">{results.length}</span>{" "}
            {results.length === 1 ? "plant" : "plants"}
            {query && <> matching “{query}”</>}
            {activeCategory !== "all" && (
              <> in <span className="text-forest">{categories.find((item) => item.id === activeCategory)?.label}</span></>
            )}
          </p>
          {filtersActive && (
            <button
              type="button"
              onClick={() => setSearchParams({}, { replace: true })}
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-botanical hover:text-forest"
            >
              <X className="h-3.5 w-3.5" /> Clear all filters
            </button>
          )}
        </div>

        {results.length === 0 ? (
          <EmptyState
            className="mt-8"
            icon={<Search className="h-6 w-6" />}
            title="No plants match that search."
            description="Try a broader term, a family name, or clear the filters to see the full catalogue."
            action={{ label: "View all plants", to: "/explore" }}
            secondary={
              <button
                type="button"
                onClick={() => setSearchParams({}, { replace: true })}
                className="text-[12.5px] font-medium text-botanical hover:text-forest"
              >
                Reset filters
              </button>
            }
          />
        ) : view === "grid" ? (
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {results.map((species, index) => (
              <Reveal key={species.slug} delay={Math.min(index * 40, 240)}>
                <PlantCard species={species} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="mt-5 space-y-2.5">
            {results.map((species, index) => (
              <Reveal key={species.slug} delay={Math.min(index * 30, 180)}>
                <ListRow species={species} />
              </Reveal>
            ))}
          </div>
        )}

        <div className="mt-12 flex flex-col gap-4 rounded-2xl border border-forest/10 bg-sage/30 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-botanical" />
            <p className="max-w-xl text-[12.5px] leading-relaxed text-moss">
              Looking for something not in the catalogue? Identify it from a photograph and FloraVision will fetch live
              taxonomic data for the species.
            </p>
          </div>
          <Link
            to="/identify"
            className="inline-flex shrink-0 items-center gap-1.5 text-[12.5px] font-semibold text-botanical hover:text-forest"
          >
            Identify a plant <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </>
  );
}
