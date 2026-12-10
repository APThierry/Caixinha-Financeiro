import { exigirMestre } from "@/lib/auth";
import { buscarSaldos } from "@/lib/saldos";
import { FormValor } from "./FormValor";

export default async function ValoresPage() {
  await exigirMestre();
  const saldos = await buscarSaldos();
  return (
    <main className="space-y-5 px-6 py-8">
      <div>
        <h1 className="titulo">Valores das caixinhas</h1>
        <p className="mt-1 text-tinta-suave">
          Quanto cada caixinha recebe por mês. A mudança vale para o mês atual e os próximos.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {saldos.map((s) => (
          <FormValor key={s.caixinha_id} id={s.caixinha_id} nome={s.nome} atual={s.valor_mensal.toFixed(2).replace(".", ",")} />
        ))}
      </div>
    </main>
  );
}
