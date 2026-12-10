"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getPapel } from "@/lib/auth";
import { enviarRecibo, graphConfigFromEnv } from "@/lib/graph";
import { enviarReciboDaLinha, processarAprovacao, type DepsAprovacao, type Linha, type Resultado } from "@/lib/aprovacao";

async function deps(): Promise<DepsAprovacao> {
  const supabase = await createClient();
  return {
    aprovar: async (id, dataOk) => {
      const { data, error } = await supabase.rpc("aprovar_solicitacao", { p_id: id, p_data_ok: dataOk });
      if (error) return { erro: error.message };
      return { linha: (data as Linha[])?.[0] ?? null };
    },
    nomeCaixinha: async (id) => {
      const { data } = await supabase.from("caixinhas").select("nome").eq("id", id).single();
      return data?.nome ?? String(id);
    },
    enviar: (msg) => enviarRecibo(msg, graphConfigFromEnv()),
    marcarEnviado: async (id) => {
      const { error } = await supabase.from("solicitacoes").update({ email_enviado_em: new Date().toISOString() }).eq("id", id);
      if (error) throw new Error(error.message);
    },
    mestreEmail: process.env.MESTRE_EMAIL ?? "",
    appUrl:
      process.env.APP_URL ??
      (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
  };
}

const negado: Resultado = { ok: false, msg: "Acesso negado" };

export async function aprovar(_: Resultado | null, form: FormData): Promise<Resultado> {
  if ((await getPapel()) !== "mestre") return negado;
  const r = await processarAprovacao(String(form.get("id")), String(form.get("dataOk") ?? ""), await deps());
  revalidatePath("/mestre");
  return r;
}

export async function recusar(_: Resultado | null, form: FormData): Promise<Resultado> {
  if ((await getPapel()) !== "mestre") return negado;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("solicitacoes")
    .update({ status: "recusada" })
    .eq("id", String(form.get("id")))
    .eq("status", "pendente")
    .select("id");
  revalidatePath("/mestre");
  if (error) return { ok: false, msg: "Erro ao recusar" };
  return data?.length ? { ok: true, msg: "Pedido recusado" } : { ok: false, msg: "Este pedido já foi processado" };
}

export async function reenviarRecibo(_: Resultado | null, form: FormData): Promise<Resultado> {
  if ((await getPapel()) !== "mestre") return negado;
  const supabase = await createClient();
  const { data } = await supabase
    .from("solicitacoes")
    .select("*")
    .eq("id", String(form.get("id")))
    .eq("status", "aprovada")
    .eq("tipo", "retirada")
    .maybeSingle();
  if (!data) return { ok: false, msg: "Pedido não encontrado" };
  const ok = await enviarReciboDaLinha(data as Linha, await deps());
  revalidatePath("/mestre");
  return ok ? { ok: true, msg: "Recibo reenviado" } : { ok: false, msg: "O e-mail falhou novamente" };
}
