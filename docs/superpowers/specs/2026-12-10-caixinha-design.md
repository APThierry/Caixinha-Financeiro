# Sistema Caixinha Financeiro — Design

## Por quê
Controlar retiradas de 4 caixinhas com aprovação de um responsável, recibo por e-mail e histórico auditável.

## Objetivos
- 4 caixinhas fixas: FPP, CEV, Condomínio, Empreendedor — R$ 300/mês cada, saldo volta ao valor cheio todo mês.
- Colaborador (login único compartilhado): escolhe a caixinha, vê o saldo, envia pedido (caixinha, valor, motivo, nome, e-mail).
- Mestre: vê pedidos pendentes, aprova informando a data do OK (ou recusa), e acessa a Auditoria.
- Ao aprovar: e-mail-recibo via Microsoft Graph para o Mestre e para o solicitante, com aviso de leitura (`isReadReceiptRequested`).
- Auditoria: lista de todas as solicitações com filtros (caixinha, mês, status) e exportação CSV.

## Não-objetivos (por enquanto)
- Valor mensal editável, saldo acumulado, link de confirmação no e-mail, múltiplos Mestres, anexos/comprovantes.

## Abordagens
1. **Next.js (Vercel) + Supabase Auth/DB + Graph em rota de servidor** — escolhida: segurança via RLS no banco, segredos só no servidor.
2. HTML + Supabase Edge Functions — menos peças, mas Graph/segurança mais trabalhosos.
3. Next.js com senha fixa em env — rápido, sem segurança no banco; inadequado para dinheiro.

## Desenho
- **Banco (Supabase):**
  - `caixinhas(id, nome, valor_mensal default 300)` — 4 linhas fixas.
  - `solicitacoes(id, caixinha_id, valor, motivo, solicitante_nome, solicitante_email, status [pendente|aprovada|recusada], data_ok (date, preenchida pelo Mestre), aprovado_em, email_enviado_em, created_at)`.
  - `perfis(user_id, papel [mestre|colaborador])`.
  - RLS: colaborador faz INSERT e lê saldo; só mestre faz UPDATE e lê tudo.
  - View de saldo: `valor_mensal − soma(aprovadas no mês corrente)`.
- **App:** telas Login → Seleção de caixinha → Saldo + formulário; para o Mestre: Pendentes (aprovar com data / recusar) e Auditoria.
- **E-mail:** rota `/api/aprovar` (server) valida que o usuário é mestre, atualiza status e envia via Graph `users/{REMETENTE}/sendMail` com client credentials.
- **Segredos:** `AZURE_TENANT_ID`, `AZURE_CLIENT_ID`, `AZURE_CLIENT_SECRET`, `MAIL_SENDER`, chaves Supabase — em `.env.local` e Vercel, nunca no git.

## Decisões minhas (podem ser corrigidas)
- Pedido acima do saldo disponível é bloqueado no formulário.
- O Mestre também pode **recusar** um pedido (registrado na auditoria).
- "Mês" = mês da `data_ok` da aprovação.

## Pendente do usuário
- E-mail da caixa remetente no Outlook e confirmação da permissão Graph `Mail.Send` (Application) com admin consent.
- Configurar o MCP do Supabase e autenticar (`claude /mcp`) para eu criar as tabelas.
- Trocar o CLIENT_SECRET do Azure (foi exposto no chat).
