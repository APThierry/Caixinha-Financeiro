import Link from "next/link";
import { notFound } from "next/navigation";
import { buscarSaldos } from "@/lib/saldos";
import { formatBRL } from "@/lib/caixinha";
import { Nivel } from "@/components/Nivel";
import { FormPedido } from "./FormPedido";

export default async function CaixinhaPage({ params }: PageProps<"/caixinha/[id]">) {
  const { id } = await params;
  const saldo = (await buscarSaldos()).find((s) => s.caixinha_id === Number(id));
  if (!saldo) notFound();
  return (
    <main className="grid gap-6 px-6 py-8 md:grid-cols-[1fr_1.4fr]">
      <div className="space-y-4">
        <Link href="/" className="text-sm font-semibold text-tinta-suave hover:text-tinta">Voltar às caixinhas</Link>
        <div className="card space-y-4 bg-tinta text-white !border-tinta">
          <div className="text-lg font-bold">Caixinha {saldo.nome}</div>
          <div>
            <div className="text-5xl font-extrabold tracking-tight">{formatBRL(saldo.disponivel)}</div>
            <div className="text-sm text-white/70">disponível neste mês</div>
          </div>
          <Nivel disponivel={saldo.disponivel} total={saldo.valor_mensal} />
          <div className="text-sm text-white/70">
            Já retirado: {formatBRL(saldo.gasto_mes)} de {formatBRL(saldo.valor_mensal)}
          </div>
        </div>
      </div>
      <div className="card">
        <h2 className="mb-5 text-xl font-bold">Pedir retirada</h2>
        <FormPedido caixinhaId={saldo.caixinha_id} nome={saldo.nome} />
      </div>
    </main>
  );
}
