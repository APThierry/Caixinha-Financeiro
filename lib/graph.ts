import { formatBRL } from "./caixinha";

export type DadosRecibo = {
  id: string;
  caixinha: string;
  valor: number;
  motivo: string;
  nome: string;
  email: string;
  dataOk: string; // YYYY-MM-DD
  linkConfirmacao?: string;
};

export type GraphMessage = {
  subject: string;
  body: { contentType: "HTML"; content: string };
  toRecipients: { emailAddress: { address: string } }[];
  isReadReceiptRequested: boolean;
};

export type GraphConfig = { tenantId: string; clientId: string; clientSecret: string; sender: string };

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const dataBR = (iso: string) => iso.split("-").reverse().join("/");

export function montarRecibo(s: DadosRecibo, mestreEmail: string): GraphMessage {
  const valor = formatBRL(s.valor);
  const linha = (k: string, v: string) =>
    `<tr><td style="padding:6px 12px;color:#555">${k}</td><td style="padding:6px 12px"><b>${v}</b></td></tr>`;
  const content = `
<div style="font-family:Segoe UI,Arial,sans-serif;font-size:14px;color:#222">
  <h2 style="margin:0 0 12px">Recibo de retirada</h2>
  <p>A retirada abaixo foi <b>aprovada</b>.</p>
  <table style="border-collapse:collapse;border:1px solid #ddd">
    ${linha("Caixinha", esc(s.caixinha))}
    ${linha("Valor", valor)}
    ${linha("Motivo", esc(s.motivo))}
    ${linha("Retirado por", esc(s.nome))}
    ${linha("E-mail", esc(s.email))}
    ${linha("Data do OK", dataBR(s.dataOk))}
    ${linha("Nº do pedido", esc(s.id))}
  </table>
  ${s.linkConfirmacao ? `<p style="margin:20px 0 8px">Para registrar que você recebeu o valor, clique no botão:</p>
  <p><a href="${esc(s.linkConfirmacao)}" style="display:inline-block;background:#377502;color:#fff;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:10px">Confirmo que recebi ${valor}</a></p>` : ""}
</div>`;
  return {
    subject: `Recibo de retirada – Caixinha ${s.caixinha} – ${valor}`,
    body: { contentType: "HTML", content },
    toRecipients: [s.email, mestreEmail].filter((a) => a.trim()).map((address) => ({ emailAddress: { address } })),
    isReadReceiptRequested: true,
  };
}

export function montarComprovanteInsercao(s: DadosRecibo): GraphMessage {
  const valor = formatBRL(s.valor);
  const linha = (k: string, v: string) =>
    `<tr><td style="padding:6px 12px;color:#555">${k}</td><td style="padding:6px 12px"><b>${v}</b></td></tr>`;
  const content = `
<div style="font-family:Segoe UI,Arial,sans-serif;font-size:14px;color:#222">
  <h2 style="margin:0 0 12px">Comprovante de inserção</h2>
  <p>O valor abaixo foi <b>inserido</b> na caixinha.</p>
  <table style="border-collapse:collapse;border:1px solid #ddd">
    ${linha("Caixinha", esc(s.caixinha))}
    ${linha("Valor inserido", valor)}
    ${linha("Motivo", esc(s.motivo))}
    ${linha("Inserido por", esc(s.nome))}
    ${linha("Data da inserção", dataBR(s.dataOk))}
    ${linha("Nº do registro", esc(s.id))}
  </table>
</div>`;
  return {
    subject: `Comprovante de inserção – Caixinha ${s.caixinha} – ${valor}`,
    body: { contentType: "HTML", content },
    toRecipients: [{ emailAddress: { address: s.email } }],
    isReadReceiptRequested: false,
  };
}

export function graphConfigFromEnv(): GraphConfig {
  const { AZURE_TENANT_ID, AZURE_CLIENT_ID, AZURE_CLIENT_SECRET, MAIL_SENDER } = process.env;
  if (!AZURE_TENANT_ID || !AZURE_CLIENT_ID || !AZURE_CLIENT_SECRET || !MAIL_SENDER) {
    throw new Error("Variáveis do Azure/MAIL_SENDER não configuradas");
  }
  return { tenantId: AZURE_TENANT_ID, clientId: AZURE_CLIENT_ID, clientSecret: AZURE_CLIENT_SECRET, sender: MAIL_SENDER };
}

export async function enviarRecibo(msg: GraphMessage, cfg: GraphConfig, fetchImpl: typeof fetch = fetch): Promise<void> {
  const tokenRes = await fetchImpl(`https://login.microsoftonline.com/${cfg.tenantId}/oauth2/v2.0/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: cfg.clientId,
      client_secret: cfg.clientSecret,
      scope: "https://graph.microsoft.com/.default",
    }).toString(),
  });
  if (!tokenRes.ok) throw new Error(`Falha ao obter token do Azure (${tokenRes.status})`);
  const { access_token } = (await tokenRes.json()) as { access_token: string };

  const res = await fetchImpl(`https://graph.microsoft.com/v1.0/users/${encodeURIComponent(cfg.sender)}/sendMail`, {
    method: "POST",
    headers: { Authorization: `Bearer ${access_token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ message: msg, saveToSentItems: true }),
  });
  if (res.status !== 202) throw new Error(`Falha ao enviar e-mail (${res.status}): ${await res.text()}`);
}
