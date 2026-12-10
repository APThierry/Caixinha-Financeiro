-- Lista de pedidos aguardando aprovação, visível a qualquer usuário logado (colaborador e mestre).
create or replace function public.pedidos_pendentes()
returns table (id uuid, caixinha text, valor numeric, motivo text, solicitante_nome text, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select s.id, c.nome, s.valor, s.motivo, s.solicitante_nome, s.created_at
  from public.solicitacoes s join public.caixinhas c on c.id = s.caixinha_id
  where s.status = 'pendente' and auth.uid() is not null
  order by s.created_at;
$$;
revoke all on function public.pedidos_pendentes() from public, anon;
grant execute on function public.pedidos_pendentes() to authenticated;

-- Diagnóstico: usuários sem papel (sem papel o mestre não vê pedidos)
-- select u.email, p.papel from auth.users u left join public.perfis p on p.user_id = u.id;
