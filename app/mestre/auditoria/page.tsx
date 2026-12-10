import { exigirMestre } from "@/lib/auth";
import { buscarAuditoria, lerFiltros } from "@/lib/auditoria";
import { buscarSaldos } from "@/lib/saldos";
import { formatBRL } from "@/lib/caixinha";
import { dataBR, dataHoraBR } from "@/lib/csv";

const cor: Record<string, string> = {
  pendente: "bg-espera-claro text-espera",
  aprovada: "bg-dinheiro-claro text-dinheiro",
  recusada: "bg-recusa-claro text-recusa",
};

export default async function AuditoriaPage({ searchParams }: PageProps<"/mestre/auditoria">) {
  await exigirMestre();
  const f = lerFiltros(await searchParams);
  const [linhas, saldos] = await Promise.all([buscarAuditoria(f), buscarSaldos()]);
  const totalRetirado = linhas.filter((l) => l.status === "aprovada" && l.tipo === "retirada").reduce((a, l) => a + l.valor, 0);
  const totalInserido = linhas.filter((l) => l.tipo === "insercao").reduce((a, l) => a + l.valor, 0);
  const qs = new URLSearchParams(Object.entries(f).filter(([, v]) => v) as [string, string][]).toString();

  return (
    <main className="space-y-5 px-6 py-8">
      <h1 className="titulo">Auditoria</h1>
      <form className="card flex flex-wrap items-end gap-3 !p-4">
        <label>
          <span className="label">Caixinha</span>
          <select name="caixinha" defaultValue={f.caixinha ?? ""} className="input">
            <option value="">Todas</option>
            {saldos.map((s) => <option key={s.caixinha_id} value={s.caixinha_id}>{s.nome}</option>)}
          </select>
        </label>
        <label>
          <span className="label">Mês do pedido</span>
          <input type="month" name="mes" defaultValue={f.mes ?? ""} className="input" />
        </label>
        <label>
          <span className="label">Status</span>
          <select name="status" defaultValue={f.status ?? ""} className="input">
            <option value="">Todos</option>
            <option value="pendente">Pendente</option>
            <option value="aprovada">Aprovada</option>
            <option value="recusada">Recusada</option>
          </select>
        </label>
        <label>
          <span className="label">Tipo</span>
          <select name="tipo" defaultValue={f.tipo ?? ""} className="input">
            <option value="">Todos</option>
            <option value="retirada">Retirada</option>
            <option value="insercao">Inserção</option>
          </select>
        </label>
        <button className="btn">Filtrar</button>
        <a href={`/mestre/auditoria/csv${qs ? `?${qs}` : ""}`} className="btn-sec ml-auto">Exportar CSV</a>
      </form>

      <p className="text-sm text-tinta-suave">
        {linhas.length} solicitação(ões) · retirado (aprovado): <b>{formatBRL(totalRetirado)}</b> · inserido: <b className="text-dinheiro">{formatBRL(totalInserido)}</b>
      </p>

      <div className="card overflow-x-auto !p-0">
        <table className="w-full text-sm">
          <thead className="bg-papel text-left text-tinta-suave">
            <tr>
              {["Data", "Tipo", "Caixinha", "Valor", "Motivo", "Solicitante", "Status", "Data OK", "E-mail enviado", "Recebimento"].map((h) => (
                <th key={h} className="px-3 py-2 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {linhas.map((l, i) => (
              <tr key={i} className="border-t border-linha align-top">
                <td className="px-3 py-2 whitespace-nowrap">{dataHoraBR(l.created_at)}</td>
                <td className="px-3 py-2">
                  {l.tipo === "insercao" ? (
                    <span className="font-semibold text-dinheiro">+ Inserção</span>
                  ) : (
                    <span className="text-tinta-suave">− Retirada</span>
                  )}
                </td>
                <td className="px-3 py-2">{l.caixinha}</td>
                <td className="px-3 py-2 whitespace-nowrap">{formatBRL(l.valor)}</td>
                <td className="px-3 py-2 max-w-xs">{l.motivo}</td>
                <td className="px-3 py-2">{l.solicitante_nome}<div className="text-tinta-suave">{l.solicitante_email}</div></td>
                <td className="px-3 py-2">{l.tipo === "insercao" ? null : <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${cor[l.status]}`}>{l.status}</span>}</td>
                <td className="px-3 py-2 whitespace-nowrap">{dataBR(l.data_ok)}</td>
                <td className="px-3 py-2 whitespace-nowrap">{dataHoraBR(l.email_enviado_em)}</td>
                <td className="px-3 py-2 whitespace-nowrap">
                  {l.confirmado_em ? (
                    <span className="text-dinheiro">Confirmado {dataHoraBR(l.confirmado_em)}</span>
                  ) : l.status === "aprovada" && l.tipo === "retirada" ? (
                    <span className="text-espera">Aguardando</span>
                  ) : null}
                </td>
              </tr>
            ))}
            {!linhas.length && (
              <tr><td colSpan={10} className="px-3 py-6 text-center text-tinta-suave">Nenhuma solicitação encontrada.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
