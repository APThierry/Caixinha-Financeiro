import Link from "next/link";
import { notFound } from "next/navigation";
import { buscarSaldos } from "@/lib/saldos";
import { formatBRL } from "@/lib/caixinha";
import { FormPedido } from "./FormPedido";

export default async function CaixinhaPage({ params }: PageProps<"/caixinha/[id]">) {
  const { id } = await params;
  const saldo = (await buscarSaldos()).find((s) => s.caixinha_id === Number(id));
  if (!saldo) notFound();
  return (
    <main className="space-y-6 p-6">
      <Link href="/" className="text-sm text-slate-600 hover:underline">← Voltar</Link>
      <div className="card">
        <div className="text-sm text-slate-500">Caixinha {saldo.nome} — disponível no mês</div>
        <div className="text-4xl font-bold text-emerald-700">{formatBRL(saldo.disponivel)}</div>
        <div className="text-sm text-slate-500">
          Já retirado: {formatBRL(saldo.gasto_mes)} de {formatBRL(saldo.valor_mensal)}
        </div>
      </div>
      <div className="card">
        <h2 className="mb-4 text-lg font-semibold">Pedido de retirada</h2>
        <FormPedido caixinhaId={saldo.caixinha_id} nome={saldo.nome} />
      </div>
    </main>
  );
}
