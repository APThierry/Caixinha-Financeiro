import { exigirMestre } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { buscarSaldos } from "@/lib/saldos";
import { formatBRL } from "@/lib/caixinha";
import { aprovar, recusar, reenviarRecibo } from "./actions";
import { AprovarRecusar, Reenviar } from "./AcaoForm";

type Sol = {
  id: string; caixinha_id: number; valor: number; motivo: string; solicitante_nome: string;
  solicitante_email: string; created_at: string; data_ok: string | null;
};

const dataHora = (s: string) => new Date(s).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" });

export default async function MestrePage() {
  await exigirMestre();
  const supabase = await createClient();
  const [saldos, pend, semEmail] = await Promise.all([
    buscarSaldos(),
    supabase.from("solicitacoes").select("*").eq("status", "pendente").order("created_at"),
    supabase.from("solicitacoes").select("*").eq("status", "aprovada").eq("tipo", "retirada").is("email_enviado_em", null).order("aprovado_em"),
  ]);
  const nome = new Map(saldos.map((s) => [s.caixinha_id, s]));

  return (
    <main className="space-y-8 px-6 py-8">
      <div className="grid gap-3 sm:grid-cols-4">
        {saldos.map((s) => (
          <div key={s.caixinha_id} className="card !p-4">
            <div className="text-sm text-tinta-suave">{s.nome}</div>
            <div className="text-xl font-bold text-dinheiro">{formatBRL(s.disponivel)}</div>
          </div>
        ))}
      </div>

      <section className="space-y-3">
        <h1 className="titulo">Pedidos pendentes</h1>
        {!pend.data?.length && <p className="text-tinta-suave">Nenhum pedido aguardando aprovação.</p>}
        {(pend.data as Sol[] | null)?.map((s) => (
          <div key={s.id} id={`pedido-${s.id}`} className="card scroll-mt-6 space-y-3 target:border-dinheiro target:ring-4 target:ring-dinheiro/15">
            <div className="flex flex-wrap justify-between gap-2">
              <div>
                <div className="text-lg font-semibold">
                  {nome.get(s.caixinha_id)?.nome} — {formatBRL(Number(s.valor))}
                </div>
                <div className="text-sm text-tinta-suave">
                  {s.solicitante_nome} ({s.solicitante_email}) · pedido em {dataHora(s.created_at)}
                </div>
              </div>
              <div className="text-sm text-tinta-suave">
                Saldo atual: {formatBRL(nome.get(s.caixinha_id)?.disponivel ?? 0)}
              </div>
            </div>
            <p className="rounded bg-papel p-3 text-sm">{s.motivo}</p>
            <AprovarRecusar
              id={s.id}
              resumo={`${s.solicitante_nome} — ${formatBRL(Number(s.valor))} da caixinha ${nome.get(s.caixinha_id)?.nome ?? ""}`}
              aprovar={aprovar}
              recusar={recusar}
            />
          </div>
        ))}
      </section>

      {!!semEmail.data?.length && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-espera">Aprovados com recibo não enviado</h2>
          {(semEmail.data as Sol[]).map((s) => (
            <div key={s.id} className="card flex flex-wrap items-center justify-between gap-2 !p-4">
              <span>
                {nome.get(s.caixinha_id)?.nome} — {formatBRL(Number(s.valor))} — {s.solicitante_nome}
              </span>
              <Reenviar id={s.id} acao={reenviarRecibo} />
            </div>
          ))}
        </section>
      )}
    </main>
  );
}
