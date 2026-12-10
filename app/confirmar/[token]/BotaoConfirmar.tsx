"use client";
import { useActionState } from "react";
import { confirmar } from "./actions";

const quando = (s: string) => new Date(s).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" });

export function BotaoConfirmar({ token, valor }: { token: string; valor: string }) {
  const [r, action, pending] = useActionState(confirmar, null);
  if (r && r !== "erro") return <p className="ok">Recebimento confirmado em {quando(r)}. Obrigado!</p>;
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="token" value={token} />
      <button disabled={pending} className="btn-verde w-full">{pending ? "Confirmando..." : `Confirmo que recebi ${valor}`}</button>
      {r === "erro" && <p className="erro">Não foi possível confirmar. Tente de novo ou fale com o financeiro.</p>}
    </form>
  );
}
