-- Confirmação de recebimento por link no e-mail do recibo.
alter table public.solicitacoes
  add column if not exists confirm_token uuid not null default gen_random_uuid(),
  add column if not exists confirmado_em timestamptz;
create unique index if not exists solicitacoes_confirm_token_idx on public.solicitacoes (confirm_token);

-- Dados do recibo para a página pública de confirmação (só com o token secreto).
create or replace function public.ver_recibo(p_token uuid)
returns table (caixinha text, valor numeric, motivo text, solicitante_nome text, data_ok date, confirmado_em timestamptz)
language sql stable security definer set search_path = public as $$
  select c.nome, s.valor, s.motivo, s.solicitante_nome, s.data_ok, s.confirmado_em
  from public.solicitacoes s join public.caixinhas c on c.id = s.caixinha_id
  where s.confirm_token = p_token and s.status = 'aprovada';
$$;

-- Registra a confirmação (só a primeira vale). Retorna a data da confirmação, ou null se token inválido.
create or replace function public.confirmar_recebimento(p_token uuid)
returns timestamptz language plpgsql security definer set search_path = public as $$
declare v timestamptz;
begin
  update public.solicitacoes set confirmado_em = coalesce(confirmado_em, now())
   where confirm_token = p_token and status = 'aprovada'
  returning confirmado_em into v;
  return v;
end;
$$;

revoke all on function public.ver_recibo(uuid) from public;
revoke all on function public.confirmar_recebimento(uuid) from public;
grant execute on function public.ver_recibo(uuid) to anon, authenticated;
grant execute on function public.confirmar_recebimento(uuid) to anon, authenticated;
