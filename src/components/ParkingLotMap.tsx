import { Car, CircleHelp, CircleCheck, LogIn, LogOut, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SpaceReading } from "@/lib/thingspeak";
import { ParkingLegend } from "./ParkingLegend";

const STATE = {
  available: {
    bg: "bg-gradient-to-br from-available/20 to-available/5 border-available/50",
    text: "text-available",
    badge: "bg-available text-primary-foreground",
    label: "Disponible",
    Icon: CircleCheck,
  },
  occupied: {
    bg: "bg-gradient-to-br from-occupied/25 to-occupied/5 border-occupied/50",
    text: "text-occupied",
    badge: "bg-occupied text-occupied-foreground",
    label: "Ocupado",
    Icon: Car,
  },
  unknown: {
    bg: "bg-gradient-to-br from-unknown/20 to-unknown/5 border-unknown/40",
    text: "text-unknown-foreground",
    badge: "bg-unknown text-unknown-foreground",
    label: "Desconocido",
    Icon: CircleHelp,
  },
} as const;

export function ParkingLotMap({ readings }: { readings: SpaceReading[] }) {
  return (
    <div className="relative overflow-hidden rounded-3xl border bg-gradient-to-br from-card to-card/60 p-5 shadow-[var(--shadow-card)] sm:p-7">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Espacio</h2>
          <p className="text-xs text-muted-foreground">Mapa de sensores ultrasonidos en vivo
          </p>
        </div>
        <ParkingLegend />
      </div>

      <div className="flex items-stretch gap-3">
        <SideMarker icon={LogIn} label="ENTRADA" tone="entrance" />

        <div className="relative flex-1 rounded-2xl border border-dashed border-border/70 bg-[repeating-linear-gradient(90deg,transparent_0_28px,oklch(0.85_0.01_255/0.25)_28px_30px)] p-3 sm:p-4">
          {/* Parking spaces row (above the lane) */}
          <div className="grid grid-cols-5 gap-2 sm:gap-3">
            {readings.map((r, i) => {
              const s = STATE[r.status];
              const Icon = s.Icon;
              return (
                <div
                  key={r.id}
                  style={{ animationDelay: `${i * 60}ms` }}
                  className={cn(
                    "group relative flex aspect-[3/4] flex-col items-center justify-between rounded-xl border p-2 transition-all duration-500 animate-fade-up sm:p-3",
                    "hover:-translate-y-1 hover:shadow-lg",
                    s.bg,
                  )}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="text-[9px] font-semibold uppercase tracking-widest text-muted-foreground sm:text-[10px]">
                      P{String(r.id).padStart(2, "0")}
                    </span>
                    <span className={cn("h-2 w-2 rounded-full status-dot bg-current", s.text)} />
                  </div>

                  <Icon
                    className={cn(
                      "h-7 w-7 transition-transform duration-500 group-hover:scale-110 sm:h-10 sm:w-10",
                      s.text,
                    )}
                  />

                  <div className="flex w-full flex-col items-center gap-1">
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[9px] font-medium sm:text-[10px]",
                        s.badge,
                      )}
                    >
                      {s.label}
                    </span>
                    <span className="text-[9px] text-muted-foreground tabular-nums sm:text-[10px]">
                      {r.distance === null ? "— cm" : `${r.distance.toFixed(0)} cm`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Driving lane below the spaces */}
          <DrivingLane />
        </div>

        <SideMarker icon={LogOut} label="SALIDA" tone="exit" />
      </div>
    </div>
  );
}

function DrivingLane() {
  return (
    <div className="relative mt-4 h-14 overflow-hidden rounded-xl border border-border/60 bg-[linear-gradient(180deg,oklch(0.3_0.01_260/0.08),oklch(0.3_0.01_260/0.15))] sm:h-16">
      {/* Animated dashed center line */}
      <div
        className="lane-dashes absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, oklch(0.9 0.01 255) 0 18px, transparent 18px 34px)",
        }}
      />
      {/* Flow arrows */}
      <div className="absolute inset-0 flex items-center justify-between px-3 text-primary/70">
        {Array.from({ length: 6 }).map((_, i) => (
          <ChevronRight
            key={i}
            className="h-5 w-5 lane-arrow"
            style={{ animationDelay: `${i * 0.25}s` }}
          />
        ))}
      </div>
      {/* Label */}
      <span className="absolute left-1/2 top-1 -translate-x-1/2 rounded-full bg-card/70 px-2 py-0.5 text-[9px] uppercase tracking-widest text-muted-foreground backdrop-blur">
        Vía de circulación →
      </span>
    </div>
  );
}

function SideMarker({
  icon: Icon,
  label,
  tone,
}: {
  icon: typeof LogIn;
  label: string;
  tone: "entrance" | "exit";
}) {
  return (
    <div
      className={cn(
        "flex w-10 flex-col items-center justify-center gap-2 rounded-2xl border px-1 py-3 text-[10px] font-bold uppercase tracking-widest sm:w-14",
        tone === "entrance"
          ? "border-available/40 bg-available/10 text-available"
          : "border-primary/40 bg-primary/10 text-primary",
      )}
    >
      <Icon className="h-4 w-4" />
      <span className="[writing-mode:vertical-rl] rotate-180">{label}</span>
    </div>
  );
}
