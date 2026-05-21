import {
  OCCUPIED_THRESHOLD_CM,
  SPACE_COUNT,
  type ThingSpeakResponse,
} from "./thingspeak";

export type SpaceState = "available" | "occupied" | "unknown";

export interface SpaceTimeStats {
  id: number;
  occupiedMs: number;
  availableMs: number;
  totalMs: number;
  occupancyPct: number;
}

export interface TimelineEvent {
  id: string;
  spaceId: number;
  from: SpaceState;
  to: SpaceState;
  at: number; // ms
  durationMs: number; // duration the previous state lasted
}

export interface DailyBucket {
  date: string; // YYYY-MM-DD
  occupiedMs: number;
  availableMs: number;
  occupancyPct: number;
}

function stateFromValue(v: string | null | undefined): SpaceState {
  if (v === null || v === undefined || v === "") return "unknown";
  const n = Number(v);
  if (Number.isNaN(n)) return "unknown";
  return n < OCCUPIED_THRESHOLD_CM ? "occupied" : "available";
}

interface PerSpaceSeries {
  times: number[];
  states: SpaceState[];
}

function buildSeries(data: ThingSpeakResponse): PerSpaceSeries[] {
  const feeds = data.feeds ?? [];
  return Array.from({ length: SPACE_COUNT }, (_, i) => {
    const field = `field${i + 1}`;
    const times: number[] = [];
    const states: SpaceState[] = [];
    for (const f of feeds) {
      const ts = f.created_at ? new Date(f.created_at).getTime() : NaN;
      if (Number.isNaN(ts)) continue;
      times.push(ts);
      states.push(stateFromValue(f[field] ?? null));
    }
    return { times, states };
  });
}

export function timeStats(data: ThingSpeakResponse): SpaceTimeStats[] {
  const series = buildSeries(data);
  return series.map(({ times, states }, idx) => {
    let occupiedMs = 0;
    let availableMs = 0;
    for (let i = 0; i < times.length - 1; i++) {
      const dt = times[i + 1] - times[i];
      if (dt <= 0) continue;
      if (states[i] === "occupied") occupiedMs += dt;
      else if (states[i] === "available") availableMs += dt;
    }
    const totalMs = occupiedMs + availableMs;
    return {
      id: idx + 1,
      occupiedMs,
      availableMs,
      totalMs,
      occupancyPct: totalMs === 0 ? 0 : Math.round((occupiedMs / totalMs) * 100),
    };
  });
}

export function timeline(data: ThingSpeakResponse, limit = 30): TimelineEvent[] {
  const series = buildSeries(data);
  const events: TimelineEvent[] = [];
  series.forEach(({ times, states }, idx) => {
    const spaceId = idx + 1;
    let lastChangeAt = times[0];
    for (let i = 1; i < states.length; i++) {
      if (states[i] !== states[i - 1]) {
        events.push({
          id: `${spaceId}-${times[i]}`,
          spaceId,
          from: states[i - 1],
          to: states[i],
          at: times[i],
          durationMs: times[i] - lastChangeAt,
        });
        lastChangeAt = times[i];
      }
    }
  });
  events.sort((a, b) => b.at - a.at);
  return events.slice(0, limit);
}

export function dailyOccupancy(data: ThingSpeakResponse): DailyBucket[] {
  const series = buildSeries(data);
  const buckets = new Map<string, { occ: number; avail: number }>();
  for (const { times, states } of series) {
    for (let i = 0; i < times.length - 1; i++) {
      const dt = times[i + 1] - times[i];
      if (dt <= 0) continue;
      const date = new Date(times[i]).toISOString().slice(0, 10);
      const b = buckets.get(date) ?? { occ: 0, avail: 0 };
      if (states[i] === "occupied") b.occ += dt;
      else if (states[i] === "available") b.avail += dt;
      buckets.set(date, b);
    }
  }
  return Array.from(buckets.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, { occ, avail }]) => ({
      date,
      occupiedMs: occ,
      availableMs: avail,
      occupancyPct: occ + avail === 0 ? 0 : Math.round((occ / (occ + avail)) * 100),
    }));
}

export function formatDuration(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return "0m";
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m`;
  return `${s}s`;
}
