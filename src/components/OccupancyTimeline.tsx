import { ArrowRight, Car, CircleCheck, CircleHelp } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDuration, type TimelineEvent, type SpaceState } from "@/lib/analytics";

const STATE_META: Record<SpaceState, { Icon: typeof Car; cls: string; label: string }> = {
  available: { Icon: CircleCheck, cls: "text-available", label: "Disponible" },
  occupied: { Icon: Car, cls: "text-occupied", label: "Ocupado" },
  unknown: { Icon: CircleHelp, cls: "text-unknown-foreground", label: "Desconocido" },
};

function timeAgo(at: number) {
  const s = Math.max(0, Math.round((Date.now() - at) / 1000));
  if (s < 60) return `${s}s ago`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  return `${d}d ago`;
}

export function OccupancyTimeline({ events }: { events: TimelineEvent[] }) {
  return (
    <div className="rounded-2xl border bg-card p-4 shadow-[var(--shadow-card)]">
      <div className="mb-3 flex items-baseline justify-between">
        <h3 className="text-sm font-semibold">Línea de tiempo de actividad</h3>
        <span className="text-xs text-muted-foreground">Cambios de estado recientes</span>
      </div>

      {events.length === 0 ? (
        <p className="py-8 text-center text-xs text-muted-foreground">
          No se han detectado cambios de estado aún.
        </p>
      ) : (
        <ol className="relative space-y-3 pl-6">
          <span className="absolute left-2 top-1 bottom-1 w-px bg-border" />
          {events.map((e) => {
            const From = STATE_META[e.from];
            const To = STATE_META[e.to];
            const ToIcon = To.Icon;
            return (
              <li
                key={e.id}
                className="relative rounded-xl border bg-background/50 p-3 transition hover:bg-accent/30 animate-fade-up"
              >
                <span
                  className={cn(
                    "absolute -left-[18px] top-4 grid h-4 w-4 place-items-center rounded-full ring-4 ring-card bg-current",
                    To.cls,
                  )}
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="rounded-md bg-muted px-1.5 py-0.5 text-xs font-semibold">
                      P{String(e.spaceId).padStart(2, "0")}
                    </span>
                    <span className={cn("font-medium", STATE_META[e.from].cls)}>{From.label}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className={cn("flex items-center gap-1 font-medium", To.cls)}>
                      <ToIcon className="h-3.5 w-3.5" />
                      {To.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-muted-foreground tabular-nums">
                    <span>despues de {formatDuration(e.durationMs)}</span>
                    <span>·</span>
                    <span>{timeAgo(e.at)}</span>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
