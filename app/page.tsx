import { buscarSaldos } from "@/lib/saldos";
import { buscarPendentes, somaPorCaixinha } from "@/lib/pendentes";
import { getPapel } from "@/lib/auth";
import { CardCaixinha } from "@/components/CardCaixinha";
import { ListaPendentes } from "@/components/ListaPendentes";

export default async function Home() {
  const [saldos, pendentes, papel] = await Promise.all([buscarSaldos(), buscarPendentes(), getPapel()]);
  const reservado = somaPorCaixinha(pendentes);
  const mes = new Date().toLocaleDateString("pt-BR", { month: "long", timeZone: "America/Sao_Paulo" });
  return (
    <main className="space-y-10 px-6 py-8">
      <section>
        <h1 className="titulo">De qual caixinha você vai retirar?</h1>
        <p className="mt-1 text-tinta-suave">Saldo de {mes}.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {saldos.map((s) => (
            <CardCaixinha key={s.caixinha_id} s={s} pendente={reservado.get(s.nome) ?? 0} />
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
