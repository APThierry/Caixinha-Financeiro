import { montarRecibo, type GraphMessage } from "./graph";

export type Linha = {
  id: string;
  caixinha_id: number;
  valor: number;
  motivo: string;
  solicitante_nome: string;
  solicitante_email: string;
  data_ok: string;
  confirm_token?: string;
};

export type DepsAprovacao = {
  aprovar: (id: string, dataOk: string) => Promise<{ linha?: Linha | null; erro?: string }>;
  nomeCaixinha: (id: number) => Promise<string>;
  enviar: (msg: GraphMessage) => Promise<void>;
  marcarEnviado: (id: string) => Promise<void>;
  mestreEmail: string;
  appUrl?: string;
};

export type Resultado = { ok: boolean; msg: string };

export function dataValida(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

export async function enviarReciboDaLinha(l: Linha, deps: Omit<DepsAprovacao, "aprovar">): Promise<boolean> {
  try {
    const caixinha = await deps.nomeCaixinha(l.caixinha_id);
    const dados = { id: l.id, caixinha, valor: Number(l.valor), motivo: l.motivo, nome: l.solicitante_nome, email: l.solicitante_email, dataOk: l.data_ok };
    const link = l.confirm_token && deps.appUrl ? `${deps.appUrl}/confirmar/${l.confirm_token}` : undefined;
    // Solicitante: recibo com botão de confirmação. Mestre: cópia sem botão.
    await deps.enviar(montarRecibo({ ...dados, linkConfirmacao: link }, ""));
    if (deps.mestreEmail.trim()) {
      const copia = montarRecibo(dados, "");
      await deps.enviar({ ...copia, subject: `Cópia: ${copia.subject}`, toRecipients: [{ emailAddress: { address: deps.mestreEmail } }] });
    }
    await deps.marcarEnviado(l.id);
    return true;
  } catch (e) {
    console.error("Falha ao enviar recibo", l.id, e);
    return false;
  }
}

export async function processarAprovacao(id: string, dataOk: string, deps: DepsAprovacao): Promise<Resultado> {
  if (!dataValida(dataOk)) return { ok: false, msg: "Informe a data do OK" };
  const r = await deps.aprovar(id, dataOk);
  if (r.erro) {
    return {
      ok: false,
      msg: r.erro.includes("SALDO_INSUFICIENTE") ? "Saldo insuficiente na caixinha para o mês da data do OK" : "Erro ao aprovar",
    };
  }
  if (!r.linha) return { ok: false, msg: "Este pedido já foi processado" };
  const enviado = await enviarReciboDaLinha(r.linha, deps);
  return enviado
    ? { ok: true, msg: "Aprovado e recibo enviado" }
    : { ok: true, msg: "Aprovado, mas o e-mail falhou. Use “Reenviar recibo”." };
}
