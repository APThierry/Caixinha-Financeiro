export function Nivel({ disponivel, total }: { disponivel: number; total: number }) {
  const pct = total > 0 ? Math.max(0, Math.min(100, (disponivel / total) * 100)) : 0;
  const cor = pct > 40 ? "bg-dinheiro" : pct > 15 ? "bg-espera" : "bg-recusa";
  return (
    <div className="h-3 w-full overflow-hidden rounded-full bg-papel" role="meter" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label="Saldo restante">
      <div className={`nivel h-full rounded-full ${cor}`} style={{ width: `${pct}%` }} />
    </div>
  );
}
