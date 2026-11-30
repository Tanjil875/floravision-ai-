import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Award,
  BookMarked,
  CalendarDays,
  Check,
  Database,
  Download,
  Globe2,
  Heart,
  Leaf,
  Lock,
  MapPin,
  Pencil,
  RefreshCw,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Sprout,
  Trash2,
  Wifi,
  WifiOff,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { PageHeader } from "../components/PageHeader";
import { Button, buttonStyles } from "../components/Button";
import { Modal } from "../components/Modal";
import { Badge } from "../components/Feedback";
import { cn, downloadJson, formatMonthYear, initials } from "../lib/utils";

const levels = [
  { min: 0, label: "Seedling", next: 3 },
  { min: 3, label: "Field Explorer", next: 8 },
  { min: 8, label: "Field Botanist", next: 15 },
  { min: 15, label: "Keeper of the Grove", next: null },
];

export default function ProfilePage() {
  const { profile, library, updateProfile, resetDemo, config, configError, addToast } = useApp();
  const [editOpen, setEditOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [name, setName] = useState(profile.name);
  const [bio, setBio] = useState(profile.bio);
  const [nameError, setNameError] = useState<string | null>(null);

  const stats = useMemo(() => {
    const species = new Set(library.map((record) => record.scientificName.toLowerCase())).size;
    const families = new Set(library.map((record) => record.family).filter(Boolean)).size;
    const favourites = library.filter((record) => record.favourite).length;
    const mapped = library.filter((record) => record.location).length;
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);
    const thisMonth = library.filter((record) => new Date(record.identifiedAt) >= monthStart).length;
    return { species, families, favourites, mapped, thisMonth };
  }, [library]);

  const level = useMemo(() => {
    const found = [...levels].reverse().find((item) => library.length >= item.min) || levels[0];
    const progress = found.next
      ? Math.min(100, Math.round(((library.length - found.min) / (found.next - found.min)) * 100))
      : 100;
    return { ...found, progress };
  }, [library.length]);

  const badges = useMemo(
    () => [
      { id: "first", label: "First specimen", description: "Save your first plant", earned: library.length >= 1, icon: Sprout },
      { id: "five", label: "Five records", description: "Build a small collection", earned: library.length >= 5, icon: BookMarked },
      { id: "species", label: "Five species", description: "Identify five distinct species", earned: stats.species >= 5, icon: Leaf },
      { id: "mapped", label: "Cartographer", description: "Map a discovery", earned: stats.mapped >= 1, icon: MapPin },
      { id: "curator", label: "Curator", description: "Mark three favourites", earned: stats.favourites >= 3, icon: Heart },
      { id: "families", label: "Family tree", description: "Collect four plant families", earned: stats.families >= 4, icon: Globe2 },
    ],
    [library.length, stats.families, stats.favourites, stats.mapped, stats.species]
  );

  const earned = badges.filter((badge) => badge.earned).length;

  const storageSize = useMemo(() => {
    try {
      const raw = localStorage.getItem("floravision.library.v1") || "";
      const kb = new Blob([raw]).size / 1024;
      return kb < 1024 ? `${Math.max(1, Math.round(kb))} KB` : `${(kb / 1024).toFixed(1)} MB`;
    } catch {
      return "Unknown";
    }
  }, [library]);

  function openEdit() {
    setName(profile.name);
    setBio(profile.bio);
    setNameError(null);
    setEditOpen(true);
  }

  function saveProfile() {
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setNameError("Please enter at least two characters.");
      return;
    }
    updateProfile({ name: trimmed.slice(0, 60), bio: bio.trim().slice(0, 240) });
    setEditOpen(false);
  }

  function exportAll() {
    downloadJson(`floravision-profile-${new Date().toISOString().slice(0, 10)}.json`, {
      exportedAt: new Date().toISOString(),
      app: "FloraVision AI",
      profile,
      records: library,
    });
    addToast("Profile and herbarium exported.", "success");
  }

  return (
    <>
      <PageHeader
        eyebrow="Profile & statistics"
        title={
          <>
            The collector behind <span className="italic">the collection.</span>
          </>
        }
        description="Your name, your field notes and the small milestones of a personal botanical practice. Everything stays in this browser."
        actions={
          <Button variant="secondary" size="md" onClick={openEdit}>
            <Pencil className="h-4 w-4" /> Edit profile
          </Button>
        }
      />

      <div className="container-page py-8 sm:py-10">
        <div className="grid gap-5 lg:grid-cols-[1fr_1.35fr] lg:gap-6">
          <section className="relative overflow-hidden rounded-[26px] border border-forest/10 bg-forest p-6 text-cream shadow-lift sm:p-8">
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.16]"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 85% 8%, #DCE9D8, transparent 42%), radial-gradient(circle at 5% 95%, #2F704C, transparent 46%)",
              }}
            />
            <svg viewBox="0 0 220 220" className="pointer-events-none absolute -bottom-8 -right-8 h-52 w-52 text-sage/20" fill="none" stroke="currentColor" strokeWidth="1.1" aria-hidden>
              <path d="M110 210V40" />
              <path d="M110 100c0-32 22-57 60-65-7 37-31 57-60 65Z" />
              <path d="M110 150c0-27-19-49-50-57 6 33 23 50 50 57Z" />
            </svg>
            <div className="relative">
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-20 w-20 items-center justify-center rounded-full border border-cream/25 bg-cream/10 text-[26px] font-medium tracking-wide text-cream backdrop-blur">
                  {initials(profile.name)}
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-cream/20 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-cream/70">
                  <Sparkles className="h-3 w-3 text-sage" /> {level.label}
                </span>
              </div>
              <h2 className="mt-4 text-[30px] leading-tight text-cream sm:text-[34px]">{profile.name}</h2>
              <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-cream/65">
                {profile.bio || "No bio yet — tell visitors what you like to notice outdoors."}
              </p>

              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[10.5px] text-cream/50">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-3 w-3" /> Joined {formatMonthYear(profile.joinedAt)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3 w-3" /> Northeast India
                </span>
              </div>

              <div className="mt-6 border-t border-cream/10 pt-5">
                <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.14em] text-cream/50">
                  <span>{level.label}</span>
                  <span>{level.next ? `${library.length} / ${level.next} to next level` : "Highest level reached"}</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-cream/15">
                  <div className="h-full rounded-full bg-sage transition-all duration-1000" style={{ width: `${level.progress}%` }} />
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <Link to="/identify" className={buttonStyles({ variant: "cream", size: "sm" })}>
                  <ScanLine className="h-3.5 w-3.5" /> New discovery
                </Link>
                <Link
                  to="/library"
                  className={buttonStyles({ variant: "secondary", size: "sm", className: "border-cream/25 text-cream hover:bg-cream/10" })}
                >
                  <BookMarked className="h-3.5 w-3.5" /> My herbarium
                </Link>
              </div>
            </div>
          </section>

          <section className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[
              { label: "Specimens", value: library.length, icon: BookMarked },
              { label: "Species", value: stats.species, icon: Leaf },
              { label: "Families", value: stats.families, icon: Globe2 },
              { label: "Favourites", value: stats.favourites, icon: Heart },
              { label: "Mapped", value: stats.mapped, icon: MapPin },
              { label: "This month", value: stats.thisMonth, icon: CalendarDays },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-forest/10 bg-paper p-4 shadow-soft">
                <div className="flex items-center gap-1.5 text-botanical/70">
                  <stat.icon className="h-3.5 w-3.5" />
                  <span className="text-[9px] font-semibold uppercase tracking-[0.14em]">{stat.label}</span>
                </div>
                <p className="mt-2 display text-[32px] leading-none tabular-nums text-forest">
                  {String(stat.value).padStart(2, "0")}
                </p>
              </div>
            ))}
          </section>
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-[1.35fr_1fr] lg:gap-6">
          <section className="rounded-[26px] border border-forest/10 bg-paper p-5 shadow-soft sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="eyebrow">Milestones</p>
                <h2 className="mt-1 text-[26px] leading-tight sm:text-[30px]">A record of noticing.</h2>
              </div>
              <Badge tone="sage">{earned} / {badges.length}</Badge>
            </div>
            <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
              {badges.map((badge) => (
                <div
                  key={badge.id}
                  className={cn(
                    "flex items-start gap-3 rounded-2xl border p-3.5 transition",
                    badge.earned ? "border-botanical/20 bg-sage/30" : "border-forest/10 bg-cream/40 opacity-70"
                  )}
                >
                  <div
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
                      badge.earned ? "bg-forest text-sage" : "bg-forest/[0.06] text-moss/50"
                    )}
                  >
                    <badge.icon className="h-4.5 w-4.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-[13px] font-medium text-forest">
                      {badge.label}
                      {badge.earned && <Check className="h-3.5 w-3.5 text-botanical" />}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-moss">{badge.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <div className="space-y-5">
            <section className="rounded-[26px] border border-forest/10 bg-paper p-5 shadow-soft sm:p-6">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-botanical" />
                <h2 className="text-[22px] leading-tight">Data & privacy</h2>
              </div>
              <p className="mt-2 text-[12px] leading-relaxed text-moss">
                Your herbarium and profile are stored only in this browser's local storage. There is no account and no
                server-side copy.
              </p>
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between rounded-xl bg-cream px-3 py-2.5 text-[12px]">
                  <span className="inline-flex items-center gap-2 text-moss"><Database className="h-3.5 w-3.5" /> Local data</span>
                  <span className="font-medium text-forest">{storageSize}</span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-cream px-3 py-2.5 text-[12px]">
                  <span className="inline-flex items-center gap-2 text-moss"><Lock className="h-3.5 w-3.5" /> Account</span>
                  <span className="font-medium text-forest">None required</span>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Button variant="secondary" size="sm" onClick={exportAll}>
                  <Download className="h-3.5 w-3.5" /> Export all
                </Button>
                <Button variant="secondary" size="sm" onClick={() => setResetOpen(true)}>
                  <RefreshCw className="h-3.5 w-3.5" /> Reset demo
                </Button>
              </div>
            </section>

            <section className="rounded-[26px] border border-forest/10 bg-paper p-5 shadow-soft sm:p-6">
              <div className="flex items-center gap-2">
                <Wifi className="h-4 w-4 text-botanical" />
                <h2 className="text-[22px] leading-tight">Services</h2>
              </div>
              <div className="mt-4 space-y-2.5">
                <div className="flex items-start justify-between gap-3 rounded-xl border border-forest/10 px-3 py-2.5">
                  <div>
                    <p className="text-[12.5px] font-medium text-forest">PlantNet identification</p>
                    <p className="text-[10.5px] text-moss">
                      {config?.plantNet ? "Live API key configured" : "Demo mode — sample specimens only"}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
                      config?.plantNet ? "bg-sage text-botanical" : "bg-gold/15 text-[#8a6a1e]"
                    )}
                  >
                    {config?.plantNet ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-3 rounded-xl border border-forest/10 px-3 py-2.5">
                  <div>
                    <p className="text-[12.5px] font-medium text-forest">Maps</p>
                    <p className="text-[10.5px] text-moss">
                      {config?.googleMaps ? "Google Maps JavaScript API" : "OpenStreetMap preview"}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
                      config?.googleMaps ? "bg-sage text-botanical" : "bg-gold/15 text-[#8a6a1e]"
                    )}
                  >
                    <Globe2 className="h-3 w-3" />
                  </span>
                </div>
                {configError && (
                  <p className="rounded-xl border border-clay/20 bg-clay/[0.05] px-3 py-2 text-[11px] leading-snug text-clay">
                    API offline. Start the server with <code className="font-mono">npm run dev</code>.
                  </p>
                )}
              </div>
              <Link to="/map" className="mt-4 inline-flex items-center gap-1.5 text-[11.5px] font-medium text-botanical hover:text-forest">
                Open the discovery map
              </Link>
            </section>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-forest/10 bg-sage/25 px-4 py-4 text-[11.5px] leading-relaxed text-moss sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-2">
            <Award className="mt-0.5 h-3.5 w-3.5 shrink-0 text-botanical" />
            FloraVision AI is an educational exhibition prototype. Identifications are suggestions, not certified
            determinations, and traditional uses are labelled as unproven.
          </p>
          <Link to="/identify" className="inline-flex shrink-0 items-center gap-1 font-medium text-botanical hover:text-forest">
            Identify a plant <ScanLine className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit your profile"
        description="This is shown on your profile page and in the header avatar. It is never uploaded."
        icon={<Pencil className="h-4 w-4" />}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button onClick={saveProfile}>Save profile</Button>
          </div>
        }
      >
        <div className="space-y-5">
          <div>
            <label htmlFor="profile-name" className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-moss">
              Display name
            </label>
            <input
              id="profile-name"
              value={name}
              onChange={(event) => {
                setName(event.target.value.slice(0, 60));
                setNameError(null);
              }}
              placeholder="Your name"
              className="field"
              aria-invalid={Boolean(nameError)}
            />
            {nameError && <p className="mt-1 text-[11px] text-clay">{nameError}</p>}
          </div>
          <div>
            <label htmlFor="profile-bio" className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-moss">
              Short bio
            </label>
            <textarea
              id="profile-bio"
              value={bio}
              onChange={(event) => setBio(event.target.value.slice(0, 240))}
              rows={3}
              placeholder="What do you like to notice outdoors?"
              className="field resize-none"
            />
            <p className="mt-1 text-right text-[10.5px] text-moss/60">{bio.length}/240</p>
          </div>
          <div className="flex gap-3 rounded-2xl border border-forest/10 bg-cream p-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sage text-[15px] font-semibold text-forest">
              {initials(name || profile.name)}
            </div>
            <p className="text-[11.5px] leading-relaxed text-moss">
              The avatar uses your initials, so there is no photo to upload and nothing to moderate.
            </p>
          </div>
        </div>
      </Modal>

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset to the demo collection?"
        description="This replaces your current herbarium and profile with the original sample data. Export first if you want to keep a copy."
        icon={<Trash2 className="h-4 w-4" />}
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setResetOpen(false)}>Cancel</Button>
            <Button
              variant="danger"
              onClick={() => {
                resetDemo();
                setResetOpen(false);
              }}
            >
              Reset everything
            </Button>
          </div>
        }
      >
        <div className="rounded-2xl border border-clay/20 bg-clay/[0.05] p-3.5 text-[12px] leading-relaxed text-clay">
          <p className="font-medium">This cannot be undone in the app.</p>
          <p className="mt-1 text-clay/80">
            You currently have {library.length} saved {library.length === 1 ? "specimen" : "specimens"}. Resetting
            restores the four labelled sample records and the demo profile.
          </p>
        </div>
        <Button variant="secondary" size="sm" full className="mt-3" onClick={exportAll}>
          <Download className="h-3.5 w-3.5" /> Export a copy first
        </Button>
      </Modal>
    </>
  );
}
