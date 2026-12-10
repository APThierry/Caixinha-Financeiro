-- Sistema Caixinha Financeiro — schema inicial
-- Aplicar no SQL Editor do Supabase (ou via MCP apply_migration).

create table if not exists public.caixinhas (
  id smallint primary key,
  nome text not null unique,
  valor_mensal numeric(10,2) not null default 300
);

insert into public.caixinhas (id, nome, valor_mensal) values
  (1, 'FPP', 300), (2, 'CEV', 300), (3, 'Condomínio', 300), (4, 'Empreendedor', 300)
on conflict (id) do nothing;

create table if not exists public.perfis (
  user_id uuid primary key references auth.users(id) on delete cascade,
  papel text not null check (papel in ('mestre', 'colaborador'))
);

create table if not exists public.solicitacoes (
  id uuid primary key default gen_random_uuid(),
  caixinha_id smallint not null references public.caixinhas(id),
  valor numeric(10,2) not null check (valor > 0),
  motivo text not null check (length(trim(motivo)) > 0),
  solicitante_nome text not null check (length(trim(solicitante_nome)) > 0),
  solicitante_email text not null check (solicitante_email like '%_@_%'),
  status text not null default 'pendente' check (status in ('pendente', 'aprovada', 'recusada')),
  data_ok date,
  aprovado_em timestamptz,
  email_enviado_em timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists solicitacoes_status_idx on public.solicitacoes (status);
create index if not exists solicitacoes_caixinha_data_ok_idx on public.solicitacoes (caixinha_id, data_ok);

alter table public.caixinhas enable row level security;
alter table public.perfis enable row level security;
alter table public.solicitacoes enable row level security;

create or replace function public.is_mestre()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.perfis where user_id = auth.uid() and papel = 'mestre');
$$;

-- Gasto aprovado de uma caixinha no mês de referência (mês da data_ok).
create or replace function public.gasto_mes(p_caixinha smallint, p_ref date)
returns numeric language sql stable security definer set search_path = public as $$
  select coalesce(sum(valor), 0) from public.solicitacoes
  where caixinha_id = p_caixinha and status = 'aprovada'
    and date_trunc('month', data_ok) = date_trunc('month', p_ref);
$$;

-- Saldo do mês corrente (fuso de São Paulo) para todas as caixinhas.
create or replace function public.saldos_mes()
returns table (caixinha_id smallint, nome text, valor_mensal numeric, gasto_mes numeric, disponivel numeric)
language sql stable security definer set search_path = public as $$
  select c.id, c.nome, c.valor_mensal,
         public.gasto_mes(c.id, (now() at time zone 'America/Sao_Paulo')::date),
         c.valor_mensal - public.gasto_mes(c.id, (now() at time zone 'America/Sao_Paulo')::date)
  from public.caixinhas c
  where auth.uid() is not null
  order by c.id;
$$;

-- Cria pedido validando saldo no servidor.
create or replace function public.criar_solicitacao(
  p_caixinha smallint, p_valor numeric, p_motivo text, p_nome text, p_email text)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_disp numeric;
  v_id uuid;
begin
  if auth.uid() is null then raise exception 'Não autenticado'; end if;
  select c.valor_mensal - public.gasto_mes(c.id, (now() at time zone 'America/Sao_Paulo')::date)
    into v_disp from public.caixinhas c where c.id = p_caixinha;
  if v_disp is null then raise exception 'Caixinha inexistente'; end if;
  if p_valor > v_disp then raise exception 'SALDO_INSUFICIENTE'; end if;
  insert into public.solicitacoes (caixinha_id, valor, motivo, solicitante_nome, solicitante_email)
  values (p_caixinha, p_valor, trim(p_motivo), trim(p_nome), lower(trim(p_email)))
  returning id into v_id;
  return v_id;
end;
$$;

-- Aprova de forma atômica: só mestre, só se pendente, só se houver saldo no mês da data_ok.
-- Retorna a linha aprovada, ou nada se já processada.
create or replace function public.aprovar_solicitacao(p_id uuid, p_data_ok date)
returns setof public.solicitacoes language plpgsql security definer set search_path = public as $$
declare
  v_sol public.solicitacoes;
  v_mensal numeric;
begin
  if not public.is_mestre() then raise exception 'Acesso negado'; end if;
  select * into v_sol from public.solicitacoes where id = p_id and status = 'pendente' for update;
  if not found then return; end if;
  select valor_mensal into v_mensal from public.caixinhas where id = v_sol.caixinha_id for update;
  if v_sol.valor > v_mensal - public.gasto_mes(v_sol.caixinha_id, p_data_ok) then
    raise exception 'SALDO_INSUFICIENTE';
  end if;
  return query
    update public.solicitacoes
       set status = 'aprovada', data_ok = p_data_ok, aprovado_em = now()
     where id = p_id
    returning *;
end;
$$;

-- Políticas: leitura de caixinhas para autenticados; solicitações só para mestre.
drop policy if exists caixinhas_select on public.caixinhas;
create policy caixinhas_select on public.caixinhas for select to authenticated using (true);

drop policy if exists perfis_select_proprio on public.perfis;
create policy perfis_select_proprio on public.perfis for select to authenticated using (user_id = auth.uid());

drop policy if exists solicitacoes_mestre_select on public.solicitacoes;
create policy solicitacoes_mestre_select on public.solicitacoes for select to authenticated using (public.is_mestre());

drop policy if exists solicitacoes_mestre_update on public.solicitacoes;
create policy solicitacoes_mestre_update on public.solicitacoes for update to authenticated
  using (public.is_mestre()) with check (public.is_mestre());

revoke all on function public.gasto_mes(smallint, date) from public, anon, authenticated;
revoke all on function public.is_mestre() from public, anon;
grant execute on function public.is_mestre() to authenticated;
revoke all on function public.aprovar_solicitacao(uuid, date) from public, anon;
revoke all on function public.criar_solicitacao(smallint, numeric, text, text, text) from public, anon;
revoke all on function public.saldos_mes() from public, anon;
grant execute on function public.aprovar_solicitacao(uuid, date) to authenticated;
grant execute on function public.criar_solicitacao(smallint, numeric, text, text, text) to authenticated;
grant execute on function public.saldos_mes() to authenticated;

-- Depois de criar os 2 usuários em Authentication > Users, rode (trocando os e-mails):
-- insert into public.perfis (user_id, papel)
--   select id, 'mestre' from auth.users where email = 'mestre@suaempresa.com';
-- insert into public.perfis (user_id, papel)
--   select id, 'colaborador' from auth.users where email = 'colaboradores@suaempresa.com';
