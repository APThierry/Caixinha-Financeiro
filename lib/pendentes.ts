import { createClient } from "./supabase/server";

export type Pendente = { id: string; caixinha: string; valor: number; motivo: string; solicitante_nome: string; created_at: string };

export async function buscarPendentes(): Promise<Pendente[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("pedidos_pendentes");
  if (error) throw new Error(error.message);
  return (data ?? []).map((p: Pendente) => ({ ...p, valor: Number(p.valor) }));
}

/** Soma dos valores aguardando aprovação, por nome de caixinha. */
export function somaPorCaixinha(itens: Pendente[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const p of itens) m.set(p.caixinha, (m.get(p.caixinha) ?? 0) + p.valor);
  return m;
}
