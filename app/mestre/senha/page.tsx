import { exigirMestre } from "@/lib/auth";
import { FormSenha } from "./FormSenha";

export default async function SenhaPage() {
  await exigirMestre();
  return (
    <main className="space-y-5 px-6 py-8">
      <h1 className="titulo">Trocar senha</h1>
      <FormSenha />
    </main>
  );
}
