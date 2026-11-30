import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { cn } from "../lib/utils";

export function BotanicalDivider({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-3 text-forest/25", className)} aria-hidden="true">
      <span className="h-px flex-1 bg-current" />
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.2">
        <path d="M12 21V9" />
        <path d="M12 13c0-4 3-7 7-8-1 5-3.5 7.5-7 8Z" />
        <path d="M12 16c0-3-2.5-5.5-6-6.5.8 4 2.8 6 6 6.5Z" />
      </svg>
      <span className="h-px flex-1 bg-current" />
    </div>
  );
}

export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  action,
  align = "left",
  light = false,
  className,
}: {
  index?: string;
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  action?: { label: string; to: string };
  align?: "left" | "center";
  light?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between",
        align === "center" && "sm:flex-col sm:items-center sm:text-center",
        className
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {(index || eyebrow) && (
          <div
            className={cn(
              "mb-3 flex items-center gap-3 text-[10.5px] font-semibold uppercase tracking-[0.22em]",
              light ? "text-sage/80" : "text-botanical"
            )}
          >
            {index && <span className={cn("tabular-nums", light ? "text-cream/45" : "text-forest/35")}>{index}</span>}
            {index && <span className={cn("h-px w-8", light ? "bg-cream/25" : "bg-forest/20")} />}
            {eyebrow}
          </div>
        )}
        <h2
          className={cn(
            "text-balance text-[30px] leading-[1.08] sm:text-[38px] lg:text-[44px]",
            light ? "text-cream" : "text-forest"
          )}
        >
          {title}
        </h2>
        {description && (
          <p className={cn("mt-4 max-w-xl text-pretty text-[14.5px] leading-relaxed", light ? "text-cream/70" : "text-moss")}>
            {description}
          </p>
        )}
      </div>
      {action && (
        <Link
          to={action.to}
          className={cn(
            "group inline-flex shrink-0 items-center gap-2 text-[13px] font-medium",
            light ? "text-cream/80 hover:text-cream" : "text-botanical hover:text-forest"
          )}
        >
          {action.label}
          <span
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-full border transition group-hover:rotate-45",
              light ? "border-cream/25" : "border-forest/15"
            )}
          >
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </Link>
      )}
    </div>
  );
}
