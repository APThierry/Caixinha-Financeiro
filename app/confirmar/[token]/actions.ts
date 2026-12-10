"use server";
import { createClient } from "@/lib/supabase/server";

export async function confirmar(_: string | null, form: FormData): Promise<string | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("confirmar_recebimento", { p_token: String(form.get("token")) });
  if (error || !data) return "erro";
  return String(data);
}
