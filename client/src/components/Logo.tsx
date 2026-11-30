import { Link } from "react-router-dom";
import { cn } from "../lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={cn("h-9 w-9", className)} aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" strokeWidth="1.4" opacity="0.35" />
      <path
        d="M24 38c0-9 4.5-15.5 13-19-1 10.5-5.6 16.4-13 19Z"
        fill="currentColor"
        opacity="0.92"
      />
      <path
        d="M24 38C18.5 33 14.4 27.4 13 19c8.6 3.1 12.1 9.4 11 19Z"
        fill="currentColor"
        opacity="0.55"
      />
      <path d="M24 38V23" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.8" />
      <path d="M11 11.5 37 37" stroke="currentColor" strokeWidth="1" opacity="0.25" strokeDasharray="1.5 4" />
      <circle cx="35.5" cy="13.5" r="2.4" fill="currentColor" opacity="0.8" />
    </svg>
  );
}

export function Logo({ compact = false, light = false }: { compact?: boolean; light?: boolean }) {
  return (
    <Link
      to="/"
      aria-label="FloraVision AI — home"
      className={cn(
        "group inline-flex items-center gap-2.5 transition-opacity hover:opacity-90",
        light ? "text-cream" : "text-forest"
      )}
    >
      <LogoMark className={cn("transition-transform duration-500 group-hover:rotate-[-6deg]", compact ? "h-8 w-8" : "h-9 w-9")} />
      <span className="flex items-baseline gap-1.5">
        <span className="display text-[21px] font-medium leading-none tracking-[-0.03em]">
          Flora<span className="italic">Vision</span>
        </span>
        <span
          className={cn(
            "rounded-full px-1.5 py-0.5 text-[8.5px] font-bold uppercase tracking-[0.14em]",
            light ? "bg-cream/15 text-cream" : "bg-sage text-botanical"
          )}
        >
          AI
        </span>
      </span>
    </Link>
  );
}
