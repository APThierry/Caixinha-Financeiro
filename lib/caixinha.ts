export type DadosSolicitacao = {
  caixinhaId: number;
  valor: string;
  motivo: string;
  nome: string;
  email: string;
};

export type ResultadoValidacao = { ok: true; valor: number } | { ok: false; erro: string };

const BRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

/** Converte "1.234,56" / "50,5" / "12.5" em número; null se inválido ou <= 0. */
export function parseValor(input: string): number | null {
  let s = (input ?? "").trim();
  if (!s) return null;
  if (s.includes(",")) {
    // formato brasileiro: pontos são milhar, vírgula é decimal
    if (!/^\d{1,3}(\.\d{3})*(,\d{1,2})?$|^\d+(,\d{1,2})?$/.test(s)) return null;
    s = s.replace(/\./g, "").replace(",", ".");
  } else if (!/^\d+(\.\d{1,2})?$/.test(s)) {
    return null;
  }
  const n = Math.round(Number(s) * 100) / 100;
  return Number.isFinite(n) && n > 0 ? n : null;
}

export function formatBRL(v: number): string {
  return BRL.format(v).replace(/ /g, " ");
}

export function validarSolicitacao(d: DadosSolicitacao, disponivel: number): ResultadoValidacao {
  if (disponivel <= 0) return { ok: false, erro: "Esta caixinha está sem saldo disponível" };
  const valor = parseValor(d.valor);
  if (valor === null) return { ok: false, erro: "Informe um valor válido maior que zero" };
  if (!d.motivo?.trim()) return { ok: false, erro: "Informe o motivo da retirada" };
  if (!d.nome?.trim()) return { ok: false, erro: "Informe quem está retirando" };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email?.trim() ?? "")) return { ok: false, erro: "Informe um e-mail válido" };
  if (valor > disponivel) return { ok: false, erro: `Valor maior que o saldo disponível (${formatBRL(disponivel)})` };
  return { ok: true, valor };
}

/** true se dataOk (YYYY-MM-DD) cai no mesmo mês/ano de `hoje`. */
export function mesmoMes(dataOk: string, hoje: Date): boolean {
  const [ano, mes] = dataOk.split("-").map(Number);
  return ano === hoje.getFullYear() && mes === hoje.getMonth() + 1;
}

export function dataValida(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

/** Inserção pelo mestre: mesmas regras de campos, sem limite de saldo; data (YYYY-MM-DD) até hoje. */
export function validarInsercao(d: DadosSolicitacao, data: string, hoje: string): ResultadoValidacao {
  if (!dataValida(data)) return { ok: false, erro: "Informe a data da inserção" };
  if (data > hoje) return { ok: false, erro: "A data da inserção não pode ser futura" };
  return validarSolicitacao(d, Number.POSITIVE_INFINITY);
}
