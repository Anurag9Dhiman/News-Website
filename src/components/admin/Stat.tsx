export function Stat({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="border-l border-[color:var(--color-rule-strong)] pl-3">
      <div className="mono text-[color:var(--color-ink-faint)]">{label}</div>
      <div className="display mt-0.5 text-2xl tabular-nums">{value}</div>
      {sub && <div className="mono mt-0.5 text-[color:var(--color-ink-faint)]">{sub}</div>}
    </div>
  );
}

export function Panel({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="rule mt-10 pt-6">
      <h2 className="display text-lg">{title}</h2>
      {note && <p className="mono mt-1 text-[color:var(--color-ink-faint)]">{note}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function Bars({ rows, unit }: { rows: { label: string; n: number }[]; unit?: string }) {
  const max = Math.max(1, ...rows.map((r) => r.n));
  if (!rows.length) return <p className="text-[color:var(--color-ink-faint)]">No data yet.</p>;
  return (
    <ul className="space-y-1.5">
      {rows.map((r) => (
        <li key={r.label} className="grid grid-cols-[minmax(7rem,14rem)_1fr_3.5rem] items-center gap-3">
          <span className="truncate text-[0.9rem]">{r.label}</span>
          <span className="h-2 bg-[color:var(--color-paper-sunk)]">
            <span className="block h-2 bg-[color:var(--color-rule-strong)]" style={{ width: `${(r.n / max) * 100}%` }} />
          </span>
          <span className="mono text-right tabular-nums">{r.n}{unit ?? ""}</span>
        </li>
      ))}
    </ul>
  );
}
