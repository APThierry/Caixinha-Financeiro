import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";

export type Papel = "mestre" | "colaborador";

export async function getPapel(): Promise<Papel | null> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase.from("perfis").select("papel").eq("user_id", user.id).maybeSingle();
  return (data?.papel as Papel) ?? null;
}

export async function exigirMestre() {
  if ((await getPapel()) !== "mestre") redirect("/");
}
