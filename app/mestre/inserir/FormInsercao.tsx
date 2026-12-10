"use client";
import { useActionState } from "react";
import Link from "next/link";
import { inserirValor, type EstadoInsercao } from "./actions";

type Opcao = { id: number; nome: string };

export function FormInsercao({ caixinhas, email, hoje }: { caixinhas: Opcao[]; email: string; hoje: string }) {
  const [r, action, pending] = useActionState<EstadoInsercao, FormData>(inserirValor, null);
  if (r?.ok) {
    return (
      <div className="card max-w-xl space-y-4">
        <p className="ok">{r.msg}</p>
        <div className="flex gap-3">
          <button type="button" onClick={() => location.reload()} className="btn-sec">Inserir outro valor</button>
          <Link href="/" className="btn">Ver caixinhas</Link>
        </div>
      </div>
    );
  }
  return (
    <form action={action} className="card max-w-xl space-y-4">
      <label className="block">
        <span className="label">Caixinha</span>
        <select name="caixinhaId" required className="input" defaultValue="">
          <option value="" disabled>Escolha a caixinha</option>
          {caixinhas.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
        </select>
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="label">Valor a inserir (R$)</span>
          <input name="valor" inputMode="decimal" placeholder="0,00" required className="input" />
        </label>
        <label className="block">
          <span className="label">Data da inserção</span>
          <input name="data" type="date" required max={hoje} defaultValue={hoje} className="input" />
        </label>
      </div>
      <label className="block">
        <span className="label">Motivo</span>
        <textarea name="motivo" required rows={3} className="input" />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="label">Quem está inserindo</span>
          <input name="nome" required className="input" />
        </label>
        <label className="block">
          <span className="label">E-mail</span>
          <input name="email" type="email" required defaultValue={email} className="input" />
        </label>
      </div>
      {r && !r.ok && <p className="erro">{r.msg}</p>}
      <button disabled={pending} className="btn-verde">{pending ? "Inserindo..." : "Inserir valor"}</button>
    </form>
  );
}
