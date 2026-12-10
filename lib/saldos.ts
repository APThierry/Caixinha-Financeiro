import { createClient } from "./supabase/server";

export type Saldo = { caixinha_id: number; nome: string; valor_mensal: number; gasto_mes: number; disponivel: number };

export async function buscarSaldos(): Promise<Saldo[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("saldos_mes");
  if (error) throw new Error(error.message);
  return (data ?? []).map((s: Saldo) => ({
    ...s,
    valor_mensal: Number(s.valor_mensal),
    gasto_mes: Number(s.gasto_mes),
    disponivel: Number(s.disponivel),
  }));
}
