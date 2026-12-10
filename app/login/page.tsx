"use client";
import { useActionState } from "react";
import { entrar } from "./actions";

export default function LoginPage() {
  const [erro, action, pending] = useActionState(entrar, null);
  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <h1 className="titulo">Caixinha</h1>
        <p className="mb-6 mt-1 text-tinta-suave">Entre para pedir ou aprovar retiradas.</p>
        <form action={action} className="card space-y-4">
          <label className="block">
            <span className="label">E-mail</span>
            <input name="email" type="email" required className="input" autoComplete="username" />
          </label>
          <label className="block">
            <span className="label">Senha</span>
            <input name="senha" type="password" required className="input" autoComplete="current-password" />
          </label>
          {erro && <p className="erro">{erro}</p>}
          <button disabled={pending} className="btn w-full">{pending ? "Entrando..." : "Entrar"}</button>
        </form>
      </div>
    </main>
  );
}
