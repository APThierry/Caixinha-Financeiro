import { exigirMestre, getSessao } from "@/lib/auth";
import { buscarSaldos } from "@/lib/saldos";
import { FormInsercao } from "./FormInsercao";
import { FormValor } from "../valores/FormValor";

export default async function InserirPage() {
  await exigirMestre();
  const [saldos, sessao] = await Promise.all([buscarSaldos(), getSessao()]);
  const hoje = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
  return (
    <main className="space-y-10 px-6 py-8">
      <h1 className="titulo">Inserir valores</h1>

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold">Saldo da caixinha do mês</h2>
          <p className="mt-1 text-tinta-suave">
            Quanto cada caixinha recebe por mês. A mudança vale para o mês atual e os próximos.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {saldos.map((s) => (
            <FormValor key={s.caixinha_id} id={s.caixinha_id} nome={s.nome} atual={s.valor_mensal.toFixed(2).replace(".", ",")} />
          ))}
        </div>
      </section>

      <hr className="border-linha" />

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold">Troco da caixinha</h2>
          <p className="mt-1 text-tinta-suave">
            Valor extra que entra na caixinha, somado ao saldo do mês da data informada. Um comprovante vai para o e-mail
            informado.
          </p>
        </div>
        <FormInsercao caixinhas={saldos.map((s) => ({ id: s.caixinha_id, nome: s.nome }))} email={sessao?.email ?? ""} hoje={hoje} />
      </section>
    </main>
  );
}
