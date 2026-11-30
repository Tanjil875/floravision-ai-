import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Camera, Upload, Sparkles } from "lucide-react";
import { buttonStyles } from "../components/Button";
import { cn } from "../lib/utils";

const heroPlants = [
  {
    src: "/images/hero-sunflower.jpg",
    label: "Sunflower",
    alt: "Sunflower — bright yellow summer flower",
  },
  {
    src: "/images/hero-fern.jpg",
    label: "Fern",
    alt: "Bird's nest fern — Asplenium nidus",
  },
  {
    src: "/images/hero-banana.jpg",
    label: "Banana",
    alt: "Musa paradisiaca — banana plant inflorescence",
  },
  {
    src: "/images/plants/hibiscus-rosa-sinensis.jpg",
    label: "Hibiscus",
    alt: "Hibiscus rosa-sinensis — tropical hibiscus flower",
  },
];

export default function HomePage() {
  const [activePlant, setActivePlant] = useState(0);

  // Auto-rotate hero plants every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setActivePlant((prev) => (prev + 1) % heroPlants.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section
      className="relative min-h-[90svh] flex flex-col items-center justify-center overflow-hidden bg-cream"
    >
      {/* Hero plant background images — rotating slideshow */}
      <div className="absolute inset-0 z-0">
        {heroPlants.map((plant, i) => (
          <div
            key={plant.src}
            className={cn(
              "absolute inset-0 transition-opacity duration-1200 ease-in-out",
              i === activePlant ? "opacity-100 scale-100" : "opacity-0 scale-95"
            )}
          >
            <img
              src={plant.src}
              alt={plant.alt}
              className="h-full w-full object-cover object-center"
              loading="lazy"
              decoding="async"
            />
            {/* Image overlay for readability */}
            <div
              className="absolute inset-0"
              style={{
                background: "linear-gradient(135deg, rgba(255,250,240,0.30) 0%, rgba(255,250,240,0.15) 50%, rgba(255,250,240,0.08) 100%)",
              }}
            />
          </div>
        ))}
      </div>

      {/* Bottom gradient fade for text separation */}
      <div className="absolute inset-x-0 bottom-0 z-10 h-32 bg-gradient-to-t from-cream via-transparent to-transparent" />

      {/* Content with strong backdrop for text readability */}
      <div className="relative z-20 flex flex-col items-center justify-center px-6 text-center pt-20 pb-32">
        <div className="inline-flex items-center gap-2 rounded-full border border-forest/20 bg-forest px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-cream mb-8 backdrop-blur-md shadow-sm">
          <Sparkles className="h-3 w-3 text-cream" />
          FloraVision AI
        </div>

        <div
          className="max-w-xl text-center rounded-3xl px-8 py-10 backdrop-blur-xl border border-forest/10 shadow-xl bg-white/90"
          style={{ backgroundColor: "rgba(255, 255, 255, 0.90)" }}
        >
          <h1 className="text-[56px] leading-[0.95] text-forest font-display mb-6 tracking-tight sm:text-[80px]">
            Discover Plants.<br />
            <span className="italic text-botanical">Identify • Save • Explore • Map</span>
          </h1>

          <p className="text-[16px] leading-relaxed text-forest/90 max-w-xl mb-10 sm:text-[18px]">
            AI-powered plant identification. Scan or upload a photo to identify any plant
            and save it to your digital herbarium.
          </p>

          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <Link
              to="/identify?mode=camera"
              className={buttonStyles({ variant: "primary", size: "lg", className: "w-full sm:w-auto" })}
            >
              <Camera className="h-4 w-4" /> Scan a Plant
            </Link>
            <Link
              to="/identify?mode=upload"
              className={buttonStyles({ variant: "secondary", size: "lg", className: "w-full sm:w-auto" })}
            >
              <Upload className="h-4 w-4" /> Upload a Plant Photo
            </Link>
          </div>

          {/* Secondary action section - alternative ways to identify */}
          <div className="mt-6 text-center">
            <p className="text-[13px] text-forest/80 mb-4">
              <strong>Two ways to identify plants:</strong>
            </p>
            <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
              <div className="bg-white/90 rounded-xl p-3 backdrop-blur-xl border border-forest/10 text-center">
                <Camera className="h-6 w-6 mx-auto mb-2 text-forest" />
                <p className="text-[11px] font-medium text-forest">Scan live</p>
              </div>
              <div className="bg-white/90 rounded-xl p-3 backdrop-blur-xl border border-forest/10 text-center">
                <Upload className="h-6 w-6 mx-auto mb-2 text-forest" />
                <p className="text-[11px] font-medium text-forest">Upload photo</p>
              </div>
              <div className="bg-white/90 rounded-xl p-3 backdrop-blur-xl border border-forest/10 text-center">
                <span className="h-6 w-6 mx-auto mb-2 text-forest flex items-center justify-center">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15 8 12 11 9 8 6 11 3 8"></polygon></svg>
                </span>
                <p className="text-[11px] font-medium text-forest">Browse samples</p>
              </div>
              <div className="bg-white/90 rounded-xl p-3 backdrop-blur-xl border border-forest/10 text-center">
                <span className="h-6 w-6 mx-auto mb-2 text-forest flex items-center justify-center">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="15 3 12 8 9 8"/><polyline points="9 15 12 18 15 15"/></svg>
                </span>
                <p className="text-[11px] font-medium text-forest">View map</p>
              </div>
            </div>
          </div>

          {/* Slide indicator dots */}
          <div className="mt-10 flex gap-2">
            {heroPlants.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setActivePlant(i)}
                className={cn(
                  "h-2 w-2 rounded-full transition-all duration-300",
                  i === activePlant ? "bg-forest w-8" : "bg-forest/30 hover:bg-forest/60"
                )}
                aria-label={`Show slide ${i + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}