import type { ReactNode } from "react";
import { cn } from "../lib/utils";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  children,
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("relative overflow-hidden border-b border-forest/10 bg-sage/25", className)}>
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 82% 18%, rgba(47,112,76,.18), transparent 38%), radial-gradient(circle at 8% 90%, rgba(47,112,76,.12), transparent 34%)",
        }}
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 240 240"
        className="pointer-events-none absolute -right-10 -top-12 h-[300px] w-[300px] text-botanical/[0.13] sm:h-[380px] sm:w-[380px]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      >
        <path d="M120 230V60" />
        <path d="M120 120c0-38 26-66 68-76-8 44-34 68-68 76Z" />
        <path d="M120 160c0-30-22-54-58-64 7 36 26 56 58 64Z" />
        <path d="M120 90c0-22 14-38 38-44-5 25-19 39-38 44Z" />
        <path d="M120 185c0-20-15-36-40-43 5 24 18 37 40 43Z" />
      </svg>
      <div className="container-page relative py-10 sm:py-14 lg:py-16">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
            <h1 className="text-balance text-[34px] leading-[1.05] sm:text-[44px] lg:text-[52px]">{title}</h1>
            {description && (
              <p className="mt-4 max-w-xl text-pretty text-[14.5px] leading-relaxed text-moss">{description}</p>
            )}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
        </div>
        {children}
      </div>
    </header>
  );
}
