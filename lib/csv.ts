export type LinhaAuditoria = {
  created_at: string;
  tipo: string;
  caixinha: string;
  valor: number;
  motivo: string;
  solicitante_nome: string;
  solicitante_email: string;
  status: string;
  data_ok: string | null;
  email_enviado_em: string | null;
  confirmado_em: string | null;
};

const TZ = "America/Sao_Paulo";

export function dataHoraBR(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleString("pt-BR", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }).replace(",", "");
}

export const dataBR = (d: string | null) => (d ? d.split("-").reverse().join("/") : "");

const campo = (v: string) => (/[;"\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

export function paraCSV(linhas: LinhaAuditoria[]): string {
  const cab = ["Data pedido", "Tipo", "Caixinha", "Valor", "Motivo", "Solicitante", "E-mail", "Status", "Data OK", "E-mail enviado", "Recebimento confirmado"];
  const corpo = linhas.map((l) =>
    [
      dataHoraBR(l.created_at),
      l.tipo === "insercao" ? "Inserção" : "Retirada",
      l.caixinha,
      Number(l.valor).toFixed(2).replace(".", ","),
      l.motivo,
      l.solicitante_nome,
      l.solicitante_email,
      l.status,
      dataBR(l.data_ok),
      dataHoraBR(l.email_enviado_em),
      dataHoraBR(l.confirmado_em),
    ].map(campo).join(";"),
  );
  return "﻿" + [cab.join(";"), ...corpo].join("\r\n");
}
