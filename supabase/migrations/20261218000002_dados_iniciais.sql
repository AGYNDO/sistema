-- =====================================================================
-- AGYNDO · Dados iniciais reais
-- =====================================================================

insert into public.configuracoes
  (id, nome, cnpj, sede, chaves_pix, estatuto, capacidade_mensal_kits, custo_medio_kit, custo_base, mandato)
values (
  1,
  'AGYNDO – Associação Goiana de Desenvolvimento',
  '55.039.258/0001-93',
  'Av. de Contorno Sul, nº 599, Qd. 33, Lt. 11, Casa 02, Parque Anhanguera, Goiânia/GO, CEP 74.340-060',
  'CNPJ 55.039.258/0001-93 e associacaoagyndo@gmail.com',
  'Consolidado, aprovado na AGE de 23/11/2026 e averbado em 07/12/2026',
  5,
  305.00,
  'Compra de julho de 2026',
  'Diretoria e Conselho Fiscal: 01/01/2026 a 31/12/2028 (ata da AGE de 23/11/2026)'
);

insert into public.kit_composicoes (vigente_desde, descricao, itens, origem) values
(
  '2026-07-01',
  'Kit de 14 itens (planilha de compras)',
  array['Fralda descartável', 'Banheira', 'Sabonete líquido', 'Lenço umedecido', 'Cotonete',
        '3 fraldas de boca', 'Toalha de banho', 'Manta', 'Pomada contra assaduras',
        'Creme dental (mãe)', 'Escova de dente (mãe)', 'Sabonete íntimo (mãe)',
        'Absorvente noturno (mãe)', 'Calcinha descartável pós-parto (mãe)'],
  'Planilha de compras de julho de 2026'
),
(
  '2026-08-01',
  'Kit descrito no termo do HEMNSL (ago. a out. de 2026)',
  array['Banheira', 'Fraldas', 'Lenços umedecidos', 'Mamadeira', 'Chupeta', 'Sabonete', 'Cotonetes',
        'Pente e escovinha', 'Itens de higiene para o bebê', 'Itens de autocuidado para a mãe'],
  'Termo de Recebimento de Doações do HEMNSL assinado em 17/12/2026'
);

-- Termo institucional real: HEMNSL, agosto a outubro de 2026.
-- O PDF assinado é anexado pelo Administrador na tela "Entregas e termos".
with t as (
  insert into public.termos_institucionais
    (instituicao, periodo_inicio, periodo_fim, assinado_em, assinado_por, composicao_kit, observacao)
  values (
    'HEMNSL – Serviço Social',
    '2026-08-01', '2026-10-31', '2026-12-17',
    'Assistente Social Responsável do HEMNSL (nome e CRESS no PDF assinado)',
    'Banheira; fraldas; lenços umedecidos; mamadeira; chupeta; sabonete; cotonetes; pente e escovinha; itens de higiene para o bebê; e itens de autocuidado para a mãe.',
    'Declara que os bens foram recebidos em boas condições de uso e destinados às pacientes e às crianças atendidas pela unidade, por intermédio do Serviço Social. Doação gratuita e sem contrapartida.'
  )
  returning id
)
insert into public.termo_itens (termo_id, mes, bens, quantidade)
select t.id, v.mes::date, v.bens, v.qtd from t, (values
  ('2026-08-01', 'Kits de enxoval para recém-nascidos', '10 (dez) kits'),
  ('2026-09-01', 'Kits de enxoval para recém-nascidos', '10 (dez) kits'),
  ('2026-09-01', 'Cestas básicas de alimentos', '5 (cinco) cestas'),
  ('2026-10-01', 'Brinquedos infantis (bolas, bambolês, pelúcias e livros de colorir), destinados à festa do Dia das Crianças realizada na unidade', 'Conforme entregue')
) as v(mes, bens, qtd);
