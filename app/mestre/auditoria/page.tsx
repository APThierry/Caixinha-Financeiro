import { exigirMestre } from "@/lib/auth";
import { buscarAuditoria, lerFiltros } from "@/lib/auditoria";
import { buscarSaldos } from "@/lib/saldos";
import { formatBRL } from "@/lib/caixinha";
import { dataBR, dataHoraBR } from "@/lib/csv";

const cor: Record<string, string> = {
  pendente: "bg-amber-100 text-amber-800",
  aprovada: "bg-emerald-100 text-emerald-800",
  recusada: "bg-slate-200 text-slate-700",
};

export default async function AuditoriaPage({ searchParams }: PageProps<"/mestre/auditoria">) {
  await exigirMestre();
  const f = lerFiltros(await searchParams);
  const [linhas, saldos] = await Promise.all([buscarAuditoria(f), buscarSaldos()]);
  const totalAprovado = linhas.filter((l) => l.status === "aprovada").reduce((a, l) => a + l.valor, 0);
  const qs = new URLSearchParams(Object.entries(f).filter(([, v]) => v) as [string, string][]).toString();

  return (
    <main className="space-y-4 p-6">
      <h1 className="text-2xl font-semibold">Auditoria</h1>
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
        <button className="btn">Filtrar</button>
        <a href={`/mestre/auditoria/csv${qs ? `?${qs}` : ""}`} className="btn-sec ml-auto">Exportar CSV</a>
      </form>

      <p className="text-sm text-slate-600">
        {linhas.length} solicitação(ões) · total aprovado: <b>{formatBRL(totalAprovado)}</b>
      </p>

      <div className="card overflow-x-auto !p-0">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-600">
            <tr>
              {["Pedido", "Caixinha", "Valor", "Motivo", "Solicitante", "Status", "Data OK", "E-mail enviado"].map((h) => (
                <th key={h} className="px-3 py-2 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {linhas.map((l, i) => (
              <tr key={i} className="border-t align-top">
                <td className="px-3 py-2 whitespace-nowrap">{dataHoraBR(l.created_at)}</td>
                <td className="px-3 py-2">{l.caixinha}</td>
                <td className="px-3 py-2 whitespace-nowrap">{formatBRL(l.valor)}</td>
                <td className="px-3 py-2 max-w-xs">{l.motivo}</td>
                <td className="px-3 py-2">{l.solicitante_nome}<div className="text-slate-500">{l.solicitante_email}</div></td>
                <td className="px-3 py-2"><span className={`rounded px-2 py-0.5 ${cor[l.status]}`}>{l.status}</span></td>
                <td className="px-3 py-2 whitespace-nowrap">{dataBR(l.data_ok)}</td>
                <td className="px-3 py-2 whitespace-nowrap">{dataHoraBR(l.email_enviado_em)}</td>
              </tr>
            ))}
            {!linhas.length && (
              <tr><td colSpan={8} className="px-3 py-6 text-center text-slate-500">Nenhuma solicitação encontrada.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
