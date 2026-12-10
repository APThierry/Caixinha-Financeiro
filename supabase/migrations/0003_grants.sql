-- Projetos novos do Supabase não concedem acesso automático às tabelas para a API.
-- Sem isto o app não lê o papel do usuário (aparece "Sem papel") e o mestre não vê pedidos.
-- O RLS continua valendo: colaborador só lê o próprio perfil; só o mestre lê/altera solicitações.
grant usage on schema public to authenticated;
grant select on public.caixinhas to authenticated;
grant select on public.perfis to authenticated;
grant select, update on public.solicitacoes to authenticated;
