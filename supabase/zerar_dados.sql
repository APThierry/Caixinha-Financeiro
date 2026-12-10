-- ATENÇÃO: apaga PERMANENTEMENTE todos os pedidos, retiradas e inserções.
-- Mantém caixinhas, usuários e papéis. Use uma única vez antes de entrar em produção.
delete from public.solicitacoes;
-- Opcional: zerar o valor mensal das 4 caixinhas (depois o Mestre define pela tela "Valores das caixinhas").
-- update public.caixinhas set valor_mensal = 0;
