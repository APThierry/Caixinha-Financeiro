import { expect, test } from "vitest";
import { validarInsercao } from "@/lib/caixinha";

const base = { caixinhaId: 1, valor: "100,00", motivo: "Reforço", nome: "Harley", email: "h@x.com" };

test("inserção válida sem limite de saldo", () => {
  expect(validarInsercao({ ...base, valor: "5.000,00" }, "2026-12-10", "2026-12-10")).toEqual({ ok: true, valor: 5000 });
});
test("data obrigatória, válida e não futura", () => {
  expect(validarInsercao(base, "", "2026-12-10")).toEqual({ ok: false, erro: "Informe a data da inserção" });
  expect(validarInsercao(base, "2026-02-30", "2026-12-10")).toEqual({ ok: false, erro: "Informe a data da inserção" });
  expect(validarInsercao(base, "2026-12-11", "2026-12-10")).toEqual({ ok: false, erro: "A data da inserção não pode ser futura" });
});
test("mesmas regras de campos da retirada", () => {
  expect(validarInsercao({ ...base, valor: "0" }, "2026-12-10", "2026-12-10").ok).toBe(false);
  expect(validarInsercao({ ...base, motivo: "" }, "2026-12-10", "2026-12-10").ok).toBe(false);
});
