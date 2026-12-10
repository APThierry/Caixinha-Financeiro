import { createClient } from "./supabase/server";

export type Pendente = { id: string; caixinha: string; valor: number; motivo: string; solicitante_nome: string; created_at: string };

export async function buscarPendentes(): Promise<Pendente[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("pedidos_pendentes");
  if (error) throw new Error(error.message);
  return (data ?? []).map((p: Pendente) => ({ ...p, valor: Number(p.valor) }));
}
