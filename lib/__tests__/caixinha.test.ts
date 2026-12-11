import { describe, expect, test } from "vitest";
import { formatBRL, mesmoMes, parseValor, validarSolicitacao } from "@/lib/caixinha";

describe("parseValor", () => {
  test("aceita formatos brasileiros", () => {
    expect(parseValor("50")).toBe(50);
    expect(parseValor("50,00")).toBe(50);
    expect(parseValor("50,5")).toBe(50.5);
    expect(parseValor("1.234,56")).toBe(1234.56);
    expect(parseValor(" 12.5 ")).toBe(12.5);
  });
  test("rejeita inválidos", () => {
    for (const v of ["0", "-5", "", "abc", "1,2,3", "10,999"]) expect(parseValor(v)).toBeNull();
  });
});

test("formatBRL", () => {
  expect(formatBRL(1234.5).replace(/\s/g, " ")).toBe("R$ 1.234,50");
});

describe("validarSolicitacao", () => {
  const base = { caixinhaId: 1, valor: "50", motivo: "Material", nome: "Ana", email: "ana@x.com" };
  test("válido", () => expect(validarSolicitacao(base, 300)).toEqual({ ok: true, valor: 50 }));
  test("acima do saldo", () =>
    expect(validarSolicitacao({ ...base, valor: "301" }, 300)).toEqual({
      ok: false,
      erro: "Valor maior que o saldo disponível (R$ 300,00)",
    }));
  test("valor inválido", () => expect(validarSolicitacao({ ...base, valor: "0" }, 300).ok).toBe(false));
  test("e-mail inválido", () => expect(validarSolicitacao({ ...base, email: "ana" }, 300).ok).toBe(false));
  test("motivo vazio", () => expect(validarSolicitacao({ ...base, motivo: "  " }, 300).ok).toBe(false));
  test("nome vazio", () => expect(validarSolicitacao({ ...base, nome: "" }, 300).ok).toBe(false));
});

test("mesmoMes", () => {
  const hoje = new Date("2026-12-01T12:00:00");
  expect(mesmoMes("2026-11-30", hoje)).toBe(false);
  expect(mesmoMes("2026-12-01", hoje)).toBe(true);
  expect(mesmoMes("2025-12-15", hoje)).toBe(false);
});

test("caixinha sem saldo recusa qualquer retirada", () => {
  const d = { caixinhaId: 1, valor: "10", motivo: "m", nome: "n", email: "a@x.com" };
  expect(validarSolicitacao(d, 0)).toEqual({ ok: false, erro: "Esta caixinha está sem saldo disponível" });
  expect(validarSolicitacao(d, -5)).toEqual({ ok: false, erro: "Esta caixinha está sem saldo disponível" });
});
