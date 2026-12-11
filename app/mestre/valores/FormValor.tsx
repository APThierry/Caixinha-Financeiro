"use client";
import { useActionState } from "react";
import { definirValor, type EstadoValor } from "./actions";

export function FormValor({ id, nome, atual }: { id: number; nome: string; atual: string }) {
  const [r, action, pending] = useActionState<EstadoValor, FormData>(definirValor, null);
  return (
    <form action={action} className="space-y-3 rounded-xl border border-linha p-4">
      <input type="hidden" name="id" value={id} />
      <label className="block">
        <span className="label">{nome} — valor por mês (R$)</span>
        <input name="valor" inputMode="decimal" required defaultValue={atual} className="input" />
      </label>
      <div className="flex items-center gap-3">
        <button disabled={pending} className="btn">{pending ? "Salvando..." : "Salvar"}</button>
        {r && <span className={r.ok ? "text-sm text-dinheiro" : "text-sm text-recusa"}>{r.msg}</span>}
      </div>
    </form>
  );
}
