-- Mestre define o valor mensal de cada caixinha.
create or replace function public.definir_valor_mensal(p_caixinha smallint, p_valor numeric)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_mestre() then raise exception 'Acesso negado'; end if;
  if p_valor is null or p_valor < 0 then raise exception 'VALOR_INVALIDO'; end if;
  update public.caixinhas set valor_mensal = round(p_valor, 2) where id = p_caixinha;
  if not found then raise exception 'Caixinha inexistente'; end if;
end;
$$;
revoke all on function public.definir_valor_mensal(smallint, numeric) from public, anon;
grant execute on function public.definir_valor_mensal(smallint, numeric) to authenticated;
