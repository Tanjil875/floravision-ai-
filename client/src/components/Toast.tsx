import { CheckCircle2, Info, TriangleAlert, X } from "lucide-react";
import { useApp } from "../context/AppContext";
import { cn } from "../lib/utils";

const icons = {
  success: CheckCircle2,
  error: TriangleAlert,
  info: Info,
};

export function ToastViewport() {
  const { toasts, dismissToast } = useApp();

  if (!toasts.length) return null;

  return (
    <div
      className="pointer-events-none fixed inset-x-4 bottom-[86px] z-[120] flex flex-col gap-2 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[380px]"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((toast) => {
        const Icon = icons[toast.kind];
        return (
          <div
            key={toast.id}
            className={cn(
              "pointer-events-auto flex animate-slide-up items-start gap-3 rounded-2xl border p-3.5 shadow-lift backdrop-blur",
              toast.kind === "success" && "border-botanical/20 bg-forest text-cream",
              toast.kind === "error" && "border-clay/25 bg-paper text-clay",
              toast.kind === "info" && "border-forest/15 bg-paper text-forest"
            )}
          >
            <Icon className={cn("mt-0.5 h-4.5 w-4.5 shrink-0", toast.kind === "success" ? "text-sage" : "")} />
            <p className="flex-1 text-[13px] leading-snug">{toast.message}</p>
            {toast.action && (
              <button
                type="button"
                onClick={() => {
                  toast.action?.onClick();
                  dismissToast(toast.id);
                }}
                className="shrink-0 text-[12px] font-semibold underline underline-offset-2 opacity-90 hover:opacity-100"
              >
                {toast.action.label}
              </button>
            )}
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="shrink-0 opacity-60 transition hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
