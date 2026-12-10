import Link from "next/link";
import { buscarSaldos } from "@/lib/saldos";
import { formatBRL } from "@/lib/caixinha";

export default async function Home() {
  const saldos = await buscarSaldos();
  return (
    <main className="p-6">
      <h1 className="mb-1 text-2xl font-semibold">Escolha a caixinha</h1>
      <p className="mb-6 text-slate-600">Saldo disponível no mês atual.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {saldos.map((s) => (
          <Link key={s.caixinha_id} href={`/caixinha/${s.caixinha_id}`} className="card transition hover:border-emerald-600">
            <div className="text-lg font-semibold">{s.nome}</div>
            <div className="mt-2 text-3xl font-bold text-emerald-700">{formatBRL(s.disponivel)}</div>
            <div className="mt-1 text-sm text-slate-500">de {formatBRL(s.valor_mensal)} no mês</div>
          </Link>
        ))}
      </div>
    </main>
  );
}
