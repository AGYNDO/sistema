-- =====================================================================
-- AGYNDO · Entregas comprovadas por termo institucional
-- Quando o hospital não repassa as fichas das mães, a entrega de kit ou
-- cesta pode ser registrada pelo total do mês, ligada ao termo
-- institucional assinado pelo Serviço Social (ex.: HEMNSL ago-out/2026).
-- Sem termo, kit e cesta continuam exigindo a ficha da família.
-- =====================================================================

alter table public.entregas
  add column if not exists termo_id bigint references public.termos_institucionais (id) on delete restrict;

alter table public.entregas drop constraint if exists entrega_individual_tem_familia;
alter table public.entregas add constraint entrega_individual_tem_familia
  check (tipo not in ('Kit enxoval', 'Cesta básica') or familia_id is not null or termo_id is not null);

create or replace function public.indicadores(p_ano int)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  ini date := make_date(p_ano, 1, 1);
  fim date := make_date(p_ano, 12, 31);
  cap int;
  res jsonb;
begin
  if not eh_membro() then raise exception 'Acesso negado'; end if;
  select capacidade_mensal_kits into cap from configuracoes where id = 1;

  select jsonb_build_object(
    'familias_ano', (select count(*) from familias where lgpd_assinado_em between ini and fim),
    'familias_total', (select count(*) from familias),
    -- Mães com ficha + kits declarados em termo institucional (cada kit vai para uma mãe).
    'maes_atendidas', (select count(distinct familia_id) from entregas where data between ini and fim and familia_id is not null)
                    + (select coalesce(sum(quantidade), 0) from entregas
                        where data between ini and fim and familia_id is null and termo_id is not null and tipo = 'Kit enxoval'),
    'kits', (select coalesce(sum(quantidade), 0) from entregas where tipo = 'Kit enxoval' and data between ini and fim),
    'cestas', (select coalesce(sum(quantidade), 0) from entregas where tipo = 'Cesta básica' and data between ini and fim),
    'familias_com_cesta', (select count(distinct familia_id) from entregas where tipo = 'Cesta básica' and data between ini and fim),
    'acoes_pontuais', (select coalesce(sum(quantidade), 0) from entregas where tipo = 'Ação pontual' and data between ini and fim),
    'encaminhamentos', (select count(*) from encaminhamentos where data between ini and fim),
    'termos_pendentes', (select count(*) from entregas where termo_status = 'Pendente'),
    'capacidade_mensal', cap,
    'kits_por_mes', (select jsonb_agg(coalesce(k.q, 0) order by m)
                       from generate_series(1, 12) m
                       left join (select extract(month from data)::int mes, sum(quantidade) q
                                    from entregas where tipo = 'Kit enxoval' and data between ini and fim
                                   group by 1) k on k.mes = m),
    'idade_maes', (select jsonb_build_object(
        'Até 17 anos', count(*) filter (where idade_mae < 18),
        '18 a 24 anos', count(*) filter (where idade_mae between 18 and 24),
        '25 a 29 anos', count(*) filter (where idade_mae between 25 and 29),
        '30 anos ou mais', count(*) filter (where idade_mae >= 30),
        'Não informada', count(*) filter (where idade_mae is null))
      from familias where lgpd_assinado_em between ini and fim),
    'cidades', (select coalesce(jsonb_object_agg(cidade, n), '{}') from
                 (select cidade, count(*) n from familias where lgpd_assinado_em between ini and fim group by 1) c),
    'bairros', (select coalesce(jsonb_agg(jsonb_build_array(bairro, n)), '[]') from
                 (select bairro, count(*) n from familias
                   where lgpd_assinado_em between ini and fim and bairro is not null and bairro <> ''
                   group by 1 order by 2 desc limit 5) b),
    'destinos', (select coalesce(jsonb_object_agg(destino, n), '{}') from
                 (select destino, count(*) n from encaminhamentos where data between ini and fim group by 1) d),
    'avaliacoes', (select count(*) from entregas where avaliacao is not null and data between ini and fim),
    'nota_media', (select round(avg(avaliacao), 1) from entregas where avaliacao is not null and data between ini and fim)
  ) into res;
  return res;
end $$;

