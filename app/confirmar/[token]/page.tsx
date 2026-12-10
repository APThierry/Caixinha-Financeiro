import { createClient } from "@/lib/supabase/server";
import { formatBRL } from "@/lib/caixinha";
import { dataBR } from "@/lib/csv";
import { BotaoConfirmar } from "./BotaoConfirmar";

type Recibo = { caixinha: string; valor: number; motivo: string; solicitante_nome: string; data_ok: string; confirmado_em: string | null };

export default async function ConfirmarPage({ params }: PageProps<"/confirmar/[token]">) {
  const { token } = await params;
  const valido = /^[0-9a-f-]{36}$/i.test(token);
  const supabase = await createClient();
  const { data } = valido ? await supabase.rpc("ver_recibo", { p_token: token }) : { data: null };
  const r = (data as Recibo[] | null)?.[0];

  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <div className="card w-full max-w-md space-y-5">
        <h1 className="titulo !text-2xl">Confirmação de recebimento</h1>
        {!r ? (
          <p className="erro">Este link de confirmação não é válido.</p>
        ) : (
          <>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              <dt className="text-tinta-suave">Caixinha</dt><dd className="font-semibold">{r.caixinha}</dd>
              <dt className="text-tinta-suave">Valor</dt><dd className="font-semibold">{formatBRL(Number(r.valor))}</dd>
              <dt className="text-tinta-suave">Motivo</dt><dd>{r.motivo}</dd>
              <dt className="text-tinta-suave">Retirado por</dt><dd>{r.solicitante_nome}</dd>
              <dt className="text-tinta-suave">Data do OK</dt><dd>{dataBR(r.data_ok)}</dd>
            </dl>
            {r.confirmado_em ? (
              <p className="ok">Recebimento já confirmado em {new Date(r.confirmado_em).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}.</p>
            ) : (
              <BotaoConfirmar token={token} valor={formatBRL(Number(r.valor))} />
            )}
          </>
        )}
      </div>
    </main>
  );
}
