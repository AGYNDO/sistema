-- =====================================================================
-- AGYNDO · Doação em bens sem valor conhecido
-- Uma doação em bens (ex.: itens de higiene) pode ser registrada com
-- valor 0 quando não se sabe quanto vale: ela aparece no histórico e na
-- lista de receitas, mas não altera o total em dinheiro.
-- As demais receitas continuam exigindo valor maior que zero.
-- =====================================================================

alter table public.receitas drop constraint if exists receitas_valor_check;
alter table public.receitas add constraint receitas_valor_check
  check (valor > 0 or (fonte = 'Doação em bens' and valor = 0));
