"use client";
import { useActionState, useEffect, useRef } from "react";
import type { Resultado } from "@/lib/aprovacao";

type Acao = (s: Resultado | null, f: FormData) => Promise<Resultado>;

export function AprovarRecusar({ id, resumo, aprovar, recusar }: { id: string; resumo: string; aprovar: Acao; recusar: Acao }) {
  const [rA, actA, pA] = useActionState(aprovar, null);
  const [rR, actR, pR] = useActionState(recusar, null);
  const dlg = useRef<HTMLDialogElement>(null);
  const r = rA ?? rR;
  const hoje = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });

  useEffect(() => {
    if (rA) dlg.current?.close();
  }, [rA]);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={pA || pR} onClick={() => dlg.current?.showModal()} className="btn-verde">
          Aprovar
        </button>
        <form action={actR} onSubmit={(e) => { if (!confirm(`Recusar o pedido?
${resumo}`)) e.preventDefault(); }}>
          <input type="hidden" name="id" value={id} />
          <button disabled={pA || pR} className="btn-sec">{pR ? "Recusando..." : "Recusar"}</button>
        </form>
      </div>
      {r && <p className={r.ok ? "ok" : "erro"}>{r.msg}</p>}

      <dialog
        ref={dlg}
        className="m-auto w-[min(92vw,28rem)] rounded-2xl border border-linha p-0 text-tinta shadow-xl backdrop:bg-tinta/40"
      >
        <form action={actA} className="space-y-5 p-6">
          <input type="hidden" name="id" value={id} />
          <div>
            <h3 className="text-xl font-bold">Aprovar retirada</h3>
            <p className="mt-1 text-tinta-suave">{resumo}</p>
          </div>
          <label className="block">
            <span className="label">Data do OK</span>
            <input type="date" name="dataOk" required max={hoje} className="input" autoFocus />
          </label>
          <p className="text-sm text-tinta-suave">Ao aprovar, o recibo é enviado por e-mail para você e para quem pediu.</p>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => dlg.current?.close()} className="btn-sec">Cancelar</button>
            <button disabled={pA} className="btn-verde">{pA ? "Aprovando..." : "Aprovar e enviar recibo"}</button>
          </div>
        </form>
      </dialog>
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
