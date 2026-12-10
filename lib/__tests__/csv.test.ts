import { expect, test } from "vitest";
import { paraCSV } from "@/lib/csv";

const base = {
  created_at: "2026-12-10T13:00:00Z", caixinha: "FPP", valor: 1234.5, motivo: 'Compra; "urgente"',
  solicitante_nome: "Ana", solicitante_email: "ana@x.com", status: "aprovada",
  data_ok: "2026-12-10", email_enviado_em: "2026-12-10T13:05:00Z", confirmado_em: "2026-12-10T14:00:00Z",
};

test("cabeçalho, BOM e escape", () => {
  const csv = paraCSV([base]);
  expect(csv.startsWith("﻿")).toBe(true);
  const [cab, l1] = csv.slice(1).split("\r\n");
  expect(cab).toBe("Data pedido;Caixinha;Valor;Motivo;Solicitante;E-mail;Status;Data OK;E-mail enviado;Recebimento confirmado");
  expect(l1).toBe('10/12/2026 10:00;FPP;1234,50;"Compra; ""urgente""";Ana;ana@x.com;aprovada;10/12/2026;10/12/2026 10:05;10/12/2026 11:00');
});

test("campos vazios", () => {
  const l = paraCSV([{ ...base, status: "pendente", data_ok: null, email_enviado_em: null, confirmado_em: null }]).split("\r\n")[1];
  expect(l.endsWith(";pendente;;;")).toBe(true);
});
