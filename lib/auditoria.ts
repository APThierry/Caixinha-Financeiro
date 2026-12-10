import { createClient } from "./supabase/server";
import type { LinhaAuditoria } from "./csv";

export type Filtros = { caixinha?: string; mes?: string; status?: string; tipo?: string };

export function lerFiltros(sp: Record<string, string | string[] | undefined> | URLSearchParams): Filtros {
  const get = (k: string) => {
    const v = sp instanceof URLSearchParams ? sp.get(k) : sp[k];
    return (Array.isArray(v) ? v[0] : v) || undefined;
  };
  return { caixinha: get("caixinha"), mes: get("mes"), status: get("status"), tipo: get("tipo") };
}

/** Intervalo [início, fim) em UTC do mês YYYY-MM no fuso de São Paulo (UTC-3). */
function intervaloMes(mes: string): [string, string] | null {
  const m = /^(\d{4})-(\d{2})$/.exec(mes);
  if (!m) return null;
  const ano = Number(m[1]), mm = Number(m[2]);
  if (mm < 1 || mm > 12) return null;
  const ini = new Date(Date.UTC(ano, mm - 1, 1, 3));
  const fim = new Date(Date.UTC(ano, mm, 1, 3));
  return [ini.toISOString(), fim.toISOString()];
}

export async function buscarAuditoria(f: Filtros): Promise<LinhaAuditoria[]> {
  const supabase = await createClient();
  let q = supabase
    .from("solicitacoes")
    .select("created_at, tipo, valor, motivo, solicitante_nome, solicitante_email, status, data_ok, email_enviado_em, confirmado_em, caixinhas(nome)")
    .order("created_at", { ascending: false });
  if (f.caixinha) q = q.eq("caixinha_id", Number(f.caixinha));
  if (f.status) q = q.eq("status", f.status);
  if (f.tipo) q = q.eq("tipo", f.tipo);
  const iv = f.mes ? intervaloMes(f.mes) : null;
  if (iv) q = q.gte("created_at", iv[0]).lt("created_at", iv[1]);
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return (data ?? []).map((r) => {
    const { caixinhas, ...resto } = r as typeof r & { caixinhas: { nome: string } | null };
    return { ...resto, valor: Number(resto.valor), caixinha: caixinhas?.nome ?? "" };
  });
}
