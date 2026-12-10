import { createClient } from "./supabase/server";

export type Saldo = { caixinha_id: number; nome: string; valor_mensal: number; entradas_mes: number; gasto_mes: number; disponivel: number };

export async function buscarSaldos(): Promise<Saldo[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("saldos_mes");
  if (error) throw new Error(error.message);
  return (data ?? []).map((s: Saldo) => ({
    ...s,
    valor_mensal: Number(s.valor_mensal),
    entradas_mes: Number(s.entradas_mes ?? 0),
    gasto_mes: Number(s.gasto_mes),
    disponivel: Number(s.disponivel),
  }));
}
