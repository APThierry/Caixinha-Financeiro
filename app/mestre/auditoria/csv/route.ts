import { getPapel } from "@/lib/auth";
import { buscarAuditoria, lerFiltros } from "@/lib/auditoria";
import { paraCSV } from "@/lib/csv";

export async function GET(req: Request) {
  if ((await getPapel()) !== "mestre") return new Response("Acesso negado", { status: 403 });
  const linhas = await buscarAuditoria(lerFiltros(new URL(req.url).searchParams));
  return new Response(paraCSV(linhas), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="auditoria-caixinha.csv"`,
    },
  });
}
