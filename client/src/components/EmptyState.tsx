import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { cn } from "../lib/utils";
import { buttonStyles } from "./Button";

export function EmptyState({
  icon,
  title,
  description,
  action,
  secondary,
  className,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: { label: string; to: string };
  secondary?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative flex flex-col items-center overflow-hidden rounded-3xl border border-dashed border-forest/20 bg-paper/60 px-6 py-14 text-center",
        className
      )}
    >
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-sage text-botanical">{icon}</div>
      <h3 className="text-[24px] leading-tight">{title}</h3>
      <p className="mt-2 max-w-sm text-[14px] leading-relaxed text-moss">{description}</p>
      {action && (
        <Link to={action.to} className={cn(buttonStyles({ variant: "primary", size: "md" }), "mt-6")}>
          {action.label}
        </Link>
      )}
      {secondary && <div className="mt-4">{secondary}</div>}
    </div>
  );
}
