"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { buscarSaldos } from "@/lib/saldos";
import { validarSolicitacao } from "@/lib/caixinha";

export type Estado = { ok: boolean; erro?: string } | null;

export async function criarSolicitacao(_: Estado, form: FormData): Promise<Estado> {
  const caixinhaId = Number(form.get("caixinhaId"));
  const dados = {
    caixinhaId,
    valor: String(form.get("valor") ?? ""),
    motivo: String(form.get("motivo") ?? ""),
    nome: String(form.get("nome") ?? ""),
    email: String(form.get("email") ?? ""),
  };
  const saldo = (await buscarSaldos()).find((s) => s.caixinha_id === caixinhaId);
  if (!saldo) return { ok: false, erro: "Caixinha não encontrada" };
  const v = validarSolicitacao(dados, saldo.disponivel);
  if (!v.ok) return { ok: false, erro: v.erro };

  const supabase = await createClient();
  const { error } = await supabase.rpc("criar_solicitacao", {
    p_caixinha: caixinhaId,
    p_valor: v.valor,
    p_motivo: dados.motivo,
    p_nome: dados.nome,
    p_email: dados.email,
  });
  if (error) {
    return { ok: false, erro: error.message.includes("SALDO_INSUFICIENTE") ? "Saldo insuficiente" : "Erro ao enviar o pedido" };
  }
  revalidatePath("/");
  return { ok: true };
}
