import { describe, expect, test, vi } from "vitest";
import { enviarRecibo, montarRecibo } from "@/lib/graph";

const sol = {
  id: "abc", caixinha: "FPP", valor: 1234.5, motivo: "Compra <script>x</script>",
  nome: "Ana", email: "ana@x.com", dataOk: "2026-12-10",
};

describe("montarRecibo", () => {
  const msg = montarRecibo(sol, "mestre@x.com");
  test("destinatários e aviso de leitura", () => {
    expect(msg.toRecipients.map((r) => r.emailAddress.address)).toEqual(["ana@x.com", "mestre@x.com"]);
    expect(msg.isReadReceiptRequested).toBe(true);
    expect(msg.body.contentType).toBe("HTML");
  });
  test("assunto e corpo", () => {
    expect(msg.subject).toBe("Recibo de retirada – Caixinha FPP – R$ 1.234,50");
    expect(msg.body.content).toContain("R$ 1.234,50");
    expect(msg.body.content).toContain("10/12/2026");
    expect(msg.body.content).toContain("Ana");
    expect(msg.body.content).toContain("&lt;script&gt;");
    expect(msg.body.content).not.toContain("<script>");
  });
});

describe("enviarRecibo", () => {
  const env = { tenantId: "t", clientId: "c", clientSecret: "s", sender: "fin@x.com" };
  test("token depois sendMail", async () => {
    const f = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ access_token: "tok" }), { status: 200 }))
      .mockResolvedValueOnce(new Response(null, { status: 202 }));
    await enviarRecibo(montarRecibo(sol, "m@x.com"), env, f);
    expect(f).toHaveBeenCalledTimes(2);
    expect(f.mock.calls[0][0]).toBe("https://login.microsoftonline.com/t/oauth2/v2.0/token");
    expect(f.mock.calls[1][0]).toBe("https://graph.microsoft.com/v1.0/users/fin%40x.com/sendMail");
    expect(f.mock.calls[1][1].headers.Authorization).toBe("Bearer tok");
    const body = JSON.parse(f.mock.calls[1][1].body);
    expect(body.saveToSentItems).toBe(true);
    expect(body.message.isReadReceiptRequested).toBe(true);
  });
  test("sendMail falha → rejeita", async () => {
    const f = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ access_token: "tok" }), { status: 200 }))
      .mockResolvedValueOnce(new Response("forbidden", { status: 403 }));
    await expect(enviarRecibo(montarRecibo(sol, "m@x.com"), env, f)).rejects.toThrow(/403/);
  });
  test("token falha → rejeita", async () => {
    const f = vi.fn().mockResolvedValueOnce(new Response("bad", { status: 401 }));
    await expect(enviarRecibo(montarRecibo(sol, "m@x.com"), env, f)).rejects.toThrow(/401/);
  });
});

test("sem e-mail do mestre: envia só ao solicitante", () => {
  const msg = montarRecibo(sol, "");
  expect(msg.toRecipients.map((r) => r.emailAddress.address)).toEqual(["ana@x.com"]);
});

test("botão de confirmação de recebimento", () => {
  const msg = montarRecibo({ ...sol, linkConfirmacao: "https://app.test/confirmar/tok-1" }, "m@x.com");
  expect(msg.body.content).toContain('href="https://app.test/confirmar/tok-1"');
  expect(msg.body.content).toContain("Confirmo que recebi R$ 1.234,50");
});

test("comprovante de inserção", async () => {
  const { montarComprovanteInsercao } = await import("@/lib/graph");
  const msg = montarComprovanteInsercao({ ...sol, valor: 100 });
  expect(msg.subject).toBe("Comprovante de inserção – Caixinha FPP – R$ 100,00");
  expect(msg.toRecipients.map((r) => r.emailAddress.address)).toEqual(["ana@x.com"]);
  expect(msg.body.content).toContain("Inserido por");
  expect(msg.body.content).toContain("10/12/2026");
  expect(msg.body.content).toContain("&lt;script&gt;");
  expect(msg.body.content).not.toContain("/confirmar/");
});
