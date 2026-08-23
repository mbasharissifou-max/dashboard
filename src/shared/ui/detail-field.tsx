export function DetailField({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-control bg-app-bg p-3">
      <p className="text-[10px] font-black uppercase tracking-wide text-text-muted">{label}</p>
      <p className="mt-1 text-sm font-bold text-navy">{value}</p>
    </div>
  );
}
