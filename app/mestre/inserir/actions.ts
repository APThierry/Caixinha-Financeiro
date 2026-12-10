"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getPapel } from "@/lib/auth";
import { formatBRL, validarInsercao } from "@/lib/caixinha";

export type EstadoInsercao = { ok: boolean; msg: string } | null;

export async function inserirValor(_: EstadoInsercao, form: FormData): Promise<EstadoInsercao> {
  if ((await getPapel()) !== "mestre") return { ok: false, msg: "Acesso negado" };
  const dados = {
    caixinhaId: Number(form.get("caixinhaId")),
    valor: String(form.get("valor") ?? ""),
    motivo: String(form.get("motivo") ?? ""),
    nome: String(form.get("nome") ?? ""),
    email: String(form.get("email") ?? ""),
  };
  const data = String(form.get("data") ?? "");
  const hoje = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
  const v = validarInsercao(dados, data, hoje);
  if (!v.ok) return { ok: false, msg: v.erro };

  const supabase = await createClient();
  const { error } = await supabase.rpc("inserir_valor", {
    p_caixinha: dados.caixinhaId,
    p_valor: v.valor,
    p_motivo: dados.motivo,
    p_nome: dados.nome,
    p_email: dados.email,
    p_data: data,
  });
  if (error) return { ok: false, msg: "Erro ao inserir o valor" };
  revalidatePath("/");
  return { ok: true, msg: `Inserção de ${formatBRL(v.valor)} registrada.` };
}
