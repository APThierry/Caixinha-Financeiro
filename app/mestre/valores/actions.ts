"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getPapel } from "@/lib/auth";
import { formatBRL, parseValor } from "@/lib/caixinha";

export type EstadoValor = { ok: boolean; msg: string } | null;

export async function definirValor(_: EstadoValor, form: FormData): Promise<EstadoValor> {
  if ((await getPapel()) !== "mestre") return { ok: false, msg: "Acesso negado" };
  const bruto = String(form.get("valor") ?? "").trim();
  const valor = bruto === "0" || bruto === "0,00" ? 0 : parseValor(bruto);
  if (valor === null) return { ok: false, msg: "Informe um valor válido (pode ser 0)" };
  const supabase = await createClient();
  const { error } = await supabase.rpc("definir_valor_mensal", { p_caixinha: Number(form.get("id")), p_valor: valor });
  if (error) return { ok: false, msg: "Erro ao salvar" };
  revalidatePath("/", "layout");
  return { ok: true, msg: `Salvo: ${formatBRL(valor)} por mês` };
}
