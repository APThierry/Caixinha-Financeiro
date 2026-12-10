# Caixinha Financeiro

Controle de retiradas de 4 caixinhas (FPP, CEV, Condomínio, Empreendedor — R$ 300/mês cada) com aprovação do Mestre, recibo por e-mail (Outlook / Microsoft Graph, com aviso de leitura) e auditoria.

Stack: Next.js 16 (Vercel) + Supabase (Auth + Postgres com RLS).

## 1. Banco (Supabase)

1. No painel do Supabase → **SQL Editor**, rode em ordem `0001_init.sql`, `0002_pendentes.sql`, `0003_grants.sql`, `0004_confirmacao.sql`, `0005_insercoes.sql` e `0006_valor_mensal.sql` (pasta `supabase/migrations`).
2. **Authentication → Users → Add user**: crie 2 usuários com senha (ex.: `mestre@empresa.com` e `colaboradores@empresa.com`), marcando *Auto Confirm*.
3. No SQL Editor, rode (trocando os e-mails):
   ```sql
   insert into public.perfis (user_id, papel) select id, 'mestre' from auth.users where email = 'mestre@empresa.com';
   insert into public.perfis (user_id, papel) select id, 'colaborador' from auth.users where email = 'colaboradores@empresa.com';
   ```
4. Em **Authentication → Providers → Email**, desative cadastro público (*Allow new users to sign up*).

## 2. Azure (envio de e-mail)

No App Registration: **API permissions → Microsoft Graph → Application → Mail.Send** e clique em **Grant admin consent**. A caixa `MAIL_SENDER` precisa ser uma caixa real do Exchange/Outlook do tenant.

## 3. Variáveis de ambiente

Copie `.env.example` para `.env.local` (local) e cadastre as mesmas na Vercel (Settings → Environment Variables):

| Variável | O que é |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | chave *anon/publishable* (Settings → API) |
| `AZURE_TENANT_ID` / `AZURE_CLIENT_ID` / `AZURE_CLIENT_SECRET` | App Registration |
| `MAIL_SENDER` | caixa que envia os recibos |
| `MESTRE_EMAIL` | e-mail do Mestre que recebe cópia do recibo |
| `APP_URL` | (opcional) endereço do site usado no link de confirmação; na Vercel é detectado sozinho |

## 4. Rodar

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # testes das regras
```

## 5. Deploy

Importe o repositório na Vercel, cadastre as variáveis e faça o deploy.

## Regras

- Saldo do mês = R$ 300 − retiradas **aprovadas** cuja *Data do OK* está no mês atual. Volta ao valor cheio todo mês.
- Pedido acima do saldo é bloqueado (no app e no banco).
- Aprovação é atômica: duplo clique não aprova nem envia e-mail duas vezes.
- Se o e-mail falhar, a aprovação vale e aparece "Reenviar recibo" na tela do Mestre.
