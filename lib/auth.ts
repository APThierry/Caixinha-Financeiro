import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";

export type Papel = "mestre" | "colaborador";
export type Sessao = { email: string; papel: Papel | null } | null;

export const getSessao = cache(async (): Promise<Sessao> => {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data, error } = await supabase.from("perfis").select("papel").eq("user_id", user.id).maybeSingle();
  if (error) console.error("Erro ao ler perfil:", error.message);
  return { email: user.email ?? "", papel: (data?.papel as Papel) ?? null };
});

export async function getPapel(): Promise<Papel | null> {
  return (await getSessao())?.papel ?? null;
}

export async function exigirMestre() {
  if ((await getPapel()) !== "mestre") redirect("/");
}
