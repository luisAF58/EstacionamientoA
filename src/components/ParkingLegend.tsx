export function ParkingLegend() {
  const items = [
    { label: "Disponible", cls: "bg-available" },
    { label: "Ocupado", cls: "bg-occupied" },
    { label: "Desconocido", cls: "bg-unknown" },
  ];
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-full border bg-card/60 px-4 py-2 text-xs shadow-[var(--shadow-card)] backdrop-blur">
      {items.map((i) => (
        <div key={i.label} className="flex items-center gap-1.5">
          <span className={`h-2.5 w-2.5 rounded-full ${i.cls}`} />
          <span className="text-muted-foreground">{i.label}</span>
        </div>
      ))}
    </div>
  );
}
