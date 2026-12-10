import { expect, test, vi } from "vitest";
import { processarAprovacao, type Linha } from "@/lib/aprovacao";

const linha: Linha = {
  id: "1", caixinha_id: 1, valor: 50, motivo: "m", solicitante_nome: "Ana",
  solicitante_email: "ana@x.com", data_ok: "2026-12-10",
};
const deps = (over = {}) => ({
  aprovar: vi.fn().mockResolvedValue({ linha }),
  nomeCaixinha: vi.fn().mockResolvedValue("FPP"),
  enviar: vi.fn().mockResolvedValue(undefined),
  marcarEnviado: vi.fn().mockResolvedValue(undefined),
  mestreEmail: "m@x.com",
  ...over,
});

test("aprova, envia e marca", async () => {
  const d = deps();
  expect(await processarAprovacao("1", "2026-12-10", d)).toEqual({ ok: true, msg: "Aprovado e recibo enviado" });
  expect(d.enviar).toHaveBeenCalledOnce();
  expect(d.marcarEnviado).toHaveBeenCalledWith("1");
});

test("já processado: não envia e-mail", async () => {
  const d = deps({ aprovar: vi.fn().mockResolvedValue({ linha: null }) });
  expect(await processarAprovacao("1", "2026-12-10", d)).toEqual({ ok: false, msg: "Este pedido já foi processado" });
  expect(d.enviar).not.toHaveBeenCalled();
});

test("falha no e-mail mantém aprovação", async () => {
  const d = deps({ enviar: vi.fn().mockRejectedValue(new Error("403")) });
  expect(await processarAprovacao("1", "2026-12-10", d)).toEqual({
    ok: true, msg: "Aprovado, mas o e-mail falhou. Use “Reenviar recibo”.",
  });
  expect(d.marcarEnviado).not.toHaveBeenCalled();
});

test("data do OK obrigatória e válida", async () => {
  const d = deps();
  expect((await processarAprovacao("1", "", d)).ok).toBe(false);
  expect((await processarAprovacao("1", "2026-13-40", d)).ok).toBe(false);
  expect(d.aprovar).not.toHaveBeenCalled();
});

test("saldo insuficiente", async () => {
  const d = deps({ aprovar: vi.fn().mockResolvedValue({ erro: "SALDO_INSUFICIENTE" }) });
  expect(await processarAprovacao("1", "2026-12-10", d)).toEqual({
    ok: false, msg: "Saldo insuficiente na caixinha para o mês da data do OK",
  });
});
