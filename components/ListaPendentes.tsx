import { formatBRL } from "@/lib/caixinha";
import type { Pendente } from "@/lib/pendentes";

const quando = (s: string) =>
  new Date(s).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

export function ListaPendentes({ itens }: { itens: Pendente[] }) {
  if (!itens.length) {
    return <p className="card text-tinta-suave">Nenhum pedido aguardando aprovação.</p>;
  }
  return (
    <ul className="card divide-y divide-linha !p-0">
      {itens.map((p) => (
        <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-4">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-espera" aria-hidden />
          <div className="min-w-0 flex-1">
            <div className="font-semibold">{p.solicitante_nome} pediu {formatBRL(p.valor)} da caixinha {p.caixinha}</div>
            <div className="truncate text-sm text-tinta-suave">{p.motivo}</div>
          </div>
          <span className="text-sm text-tinta-suave">{quando(p.created_at)}</span>
        </li>
      ))}
    </ul>
  );
}
