import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Manrope } from "next/font/google";
import "./globals.css";
import { getSessao } from "@/lib/auth";
import { sair } from "./login/actions";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" });

export const metadata: Metadata = { title: "Caixinha Financeiro" };

async function Cabecalho() {
  const s = await getSessao();
  if (!s) return null;
  return (
    <>
      <header className="border-b-4 border-salvia bg-tinta text-white">
        <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-6 py-4">
          <Link href="/" className="text-lg font-extrabold tracking-tight">Caixinha Monte Carmo</Link>
          {s.papel === "mestre" && (
            <>
              <Link href="/mestre" className="text-sm text-white/80 hover:text-white">Aprovar pedidos</Link>
              <Link href="/mestre/inserir" className="text-sm text-white/80 hover:text-white">Inserir valor</Link>
              <Link href="/mestre/valores" className="text-sm text-white/80 hover:text-white">Valores</Link>
              <Link href="/mestre/auditoria" className="text-sm text-white/80 hover:text-white">Auditoria</Link>
              <Link href="/mestre/senha" className="text-sm text-white/80 hover:text-white">Trocar senha</Link>
            </>
          )}
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-sm text-white/70 sm:inline">
              {s.papel === "mestre" ? "Mestre" : s.papel === "colaborador" ? "Colaborador" : "Sem papel"} ({s.email})
            </span>
            <form action={sair}>
              <button className="rounded-lg border border-white/30 px-3 py-1.5 text-sm font-semibold hover:bg-white/10">Sair</button>
            </form>
          </div>
        </nav>
      </header>
      {!s.papel && (
        <div className="mx-auto mt-4 w-full max-w-5xl px-6">
          <p className="aviso">
            Este usuário ainda não tem papel definido (mestre ou colaborador). Sem isso, os pedidos para aprovar não aparecem.
            Cadastre o papel na tabela <b>perfis</b> do Supabase (veja o README).
          </p>
        </div>
      )}
    </>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${manrope.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-papel text-tinta">
        <Suspense fallback={<div className="h-[60px] bg-tinta" />}>
          <Cabecalho />
        </Suspense>
        <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col">
          <Suspense fallback={<p className="p-6 text-tinta-suave">Carregando...</p>}>{children}</Suspense>
        </div>
      </body>
    </html>
  );
}
