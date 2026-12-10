import { exigirMestre, getSessao } from "@/lib/auth";
import { buscarSaldos } from "@/lib/saldos";
import { FormInsercao } from "./FormInsercao";

export default async function InserirPage() {
  await exigirMestre();
  const [saldos, sessao] = await Promise.all([buscarSaldos(), getSessao()]);
  const hoje = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
  return (
    <main className="space-y-5 px-6 py-8">
      <div>
        <h1 className="titulo">Inserir valor</h1>
        <p className="mt-1 text-tinta-suave">O valor entra no saldo da caixinha no mês da data informada.</p>
      </div>
      <FormInsercao caixinhas={saldos.map((s) => ({ id: s.caixinha_id, nome: s.nome }))} email={sessao?.email ?? ""} hoje={hoje} />
    </main>
  );
}
