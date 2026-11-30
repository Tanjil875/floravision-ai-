import { Link } from "react-router-dom";
import { ArrowUpRight, Leaf } from "lucide-react";
import type { Species } from "../types";
import { cn } from "../lib/utils";
import { Badge } from "./Feedback";

export function PlantCard({
  species,
  className,
  badge,
  imageClass,
}: {
  species: Species;
  className?: string;
  badge?: string;
  imageClass?: string;
}) {
  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-[24px] border border-forest/10 bg-paper shadow-soft transition-all duration-500 ease-botanical hover:-translate-y-1 hover:border-forest/15 hover:shadow-lift",
        className
      )}
    >
      <Link
        to={`/plant/${species.slug}`}
        className="absolute inset-0 z-10 rounded-[24px] focus-visible:outline-offset-4"
        aria-label={`View ${species.commonName}, ${species.scientificName}`}
      />
      <div className={cn("relative aspect-[4/3] overflow-hidden bg-sage", imageClass)}>
        <img
          src={species.image}
          alt={`${species.commonName} (${species.scientificName})`}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-[900ms] ease-botanical group-hover:scale-[1.05]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest/30 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        {badge && (
          <div className="absolute left-3 top-3 z-20">
            <Badge tone="cream">{badge}</Badge>
          </div>
        )}
        <div className="absolute bottom-3 right-3 flex h-9 w-9 translate-y-1 items-center justify-center rounded-full bg-cream/95 text-forest opacity-0 shadow-soft transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight className="h-4 w-4" />
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="eyebrow text-[9px] tracking-[0.18em]">{species.family}</span>
          <span className="truncate text-[10.5px] text-moss">{species.type.split(" ").slice(0, 2).join(" ")}</span>
        </div>
        <h3 className="mt-2 text-[21px] leading-[1.1] sm:text-[22px]">{species.commonName}</h3>
        <p className="mt-1 font-display text-[13px] italic text-moss">{species.scientificName}</p>
        <div className="mt-auto flex items-center gap-1.5 pt-3 text-[11px] text-moss/80">
          <Leaf className="h-3 w-3 text-botanical/70" />
          <span className="truncate">{species.nativeRegion}</span>
        </div>
      </div>
    </article>
  );
}
