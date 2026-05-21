import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatDuration, type DailyBucket, type SpaceTimeStats } from "@/lib/analytics";

interface Props {
  stats: SpaceTimeStats[];
  daily: DailyBucket[];
}

export function AnalyticsPanel({ stats, daily }: Props) {
  const barData = stats.map((s) => ({
    name: `P${String(s.id).padStart(2, "0")}`,
    Occupied: +(s.occupiedMs / 3_600_000).toFixed(2),
    Free: +(s.availableMs / 3_600_000).toFixed(2),
    pct: s.occupancyPct,
  }));

  const totals = stats.reduce(
    (acc, s) => {
      acc.occ += s.occupiedMs;
      acc.avail += s.availableMs;
      return acc;
    },
    { occ: 0, avail: 0 },
  );
  const pieData = [
    { name: "Ocupado", value: totals.occ, color: "var(--occupied)" },
    { name: "Libre", value: totals.avail, color: "var(--available)" },
  ];

  const dailyData = daily.map((d) => ({
    date: d.date.slice(5),
    Occupancy: d.occupancyPct,
  }));

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {/* Per-space stat cards */}
      <div className="lg:col-span-3">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {stats.map((s) => (
            <div
              key={s.id}
              className="rounded-2xl border bg-gradient-to-br from-card to-card/70 p-4 shadow-[var(--shadow-card)] transition hover:-translate-y-0.5"
            >
              <p className="text-xs uppercase tracking-wider text-muted-foreground">
                Espacio {String(s.id).padStart(2, "0")}
              </p>
              <p className="mt-1 text-2xl font-semibold tabular-nums">{s.occupancyPct}%</p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-occupied to-occupied/70 transition-[width] duration-700"
                  style={{ width: `${s.occupancyPct}%` }}
                />
              </div>
              <div className="mt-3 flex justify-between text-[11px] text-muted-foreground">
                <span>
                  <span className="font-medium text-occupied">Busy</span>{" "}
                  {formatDuration(s.occupiedMs)}
                </span>
                <span>
                  <span className="font-medium text-available">Free</span>{" "}
                  {formatDuration(s.availableMs)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bar chart */}
      <div className="rounded-2xl border bg-card p-4 shadow-[var(--shadow-card)] lg:col-span-2">
        <div className="mb-2 flex items-baseline justify-between">
          <h3 className="text-sm font-semibold">Horas por espacio</h3>
          <span className="text-xs text-muted-foreground">Ocupado - Disponible</span>
        </div>s
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} />
              <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{
                  background: "var(--popover)",
                  border: "1px solid var(--border)",
                  borderRadius: 8,
                  fontSize: 12,
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} iconSize={8} />
              <Bar dataKey="Occupied" stackId="a" fill="var(--occupied)" radius={[0, 0, 0, 0]} />
              <Bar dataKey="Free" stackId="a" fill="var(--available)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Overall pie */}
      <div className="rounded-2xl border bg-card p-4 shadow-[var(--shadow-card)]">
        <div className="mb-2 flex items-baseline justify-between">
          <h3 className="text-sm font-semibold">Overall split</h3>
          <span className="text-xs text-muted-foreground tabular-nums">
            {totals.occ + totals.avail === 0
              ? "0%"
              : `${Math.round((totals.occ / (totals.occ + totals.avail)) * 100)}% Ocupado`}
          </span>
        </div>
        <div className="h-64">
          {totals.occ + totals.avail === 0 ? (
            <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
              Sin Datos
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={48}
                  outerRadius={84}
                  paddingAngle={2}
                  stroke="none"
                >
                  {pieData.map((d) => (
                    <Cell key={d.name} fill={d.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v: number) => formatDuration(v)}
                  contentStyle={{
                    background: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} iconSize={8} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Daily occupancy */}
      <div className="rounded-2xl border bg-card p-4 shadow-[var(--shadow-card)] lg:col-span-3">
        <div className="mb-2 flex items-baseline justify-between">
          <h3 className="text-sm font-semibold">Porcentaje de ocupación diaria</h3>
          <span className="text-xs text-muted-foreground">Across all spaces</span>
        </div>
        <div className="h-56">
          {dailyData.length === 0 ? (
            <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
              Sin Datos
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} />
                <YAxis
                  stroke="var(--muted-foreground)"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  domain={[0, 100]}
                  unit="%"
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="Occupancy" fill="var(--primary)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
