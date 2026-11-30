import { cn, confidencePercent } from "../lib/utils";

export function ConfidenceRing({
  value,
  size = 92,
  label = "confidence",
  className,
}: {
  value: number;
  size?: number;
  label?: string;
  className?: string;
}) {
  const percent = confidencePercent(value);
  const radius = (size - 10) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;
  const tone = percent >= 75 ? "#2F704C" : percent >= 50 ? "#B99546" : "#A9553A";

  return (
    <div
      className={cn("relative inline-flex shrink-0 items-center justify-center", className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${percent}% ${label}`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="currentColor" strokeWidth="5" className="text-forest/10" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={tone}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1s cubic-bezier(.22,.61,.36,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="display text-[21px] font-medium leading-none tabular-nums text-forest">{percent}%</span>
        <span className="mt-1 text-[7.5px] font-semibold uppercase tracking-[0.14em] text-moss">{label}</span>
      </div>
    </div>
  );
}
