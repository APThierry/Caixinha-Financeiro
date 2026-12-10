"use client";
import { useActionState } from "react";
import Link from "next/link";
import { criarSolicitacao, type Estado } from "./actions";

export function FormPedido({ caixinhaId, nome }: { caixinhaId: number; nome: string }) {
  const [estado, action, pending] = useActionState<Estado, FormData>(criarSolicitacao, null);
  if (estado?.ok) {
    return (
      <div className="space-y-4">
        <p className="ok">Pedido enviado. Ele aparece em Aguardando aprovação até o responsável aprovar.</p>
        <div className="flex gap-3"><a href={`/caixinha/${caixinhaId}`} className="btn-sec">Fazer outro pedido</a><Link href="/" className="btn">Ver pedidos aguardando</Link></div>
      </div>
    );
  }
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="caixinhaId" value={caixinhaId} />
      <label className="block">
        <span className="label">Caixinha</span>
        <input value={nome} readOnly className="input bg-papel" />
      </label>
      <label className="block">
        <span className="label">Valor a retirar (R$)</span>
        <input name="valor" inputMode="decimal" placeholder="0,00" required className="input" />
      </label>
      <label className="block">
        <span className="label">Motivo</span>
        <textarea name="motivo" required rows={3} className="input" />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="label">Quem está retirando</span>
          <input name="nome" required className="input" />
        </label>
        <label className="block">
          <span className="label">E-mail</span>
          <input name="email" type="email" required className="input" />
        </label>
      </div>
      {estado?.erro && <p className="erro">{estado.erro}</p>}
      <button disabled={pending} className="btn">{pending ? "Enviando..." : "Enviar pedido"}</button>
    </form>
  );
}
