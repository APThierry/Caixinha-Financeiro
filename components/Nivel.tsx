export function Nivel({ disponivel, total, pendente = 0 }: { disponivel: number; total: number; pendente?: number }) {
  const pct = (v: number) => (total > 0 ? Math.max(0, Math.min(100, (v / total) * 100)) : 0);
  const livre = pct(disponivel - pendente);
  const reservado = Math.min(pct(pendente), pct(disponivel));
  const cor = livre > 40 ? "bg-dinheiro" : livre > 15 ? "bg-espera" : "bg-recusa";
  return (
    <div
      className="flex h-3 w-full overflow-hidden rounded-full bg-papel"
      role="meter"
      aria-valuenow={Math.round(pct(disponivel))}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="Saldo restante"
    >
      <div className={`nivel h-full ${cor}`} style={{ width: `${livre}%` }} />
      {reservado > 0 && (
        <div
          className="h-full bg-espera/60"
          style={{ width: `${reservado}%`, backgroundImage: "repeating-linear-gradient(45deg, transparent 0 4px, rgba(255,255,255,.45) 4px 8px)" }}
          title="Aguardando aprovação"
        />
      )}
    </div>
  );
}
