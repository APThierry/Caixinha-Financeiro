-- Inserção de valores pelo Mestre. Saldo do mês = valor_mensal + inserções do mês − retiradas aprovadas do mês.
alter table public.solicitacoes
  add column if not exists tipo text not null default 'retirada' check (tipo in ('retirada', 'insercao'));

-- Retiradas aprovadas no mês de referência (só retiradas).
create or replace function public.gasto_mes(p_caixinha smallint, p_ref date)
returns numeric language sql stable security definer set search_path = public as $$
  select coalesce(sum(valor), 0) from public.solicitacoes
  where caixinha_id = p_caixinha and status = 'aprovada' and tipo = 'retirada'
    and date_trunc('month', data_ok) = date_trunc('month', p_ref);
$$;

-- Inserções no mês de referência.
create or replace function public.entradas_mes(p_caixinha smallint, p_ref date)
returns numeric language sql stable security definer set search_path = public as $$
  select coalesce(sum(valor), 0) from public.solicitacoes
  where caixinha_id = p_caixinha and status = 'aprovada' and tipo = 'insercao'
    and date_trunc('month', data_ok) = date_trunc('month', p_ref);
$$;

create or replace function public.disponivel_mes(p_caixinha smallint, p_ref date)
returns numeric language sql stable security definer set search_path = public as $$
  select c.valor_mensal + public.entradas_mes(c.id, p_ref) - public.gasto_mes(c.id, p_ref)
  from public.caixinhas c where c.id = p_caixinha;
$$;

drop function if exists public.saldos_mes();
create function public.saldos_mes()
returns table (caixinha_id smallint, nome text, valor_mensal numeric, entradas_mes numeric, gasto_mes numeric, disponivel numeric)
language sql stable security definer set search_path = public as $$
  with ref as (select (now() at time zone 'America/Sao_Paulo')::date as d)
  select c.id, c.nome, c.valor_mensal,
         public.entradas_mes(c.id, ref.d), public.gasto_mes(c.id, ref.d), public.disponivel_mes(c.id, ref.d)
  from public.caixinhas c, ref
  where auth.uid() is not null
  order by c.id;
$$;

create or replace function public.criar_solicitacao(
  p_caixinha smallint, p_valor numeric, p_motivo text, p_nome text, p_email text)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_disp numeric;
  v_id uuid;
begin
  if auth.uid() is null then raise exception 'Não autenticado'; end if;
  v_disp := public.disponivel_mes(p_caixinha, (now() at time zone 'America/Sao_Paulo')::date);
  if v_disp is null then raise exception 'Caixinha inexistente'; end if;
  if p_valor > v_disp then raise exception 'SALDO_INSUFICIENTE'; end if;
  insert into public.solicitacoes (caixinha_id, valor, motivo, solicitante_nome, solicitante_email)
  values (p_caixinha, p_valor, trim(p_motivo), trim(p_nome), lower(trim(p_email)))
  returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.aprovar_solicitacao(p_id uuid, p_data_ok date)
returns setof public.solicitacoes language plpgsql security definer set search_path = public as $$
declare
  v_sol public.solicitacoes;
begin
  if not public.is_mestre() then raise exception 'Acesso negado'; end if;
  select * into v_sol from public.solicitacoes
   where id = p_id and status = 'pendente' and tipo = 'retirada' for update;
  if not found then return; end if;
  perform 1 from public.caixinhas where id = v_sol.caixinha_id for update;
  if v_sol.valor > public.disponivel_mes(v_sol.caixinha_id, p_data_ok) then
    raise exception 'SALDO_INSUFICIENTE';
  end if;
  return query
    update public.solicitacoes
       set status = 'aprovada', data_ok = p_data_ok, aprovado_em = now()
     where id = p_id
    returning *;
end;
$$;

-- Inserção: só mestre; entra já aprovada na data informada.
create or replace function public.inserir_valor(
  p_caixinha smallint, p_valor numeric, p_motivo text, p_nome text, p_email text, p_data date)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  if not public.is_mestre() then raise exception 'Acesso negado'; end if;
  if p_data > (now() at time zone 'America/Sao_Paulo')::date then raise exception 'DATA_FUTURA'; end if;
  insert into public.solicitacoes
    (caixinha_id, valor, motivo, solicitante_nome, solicitante_email, tipo, status, data_ok, aprovado_em)
  values (p_caixinha, p_valor, trim(p_motivo), trim(p_nome), lower(trim(p_email)), 'insercao', 'aprovada', p_data, now())
  returning id into v_id;
  return v_id;
end;
$$;

-- Recibo/confirmação valem só para retiradas.
create or replace function public.ver_recibo(p_token uuid)
returns table (caixinha text, valor numeric, motivo text, solicitante_nome text, data_ok date, confirmado_em timestamptz)
language sql stable security definer set search_path = public as $$
  select c.nome, s.valor, s.motivo, s.solicitante_nome, s.data_ok, s.confirmado_em
  from public.solicitacoes s join public.caixinhas c on c.id = s.caixinha_id
  where s.confirm_token = p_token and s.status = 'aprovada' and s.tipo = 'retirada';
$$;

revoke all on function public.entradas_mes(smallint, date) from public, anon, authenticated;
revoke all on function public.disponivel_mes(smallint, date) from public, anon, authenticated;
revoke all on function public.saldos_mes() from public, anon;
revoke all on function public.inserir_valor(smallint, numeric, text, text, text, date) from public, anon;
grant execute on function public.saldos_mes() to authenticated;
grant execute on function public.inserir_valor(smallint, numeric, text, text, text, date) to authenticated;
