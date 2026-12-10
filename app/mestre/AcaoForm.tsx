"use client";
import { useActionState } from "react";
import type { Resultado } from "@/lib/aprovacao";

type Acao = (s: Resultado | null, f: FormData) => Promise<Resultado>;

export function AprovarRecusar({ id, aprovar, recusar }: { id: string; aprovar: Acao; recusar: Acao }) {
  const [rA, actA, pA] = useActionState(aprovar, null);
  const [rR, actR, pR] = useActionState(recusar, null);
  const r = rA ?? rR;
  const hoje = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-end gap-2">
        <form action={actA} className="flex items-end gap-2">
          <input type="hidden" name="id" value={id} />
          <label>
            <span className="label">Data do OK</span>
            <input type="date" name="dataOk" required defaultValue={hoje} className="input" />
          </label>
          <button disabled={pA || pR} className="btn-verde">{pA ? "Aprovando..." : "Aprovar"}</button>
        </form>
        <form action={actR}>
          <input type="hidden" name="id" value={id} />
          <button disabled={pA || pR} className="btn-sec">Recusar</button>
        </form>
      </div>
      {r && <p className={r.ok ? "ok" : "erro"}>{r.msg}</p>}
    </div>
  );
}

export function Reenviar({ id, acao }: { id: string; acao: Acao }) {
  const [r, act, p] = useActionState(acao, null);
  return (
    <form action={act} className="flex items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <button disabled={p} className="btn-sec">{p ? "Enviando..." : "Reenviar recibo"}</button>
      {r && <span className={r.ok ? "text-dinheiro text-sm" : "text-recusa text-sm"}>{r.msg}</span>}
    </form>
  );
}
