import { formatBRL } from "@/lib/caixinha";

export function ValorPendente({ valor, className = "" }: { valor: number; className?: string }) {
  if (valor <= 0) return null;
  return <div className={`text-sm font-semibold text-espera ${className}`}>(− {formatBRL(valor)} aguardando aprovação)</div>;
}
