import { exigirMestre, getSessao } from "@/lib/auth";
import { buscarSaldos } from "@/lib/saldos";
import { FormInsercao } from "./FormInsercao";
import { FormValor } from "../valores/FormValor";

export default async function InserirPage() {
  await exigirMestre();
  const [saldos, sessao] = await Promise.all([buscarSaldos(), getSessao()]);
  const hoje = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
  return (
    <main className="space-y-4 px-6 py-8">
      <h1 className="titulo">Inserir valores</h1>

      <details className="group card !p-0">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-6 [&::-webkit-details-marker]:hidden">
          <div>
            <h2 className="text-xl font-bold">Saldo da caixinha do mês</h2>
            <p className="mt-1 text-tinta-suave">Quanto cada caixinha recebe por mês. Vale para o mês atual e os próximos.</p>
          </div>
          <span aria-hidden className="text-2xl text-tinta-suave transition group-open:rotate-45">+</span>
        </summary>
        <div className="border-t border-linha p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          {saldos.map((s) => (
            <FormValor key={s.caixinha_id} id={s.caixinha_id} nome={s.nome} atual={s.valor_mensal.toFixed(2).replace(".", ",")} />
          ))}
        </div>
        </div>
      </details>

      <details className="group card !p-0">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-6 [&::-webkit-details-marker]:hidden">
          <div>
            <h2 className="text-xl font-bold">Troco da caixinha</h2>
            <p className="mt-1 text-tinta-suave">Valor extra somado ao saldo do mês. Um comprovante vai para o e-mail informado.</p>
          </div>
          <span aria-hidden className="text-2xl text-tinta-suave transition group-open:rotate-45">+</span>
        </summary>
        <div className="border-t border-linha p-6">
        <FormInsercao caixinhas={saldos.map((s) => ({ id: s.caixinha_id, nome: s.nome }))} email={sessao?.email ?? ""} hoje={hoje} />
        </div>
      </details>
    </main>
  );
}
