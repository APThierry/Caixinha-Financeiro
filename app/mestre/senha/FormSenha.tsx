"use client";
import { useActionState } from "react";
import { trocarSenha, type EstadoSenha } from "./actions";

export function FormSenha() {
  const [r, action, pending] = useActionState<EstadoSenha, FormData>(trocarSenha, null);
  return (
    <form action={action} className="card max-w-md space-y-4">
      <label className="block">
        <span className="label">Senha atual</span>
        <input name="atual" type="password" required autoComplete="current-password" className="input" />
      </label>
      <label className="block">
        <span className="label">Nova senha (mínimo 8 caracteres)</span>
        <input name="nova" type="password" required minLength={8} autoComplete="new-password" className="input" />
      </label>
      <label className="block">
        <span className="label">Repita a nova senha</span>
        <input name="confirmacao" type="password" required minLength={8} autoComplete="new-password" className="input" />
      </label>
      {r && <p className={r.ok ? "ok" : "erro"}>{r.msg}</p>}
      <button disabled={pending} className="btn">{pending ? "Salvando..." : "Trocar senha"}</button>
    </form>
  );
}
