import { expect, test } from "vitest";
import { validarNovaSenha } from "@/lib/senha";

test("regras da nova senha", () => {
  expect(validarNovaSenha("atual123", "curta", "curta")).toBe("A nova senha precisa ter pelo menos 8 caracteres");
  expect(validarNovaSenha("atual123", "novaSenha1", "outra")).toBe("A confirmação não é igual à nova senha");
  expect(validarNovaSenha("mesma1234", "mesma1234", "mesma1234")).toBe("A nova senha precisa ser diferente da atual");
  expect(validarNovaSenha("", "novaSenha1", "novaSenha1")).toBe("Informe a senha atual");
  expect(validarNovaSenha("atual123", "novaSenha1", "novaSenha1")).toBeNull();
});
