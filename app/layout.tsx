import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import "./globals.css";
import { getPapel } from "@/lib/auth";
import { sair } from "./login/actions";

export const metadata: Metadata = { title: "Caixinha Financeiro" };

async function Cabecalho() {
  const papel = await getPapel();
  if (!papel) return null;
  return (
    <header className="border-b bg-white">
      <nav className="mx-auto flex max-w-5xl items-center gap-4 p-4 text-sm">
        <Link href="/" className="font-semibold">Caixinha Financeiro</Link>
        {papel === "mestre" && (
          <>
            <Link href="/mestre" className="hover:underline">Aprovações</Link>
            <Link href="/mestre/auditoria" className="hover:underline">Auditoria</Link>
          </>
        )}
        <span className="ml-auto text-slate-500">{papel === "mestre" ? "Mestre" : "Colaborador"}</span>
        <form action={sair}><button className="text-slate-600 hover:underline">Sair</button></form>
      </nav>
    </header>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        <Suspense fallback={<div className="h-[53px] border-b bg-white" />}>
          <Cabecalho />
        </Suspense>
        <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col">
          <Suspense fallback={<p className="p-6 text-slate-500">Carregando...</p>}>{children}</Suspense>
        </div>
      </body>
    </html>
  );
}
