"use server";
import { createClient } from "@/lib/supabase/server";
import { getSessao } from "@/lib/auth";
import { validarNovaSenha } from "@/lib/senha";

export type EstadoSenha = { ok: boolean; msg: string } | null;

export async function trocarSenha(_: EstadoSenha, form: FormData): Promise<EstadoSenha> {
  const sessao = await getSessao();
  if (sessao?.papel !== "mestre") return { ok: false, msg: "Acesso negado" };
  const atual = String(form.get("atual") ?? "");
  const nova = String(form.get("nova") ?? "");
  const erro = validarNovaSenha(atual, nova, String(form.get("confirmacao") ?? ""));
  if (erro) return { ok: false, msg: erro };

  const supabase = await createClient();
  const { error: errAtual } = await supabase.auth.signInWithPassword({ email: sessao.email, password: atual });
  if (errAtual) return { ok: false, msg: "Senha atual incorreta" };

  const { error } = await supabase.auth.updateUser({ password: nova });
  if (error) return { ok: false, msg: `Não foi possível trocar a senha: ${error.message}` };
  return { ok: true, msg: "Senha alterada. Use a nova senha no próximo login." };
}
