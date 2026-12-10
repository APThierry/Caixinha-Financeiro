import Link from "next/link";
import { buscarSaldos } from "@/lib/saldos";
import { buscarPendentes, somaPorCaixinha } from "@/lib/pendentes";
import { ValorPendente } from "@/components/ValorPendente";
import { formatBRL } from "@/lib/caixinha";
import { Nivel } from "@/components/Nivel";
import { ListaPendentes } from "@/components/ListaPendentes";
import { getPapel } from "@/lib/auth";

export default async function Home() {
  const [saldos, pendentes, papel] = await Promise.all([buscarSaldos(), buscarPendentes(), getPapel()]);
  const reservado = somaPorCaixinha(pendentes);
  const mes = new Date().toLocaleDateString("pt-BR", { month: "long", timeZone: "America/Sao_Paulo" });
  return (
    <main className="space-y-10 px-6 py-8">
      <section>
        <h1 className="titulo">De qual caixinha você vai retirar?</h1>
        <p className="mt-1 text-tinta-suave">Saldo de {mes}. Cada caixinha recebe {formatBRL(300)} no início do mês.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {saldos.map((s) => (
            <Link
              key={s.caixinha_id}
              href={`/caixinha/${s.caixinha_id}`}
              className="card group flex flex-col gap-4 transition hover:border-tinta focus-visible:ring-4 focus-visible:ring-tinta/15"
            >
              <div className="flex items-baseline justify-between">
                <span className="text-xl font-bold">{s.nome}</span>
                <span className="text-sm text-tinta-suave group-hover:text-tinta">Pedir retirada</span>
              </div>
              <div>
                <div className="text-4xl font-extrabold tracking-tight">{formatBRL(s.disponivel)}</div>
                <div className="text-sm text-tinta-suave">
                  disponível de {formatBRL(s.valor_mensal + s.entradas_mes)}
                  {s.entradas_mes > 0 && <span className="font-semibold text-dinheiro"> (+ {formatBRL(s.entradas_mes)} inserido)</span>}
                </div>
                <ValorPendente valor={reservado.get(s.nome) ?? 0} className="mt-1" />
              </div>
              <Nivel disponivel={s.disponivel} total={s.valor_mensal + s.entradas_mes} pendente={reservado.get(s.nome) ?? 0} />
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold">Aguardando aprovação ({pendentes.length})</h2>
        <ListaPendentes itens={pendentes} linkMestre={papel === "mestre"} />
      </section>
    </main>
  );
}
