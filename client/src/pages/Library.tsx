import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BookMarked,
  CalendarDays,
  Download,
  Heart,
  Images,
  LayoutGrid,
  Leaf,
  List,
  MapPin,
  Pencil,
  Plus,
  ScanLine,
  Search,
  Trash2,
  X,
} from "lucide-react";
import type { PlantRecord } from "../types";
import { useApp } from "../context/AppContext";
import { PageHeader } from "../components/PageHeader";
import { Button, buttonStyles } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { Badge } from "../components/Feedback";
import { Modal } from "../components/Modal";
import { Reveal } from "../components/Reveal";
import { cn, downloadJson, formatCoord, formatDate, relativeDate } from "../lib/utils";

type FilterId = "all" | "favourites" | "mapped";
type SortId = "recent" | "oldest" | "name";

const filters: { id: FilterId; label: string }[] = [
  { id: "all", label: "All specimens" },
  { id: "favourites", label: "Favourites" },
  { id: "mapped", label: "Mapped" },
];

function RecordCard({
  record,
  onEdit,
  onRemove,
  onView,
}: {
  record: PlantRecord;
  onEdit: (record: PlantRecord) => void;
  onRemove: (record: PlantRecord) => void;
  onView: (record: PlantRecord) => void;
}) {
  const { toggleFavourite } = useApp();

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[24px] border border-forest/10 bg-paper shadow-soft transition hover:border-forest/20 hover:shadow-lift">
      <div className="relative aspect-[4/3] overflow-hidden bg-sage">
        <img
          src={record.image}
          alt={record.commonName}
          loading="lazy"
          className="h-full w-full object-cover transition duration-[900ms] group-hover:scale-[1.04]"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {record.demo && <Badge tone="cream">Sample</Badge>}
          {record.source === "plantnet" && <Badge tone="cream">AI identified</Badge>}
          {record.source === "sample" && <Badge tone="cream">Catalogue</Badge>}
        </div>
        <button
          type="button"
          onClick={() => toggleFavourite(record.id)}
          aria-label={record.favourite ? `Remove ${record.commonName} from favourites` : `Add ${record.commonName} to favourites`}
          aria-pressed={record.favourite}
          className={cn(
            "absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full backdrop-blur transition",
            record.favourite ? "bg-cream text-clay shadow-soft" : "bg-black/25 text-cream hover:bg-black/40"
          )}
        >
          <Heart className={cn("h-4 w-4", record.favourite && "fill-clay")} />
        </button>
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-forest/70 to-transparent p-3 pt-10">
          <span className="rounded-full bg-black/25 px-2 py-0.5 text-[9px] uppercase tracking-[0.12em] text-cream/85 backdrop-blur">
            {record.family || "Unclassified"}
          </span>
          <span className="text-[9.5px] text-cream/75">{relativeDate(record.identifiedAt)}</span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="truncate text-[20px] leading-tight">{record.commonName}</h3>
        <p className="truncate font-display text-[12px] italic text-moss">{record.scientificName}</p>

        {record.notes ? (
          <p className="mt-2 line-clamp-2 text-[12px] leading-relaxed text-moss/90">{record.notes}</p>
        ) : (
          <p className="mt-2 text-[12px] italic text-moss/50">No field note yet.</p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] text-moss/80">
          <span className="inline-flex items-center gap-1"><CalendarDays className="h-3 w-3" /> {formatDate(record.identifiedAt)}</span>
          {record.location && (
            <span className="inline-flex min-w-0 items-center gap-1">
              <MapPin className="h-3 w-3 shrink-0" />
              <span className="truncate">{record.location.label || formatCoord(record.location.lat, "lat")}</span>
            </span>
          )}
        </div>

        <div className="mt-3 flex items-center gap-1.5 border-t border-forest/[0.08] pt-3">
          {record.slug ? (
            <Link
              to={`/plant/${record.slug}`}
              className="inline-flex h-8 items-center gap-1 rounded-full bg-sage/70 px-3 text-[11.5px] font-medium text-forest transition hover:bg-sage"
            >
              <Leaf className="h-3 w-3" /> Open record
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => onView(record)}
              className="inline-flex h-8 items-center gap-1 rounded-full bg-sage/70 px-3 text-[11.5px] font-medium text-forest transition hover:bg-sage"
            >
              <Leaf className="h-3 w-3" /> Details
            </button>
          )}
          <button
            type="button"
            onClick={() => onEdit(record)}
            aria-label={`Edit ${record.commonName}`}
            className="ml-auto flex h-8 w-8 items-center justify-center rounded-full text-moss transition hover:bg-forest/[0.06] hover:text-forest"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onRemove(record)}
            aria-label={`Remove ${record.commonName}`}
            className="flex h-8 w-8 items-center justify-center rounded-full text-moss transition hover:bg-clay/10 hover:text-clay"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}

function RecordRow({
  record,
  onEdit,
  onRemove,
  onView,
}: {
  record: PlantRecord;
  onEdit: (record: PlantRecord) => void;
  onRemove: (record: PlantRecord) => void;
  onView: (record: PlantRecord) => void;
}) {
  const { toggleFavourite } = useApp();
  return (
    <article className="flex gap-3 rounded-2xl border border-forest/10 bg-paper p-3 shadow-soft sm:gap-4 sm:p-4">
      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-sage sm:h-24 sm:w-24">
        <img src={record.image} alt={record.commonName} loading="lazy" className="h-full w-full object-cover" />
        {record.favourite && (
          <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-cream/95 text-clay">
            <Heart className="h-3 w-3 fill-clay" />
          </span>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-botanical">{record.family || "Unclassified"}</span>
              {record.demo && <span className="rounded-full bg-gold/15 px-1.5 py-0.5 text-[8.5px] font-semibold uppercase tracking-[0.1em] text-[#7a5f1c]">Sample</span>}
            </div>
            <h3 className="truncate text-[18px] leading-tight">{record.commonName}</h3>
            <p className="truncate font-display text-[11.5px] italic text-moss">{record.scientificName}</p>
          </div>
          <button
            type="button"
            onClick={() => toggleFavourite(record.id)}
            aria-label={record.favourite ? "Remove from favourites" : "Add to favourites"}
            aria-pressed={record.favourite}
            className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition", record.favourite ? "text-clay" : "text-moss hover:bg-forest/[0.06] hover:text-forest")}
          >
            <Heart className={cn("h-4 w-4", record.favourite && "fill-clay")} />
          </button>
        </div>
        {record.notes && <p className="mt-1 line-clamp-1 text-[11.5px] text-moss">{record.notes}</p>}
        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-2 text-[10.5px] text-moss/80">
          <span>{formatDate(record.identifiedAt)}</span>
          {record.location && <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" /> {record.location.label || formatCoord(record.location.lat, "lat")}</span>}
        </div>
      </div>
      <div className="flex shrink-0 flex-col items-center justify-center gap-1">
        {record.slug ? (
          <Link to={`/plant/${record.slug}`} aria-label={`Open ${record.commonName}`} className="flex h-8 w-8 items-center justify-center rounded-full text-moss transition hover:bg-sage/60 hover:text-forest">
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        ) : (
          <button type="button" onClick={() => onView(record)} aria-label={`View ${record.commonName}`} className="flex h-8 w-8 items-center justify-center rounded-full text-moss transition hover:bg-sage/60 hover:text-forest">
            <ArrowUpRight className="h-4 w-4" />
          </button>
        )}
        <button type="button" onClick={() => onEdit(record)} aria-label={`Edit ${record.commonName}`} className="flex h-8 w-8 items-center justify-center rounded-full text-moss transition hover:bg-forest/[0.06] hover:text-forest">
          <Pencil className="h-3.5 w-3.5" />
        </button>
        <button type="button" onClick={() => onRemove(record)} aria-label={`Remove ${record.commonName}`} className="flex h-8 w-8 items-center justify-center rounded-full text-moss transition hover:bg-clay/10 hover:text-clay">
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </article>
  );
}

export default function LibraryPage() {
  const { library, updateRecord, removeRecord, addToast } = useApp();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterId>("all");
  const [sort, setSort] = useState<SortId>("recent");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [editing, setEditing] = useState<PlantRecord | null>(null);
  const [viewing, setViewing] = useState<PlantRecord | null>(null);
  const [editNotes, setEditNotes] = useState("");
  const [editFavourite, setEditFavourite] = useState(false);
  const [removeTarget, setRemoveTarget] = useState<PlantRecord | null>(null);

  const stats = useMemo(() => {
    const species = new Set(library.map((record) => record.scientificName.toLowerCase())).size;
    const families = new Set(library.map((record) => record.family).filter(Boolean)).size;
    return {
      total: library.length,
      species,
      families,
      favourites: library.filter((record) => record.favourite).length,
      mapped: library.filter((record) => record.location).length,
    };
  }, [library]);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const filtered = library.filter((record) => {
      if (filter === "favourites" && !record.favourite) return false;
      if (filter === "mapped" && !record.location) return false;
      if (!needle) return true;
      return [record.commonName, record.scientificName, record.family || "", record.notes, record.location?.label || ""]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
    return filtered.sort((a, b) => {
      if (sort === "name") return a.commonName.localeCompare(b.commonName);
      const diff = +new Date(b.identifiedAt) - +new Date(a.identifiedAt);
      return sort === "oldest" ? -diff : diff;
    });
  }, [filter, library, query, sort]);

  function openEdit(record: PlantRecord) {
    setEditing(record);
    setEditNotes(record.notes);
    setEditFavourite(record.favourite);
  }

  function saveEdit() {
    if (!editing) return;
    updateRecord(editing.id, { notes: editNotes.trim(), favourite: editFavourite });
    setEditing(null);
    addToast("Specimen updated.", "success");
  }

  function exportLibrary() {
    downloadJson(`floravision-herbarium-${new Date().toISOString().slice(0, 10)}.json`, {
      exportedAt: new Date().toISOString(),
      app: "FloraVision AI",
      records: library,
    });
    addToast("Herbarium exported as JSON.", "success");
  }

  return (
    <>
      <PageHeader
        eyebrow="Personal herbarium"
        title={
          <>
            Your collection, <span className="italic">kept like a field journal.</span>
          </>
        }
        description="Every specimen you save lives here — with its photograph, field note, date and the place you found it. Stored privately in this browser."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="md" onClick={exportLibrary} disabled={library.length === 0}>
              <Download className="h-4 w-4" /> Export
            </Button>
            <Link to="/identify" className={buttonStyles({ variant: "primary", size: "md" })}>
              <ScanLine className="h-4 w-4" /> Identify
            </Link>
          </div>
        }
      />

      <div className="container-page py-8 sm:py-10">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-forest/10 bg-forest/10 sm:grid-cols-4">
          {[
            { label: "Specimens", value: stats.total, icon: BookMarked },
            { label: "Species", value: stats.species, icon: Leaf },
            { label: "Families", value: stats.families, icon: Images },
            { label: "Favourites", value: stats.favourites, icon: Heart },
          ].map((stat) => (
            <div key={stat.label} className="bg-paper px-4 py-4">
              <div className="flex items-center gap-1.5 text-botanical/70">
                <stat.icon className="h-3.5 w-3.5" />
                <span className="text-[9px] font-semibold uppercase tracking-[0.14em]">{stat.label}</span>
              </div>
              <p className="mt-1.5 display text-[30px] leading-none tabular-nums text-forest">
                {String(stat.value).padStart(2, "0")}
              </p>
            </div>
          ))}
        </div>

        {library.length === 0 ? (
          <EmptyState
            className="mt-8"
            icon={<BookMarked className="h-6 w-6" />}
            title="Your herbarium is empty."
            description="Identify a plant and save it here, or browse the atlas and save a species you want to remember."
            action={{ label: "Identify your first plant", to: "/identify" }}
            secondary={
              <Link to="/explore" className="text-[12.5px] font-medium text-botanical hover:text-forest">
                Browse the plant atlas
              </Link>
            }
          />
        ) : (
          <>
            <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-moss/60" />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search your specimens, notes or places…"
                  aria-label="Search your herbarium"
                  className="field h-11 pl-11 pr-10"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-moss transition hover:bg-forest/[0.06] hover:text-forest"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex rounded-full border border-forest/[0.12] bg-paper p-0.5">
                  {filters.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setFilter(item.id)}
                      aria-pressed={filter === item.id}
                      className={cn(
                        "rounded-full px-3 py-1.5 text-[11.5px] font-medium transition",
                        filter === item.id ? "bg-forest text-cream" : "text-moss hover:text-forest"
                      )}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <label className="sr-only" htmlFor="library-sort">
                  Sort specimens
                </label>
                <select
                  id="library-sort"
                  value={sort}
                  onChange={(event) => setSort(event.target.value as SortId)}
                  className="rounded-full border border-forest/[0.12] bg-paper px-3 py-2 text-[11.5px] font-medium text-forest focus:outline-none focus:ring-2 focus:ring-botanical/20"
                >
                  <option value="recent">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="name">Common name</option>
                </select>

                <div className="flex items-center rounded-full border border-forest/[0.12] bg-paper p-0.5">
                  <button
                    type="button"
                    onClick={() => setView("grid")}
                    aria-label="Grid view"
                    aria-pressed={view === "grid"}
                    className={cn("flex h-7 w-7 items-center justify-center rounded-full transition", view === "grid" ? "bg-forest text-cream" : "text-moss hover:text-forest")}
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setView("list")}
                    aria-label="List view"
                    aria-pressed={view === "list"}
                    className={cn("flex h-7 w-7 items-center justify-center rounded-full transition", view === "list" ? "bg-forest text-cream" : "text-moss hover:text-forest")}
                  >
                    <List className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <p className="mt-4 text-[12px] text-moss">
              Showing <span className="font-semibold text-forest">{results.length}</span> of {library.length}{" "}
              {library.length === 1 ? "specimen" : "specimens"}
              {filter !== "all" && <> · {filters.find((item) => item.id === filter)?.label.toLowerCase()}</>}
            </p>

            {results.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-forest/20 bg-paper/60 px-5 py-12 text-center">
                <p className="display text-[24px] text-forest">Nothing matches that filter.</p>
                <p className="mx-auto mt-2 max-w-sm text-[13px] text-moss">
                  Try another search term or switch back to all specimens.
                </p>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="mt-4"
                  onClick={() => {
                    setQuery("");
                    setFilter("all");
                  }}
                >
                  Reset filters
                </Button>
              </div>
            ) : view === "grid" ? (
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
                {results.map((record, index) => (
                  <Reveal key={record.id} delay={Math.min(index * 40, 200)}>
                    <RecordCard record={record} onEdit={openEdit} onRemove={setRemoveTarget} onView={setViewing} />
                  </Reveal>
                ))}
              </div>
            ) : (
              <div className="mt-4 space-y-2.5">
                {results.map((record, index) => (
                  <Reveal key={record.id} delay={Math.min(index * 30, 160)}>
                    <RecordRow record={record} onEdit={openEdit} onRemove={setRemoveTarget} onView={setViewing} />
                  </Reveal>
                ))}
              </div>
            )}

            <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-forest/10 bg-sage/25 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[12px] leading-relaxed text-moss">
                <span className="font-medium text-forest">{stats.mapped}</span> of {stats.total} specimens have a mapped
                discovery. Add locations when you save a plant to build your map.
              </p>
              <div className="flex flex-wrap gap-2">
                <Link to="/map" className={buttonStyles({ variant: "secondary", size: "sm" })}>
                  <MapPin className="h-3.5 w-3.5" /> Discovery map
                </Link>
                <Link to="/identify" className={buttonStyles({ variant: "primary", size: "sm" })}>
                  <Plus className="h-3.5 w-3.5" /> Add specimen
                </Link>
              </div>
            </div>
          </>
        )}
      </div>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit specimen"
        description="Update the field note or favourite status. The photograph and identification stay unchanged."
        icon={<Pencil className="h-4 w-4" />}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
            <Button onClick={saveEdit}>Save changes</Button>
          </div>
        }
      >
        {editing && (
          <div className="space-y-5">
            <div className="flex gap-3 rounded-2xl border border-forest/10 bg-cream p-3">
              <img src={editing.image} alt="" className="h-16 w-16 rounded-xl object-cover" />
              <div className="min-w-0">
                <p className="truncate text-[16px] font-medium text-forest">{editing.commonName}</p>
                <p className="truncate font-display text-[12px] italic text-moss">{editing.scientificName}</p>
                <p className="mt-0.5 text-[10.5px] text-moss/70">Saved {formatDate(editing.identifiedAt)}</p>
              </div>
            </div>

            <div>
              <label htmlFor="edit-notes" className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-moss">
                Field note
              </label>
              <textarea
                id="edit-notes"
                value={editNotes}
                onChange={(event) => setEditNotes(event.target.value.slice(0, 500))}
                rows={4}
                placeholder="Where did it grow? What caught your eye?"
                className="field resize-none"
              />
              <p className="mt-1 text-right text-[10.5px] text-moss/60">{editNotes.length}/500</p>
            </div>

            <button
              type="button"
              onClick={() => setEditFavourite((value) => !value)}
              aria-pressed={editFavourite}
              className={cn(
                "flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition",
                editFavourite ? "border-clay/30 bg-clay/[0.06]" : "border-forest/[0.12] bg-paper hover:border-forest/25"
              )}
            >
              <span className="flex items-center gap-2.5">
                <Heart className={cn("h-4 w-4", editFavourite ? "fill-clay text-clay" : "text-moss")} />
                <span className="text-[13.5px] font-medium text-forest">Favourite specimen</span>
              </span>
              <span className={cn("flex h-5 w-9 items-center rounded-full p-0.5 transition", editFavourite ? "bg-clay/80" : "bg-forest/15")}>
                <span className={cn("h-4 w-4 rounded-full bg-white shadow-sm transition-transform", editFavourite && "translate-x-4")} />
              </span>
            </button>

            {editing.location && (
              <div className="flex items-start justify-between gap-3 rounded-2xl border border-forest/10 bg-paper px-4 py-3">
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-botanical" />
                  <div>
                    <p className="text-[12.5px] font-medium text-forest">{editing.location.label || "Mapped discovery"}</p>
                    <p className="text-[11px] text-moss">
                      {formatCoord(editing.location.lat, "lat")}, {formatCoord(editing.location.lng, "lng")}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    updateRecord(editing.id, { location: undefined });
                    setEditing({ ...editing, location: undefined });
                    addToast("Location removed from this specimen.", "info");
                  }}
                  className="shrink-0 text-[11px] font-medium text-clay hover:underline"
                >
                  Remove
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing?.commonName || "Specimen"}
        description={viewing ? viewing.scientificName : undefined}
        icon={<Leaf className="h-4 w-4" />}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setViewing(null)}>Close</Button>
            {viewing && (
              <Button
                onClick={() => {
                  openEdit(viewing);
                  setViewing(null);
                }}
              >
                <Pencil className="h-4 w-4" /> Edit record
              </Button>
            )}
          </div>
        }
      >
        {viewing && (
          <div className="space-y-4">
            <img src={viewing.image} alt={viewing.commonName} className="aspect-[4/3] w-full rounded-2xl object-cover" />
            <div className="flex flex-wrap gap-1.5">
              <Badge tone="outline">{viewing.family || "Unclassified"}</Badge>
              {viewing.confidence !== undefined && <Badge tone="sage">{Math.round(viewing.confidence * 100)}% confidence</Badge>}
              {viewing.demo && <Badge tone="gold">Sample record</Badge>}
            </div>
            {viewing.notes ? (
              <p className="text-[13px] leading-relaxed text-ink/85">{viewing.notes}</p>
            ) : (
              <p className="text-[13px] italic text-moss/60">No field note was added.</p>
            )}
            <div className="grid grid-cols-2 gap-3 text-[12px]">
              <div className="rounded-xl bg-cream p-3">
                <p className="text-[9.5px] uppercase tracking-[0.14em] text-moss">Saved</p>
                <p className="mt-1 text-forest">{formatDate(viewing.identifiedAt)}</p>
              </div>
              <div className="rounded-xl bg-cream p-3">
                <p className="text-[9.5px] uppercase tracking-[0.14em] text-moss">Location</p>
                <p className="mt-1 truncate text-forest">
                  {viewing.location ? viewing.location.label || `${formatCoord(viewing.location.lat, "lat")}, ${formatCoord(viewing.location.lng, "lng")}` : "Not recorded"}
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(removeTarget)}
        onClose={() => setRemoveTarget(null)}
        title="Remove this specimen?"
        description="It will be deleted from your herbarium. You can undo immediately afterwards."
        icon={<Trash2 className="h-4 w-4" />}
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setRemoveTarget(null)}>Keep it</Button>
            <Button
              variant="danger"
              onClick={() => {
                if (removeTarget) removeRecord(removeTarget.id);
                setRemoveTarget(null);
              }}
            >
              Remove specimen
            </Button>
          </div>
        }
      >
        {removeTarget && (
          <div className="flex items-center gap-3 rounded-2xl border border-forest/10 bg-cream p-3">
            <img src={removeTarget.image} alt="" className="h-14 w-14 rounded-xl object-cover" />
            <div className="min-w-0">
              <p className="truncate text-[15px] font-medium text-forest">{removeTarget.commonName}</p>
              <p className="truncate font-display text-[11.5px] italic text-moss">{removeTarget.scientificName}</p>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
