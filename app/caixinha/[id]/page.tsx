import Link from "next/link";
import { notFound } from "next/navigation";
import { buscarSaldos } from "@/lib/saldos";
import { formatBRL } from "@/lib/caixinha";
import { Nivel } from "@/components/Nivel";
import { FormPedido } from "./FormPedido";
import { buscarPendentes, somaPorCaixinha } from "@/lib/pendentes";

export default async function CaixinhaPage({ params }: PageProps<"/caixinha/[id]">) {
  const { id } = await params;
  const [saldos, pendentes] = await Promise.all([buscarSaldos(), buscarPendentes()]);
  const saldo = saldos.find((s) => s.caixinha_id === Number(id));
  if (!saldo) notFound();
  const reservado = somaPorCaixinha(pendentes).get(saldo.nome) ?? 0;
  return (
    <main className="grid gap-6 px-6 py-8 md:grid-cols-[1fr_1.4fr]">
      <div className="space-y-4">
        <Link href="/" className="text-sm font-semibold text-tinta-suave hover:text-tinta">Voltar às caixinhas</Link>
        <div className="card space-y-4 bg-tinta text-white !border-tinta">
          <div className="text-lg font-bold">Caixinha {saldo.nome}</div>
          <div>
            <div className="text-5xl font-extrabold tracking-tight">{formatBRL(saldo.disponivel)}</div>
            <div className="text-sm text-white/70">disponível neste mês</div>
            {reservado > 0 && (
              <div className="mt-1 text-sm font-semibold text-[#f3d9a4]">(− {formatBRL(reservado)} aguardando aprovação)</div>
            )}
          </div>
          <Nivel disponivel={saldo.disponivel} total={saldo.valor_mensal + saldo.entradas_mes} pendente={reservado} />
          <div className="text-sm text-white/70">
            Já retirado: {formatBRL(saldo.gasto_mes)} de {formatBRL(saldo.valor_mensal + saldo.entradas_mes)}
            {saldo.entradas_mes > 0 && <> (inclui {formatBRL(saldo.entradas_mes)} inserido)</>}
          </div>
        </div>
      </div>
      <div className="card">
        <h2 className="mb-5 text-xl font-bold">Pedir retirada</h2>
        {saldo.disponivel - reservado <= 0 ? (
          <div className="space-y-4">
            <p className="erro">
              Esta caixinha está sem saldo disponível
              {reservado > 0 ? " (o que resta já está reservado em pedidos aguardando aprovação)" : ""}. Não é possível pedir
              retirada agora.
            </p>
            <Link href="/" className="btn-sec">Voltar às caixinhas</Link>
          </div>
        ) : (
          <FormPedido caixinhaId={saldo.caixinha_id} nome={saldo.nome} />
        )}
      </div>
    </main>
  );
}
