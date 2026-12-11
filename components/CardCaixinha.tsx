import Link from "next/link";
import { formatBRL } from "@/lib/caixinha";
import type { Saldo } from "@/lib/saldos";
import { Nivel } from "./Nivel";
import { ValorPendente } from "./ValorPendente";

export function CardCaixinha({ s, pendente }: { s: Saldo; pendente: number }) {
  const semSaldo = s.disponivel - pendente <= 0;
  const conteudo = (
    <>
      <div className="flex items-baseline justify-between">
        <span className="text-xl font-bold">{s.nome}</span>
        {semSaldo ? (
          <span className="rounded-full bg-recusa-claro px-2.5 py-0.5 text-sm font-semibold text-recusa">Sem saldo</span>
        ) : (
          <span className="text-sm text-tinta-suave group-hover:text-tinta">Pedir retirada</span>
        )}
      </div>
      <div>
        <div className="text-4xl font-extrabold tracking-tight">{formatBRL(s.disponivel)}</div>
        <div className="text-sm text-tinta-suave">
          disponível de {formatBRL(s.valor_mensal + s.entradas_mes)}
          {s.entradas_mes > 0 && <span className="font-semibold text-dinheiro"> (+ {formatBRL(s.entradas_mes)} inserido)</span>}
        </div>
        <ValorPendente valor={pendente} className="mt-1" />
      </div>
      <Nivel disponivel={s.disponivel} total={s.valor_mensal + s.entradas_mes} pendente={pendente} />
    </>
  );
  if (semSaldo) {
    return (
      <div className="card flex cursor-not-allowed flex-col gap-4 opacity-70" aria-disabled="true">
        {conteudo}
      </div>
    );
  }
  return (
    <Link
      href={`/caixinha/${s.caixinha_id}`}
      className="card group flex flex-col gap-4 transition hover:border-tinta focus-visible:ring-4 focus-visible:ring-tinta/15"
    >
      {conteudo}
    </Link>
  );
}
