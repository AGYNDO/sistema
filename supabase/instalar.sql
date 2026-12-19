-- ARQUIVO ÚNICO DE INSTALAÇÃO: cole tudo no SQL Editor do Supabase e clique em Run.
-- (Gerado a partir de supabase/migrations. Rode uma única vez, num projeto novo.)

-- =====================================================================
-- AGYNDO · Sistema de gestão · Estrutura do banco (Supabase / Postgres)
-- Módulo 1: Atendimentos · Módulo 2: Doações e financeiro
-- Regras fixas:
--   * Um único Administrador cria, edita e exclui. Diretoria e Conselho
--     Fiscal só leem.
--   * Dados pessoais das atendidas (LGPD) só aparecem para o Administrador.
--     Os demais perfis veem números agregados.
--   * Contribuição de associado é voluntária: não há cobrança nem
--     inadimplência em lugar nenhum.
--   * Toda inclusão, edição e exclusão entra no histórico de auditoria,
--     que ninguém consegue alterar ou apagar.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Perfis de acesso
-- ---------------------------------------------------------------------
create table public.perfis (
  id uuid primary key references auth.users (id) on delete cascade,
  nome text not null,
  cargo text not null default '',
  papel text not null check (papel in ('admin', 'diretoria', 'conselho_fiscal')),
  ativo boolean not null default true,
  trocar_senha boolean not null default true,
  criado_em timestamptz not null default now()
);
-- Só pode existir um Administrador.
create unique index perfis_um_admin on public.perfis (papel) where papel = 'admin';

create or replace function public.meu_papel()
returns text language sql stable security definer set search_path = public as $$
  select papel from public.perfis where id = auth.uid() and ativo
$$;

create or replace function public.eh_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.meu_papel() = 'admin', false)
$$;

create or replace function public.eh_membro()
returns boolean language sql stable security definer set search_path = public as $$
  select public.meu_papel() is not null
$$;

-- ---------------------------------------------------------------------
-- Configurações da associação (uma linha só)
-- ---------------------------------------------------------------------
create table public.configuracoes (
  id smallint primary key default 1 check (id = 1),
  nome text not null,
  cnpj text not null,
  sede text not null,
  chaves_pix text not null default '',
  estatuto text not null default '',
  capacidade_mensal_kits int not null default 5 check (capacidade_mensal_kits >= 0),
  custo_medio_kit numeric(12,2) not null default 0,
  custo_base text not null default '',
  mandato text not null default '',
  atualizado_em timestamptz not null default now()
);

-- Composição do kit de enxoval por período (o que foi de fato entregue)
create table public.kit_composicoes (
  id bigint generated always as identity primary key,
  vigente_desde date not null,
  descricao text not null,
  itens text[] not null default '{}',
  origem text not null default ''
);

-- ---------------------------------------------------------------------
-- MÓDULO 1 · Atendimentos (dados pessoais: só Administrador)
-- ---------------------------------------------------------------------
create table public.familias (
  id bigint generated always as identity primary key,
  nome_mae text not null check (length(trim(nome_mae)) > 1),
  idade_mae int check (idade_mae between 10 and 70),
  nome_bebe text,
  nascimento_bebe date,
  telefone text,
  endereco text,
  bairro text,
  cidade text not null default 'Goiânia',
  observacoes text,
  -- Sem consentimento LGPD assinado a ficha não é salva.
  lgpd_assinado_em date not null,
  termo_lgpd_path text,
  situacao text not null default 'Ativa' check (situacao in ('Ativa', 'Encerrada')),
  cadastrado_por uuid references public.perfis (id) default auth.uid(),
  criado_em timestamptz not null default now()
);

create table public.entregas (
  id bigint generated always as identity primary key,
  data date not null,
  tipo text not null check (tipo in ('Kit enxoval', 'Cesta básica', 'Ação pontual', 'Outro')),
  familia_id bigint references public.familias (id) on delete restrict,
  quantidade int not null default 1 check (quantidade > 0),
  itens text not null default '',
  local text not null default '',
  termo_status text not null default 'Pendente'
    check (termo_status in ('Assinado', 'Pendente', 'Lista de presença')),
  termo_path text,
  avaliacao smallint check (avaliacao between 1 and 5),
  sugestao text,
  criado_em timestamptz not null default now(),
  -- Kit e cesta são individuais: precisam de uma família.
  constraint entrega_individual_tem_familia
    check (tipo not in ('Kit enxoval', 'Cesta básica') or familia_id is not null)
);
create index on public.entregas (data);

create table public.encaminhamentos (
  id bigint generated always as identity primary key,
  data date not null,
  familia_id bigint not null references public.familias (id) on delete restrict,
  destino text not null,
  motivo text not null,
  status text not null default 'Aguardando retorno'
    check (status in ('Aguardando retorno', 'Em acompanhamento', 'Atendida', 'Não atendida')),
  retorno text,
  criado_em timestamptz not null default now()
);

-- Termos institucionais (ex.: HEMNSL). Sem dados das mães: todos veem.
create table public.termos_institucionais (
  id bigint generated always as identity primary key,
  instituicao text not null,
  periodo_inicio date not null,
  periodo_fim date not null,
  assinado_em date,
  assinado_por text,
  composicao_kit text,
  arquivo_path text,
  observacao text,
  criado_em timestamptz not null default now(),
  check (periodo_fim >= periodo_inicio)
);

create table public.termo_itens (
  id bigint generated always as identity primary key,
  termo_id bigint not null references public.termos_institucionais (id) on delete cascade,
  mes date not null,
  bens text not null,
  quantidade text not null
);

-- ---------------------------------------------------------------------
-- MÓDULO 2 · Doações e financeiro (todos os perfis leem)
-- ---------------------------------------------------------------------
create table public.associados (
  id bigint generated always as identity primary key,
  nome text not null,
  email text,
  telefone text,
  admitido_em date,
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);

create table public.receitas (
  id bigint generated always as identity primary key,
  data date not null,
  fonte text not null check (fonte in (
    'PIX pessoa física', 'Empresa', 'Doação em dinheiro', 'Doação em bens',
    'Contribuição voluntária de associado', 'Outras receitas')),
  origem text not null default '',
  associado_id bigint references public.associados (id) on delete restrict,
  valor numeric(12,2) not null check (valor > 0),
  comprovante_path text,
  agradecido_em date,
  observacao text,
  criado_em timestamptz not null default now(),
  constraint contribuicao_tem_associado
    check (fonte <> 'Contribuição voluntária de associado' or associado_id is not null)
);
create index on public.receitas (data);

create table public.despesas (
  id bigint generated always as identity primary key,
  data date not null,
  categoria text not null,
  fornecedor text not null,
  documento text not null check (length(trim(documento)) > 0),
  valor numeric(12,2) not null check (valor > 0),
  -- Despesa sem comprovante não é salva (arts. 37, IV, e 46, IV).
  comprovante_path text not null,
  autorizacao text,
  observacao text,
  criado_em timestamptz not null default now()
);
create index on public.despesas (data);

create table public.documentos_fiscais (
  id bigint generated always as identity primary key,
  ano int not null,
  semestre smallint check (semestre in (1, 2)),
  tipo text not null check (tipo in (
    'Relatório do Tesoureiro', 'Parecer do Conselho Fiscal', 'Balanço e demonstrações',
    'Ata de assembleia', 'Outro')),
  data_documento date not null,
  resultado text check (resultado in ('Favorável', 'Favorável com ressalvas', 'Desfavorável')),
  arquivo_path text not null,
  observacao text,
  criado_em timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Histórico de auditoria (ninguém altera nem apaga)
-- ---------------------------------------------------------------------
create table public.auditoria (
  id bigint generated always as identity primary key,
  quando timestamptz not null default now(),
  usuario_id uuid,
  usuario_nome text not null,
  acao text not null,
  modulo text not null,
  tabela text not null,
  registro_id text,
  resumo text not null,
  resumo_publico text not null,
  antes jsonb,
  depois jsonb
);
create index on public.auditoria (quando desc);

create or replace function public.auditoria_imutavel()
returns trigger language plpgsql as $$
begin
  raise exception 'O histórico de auditoria não pode ser alterado nem apagado.';
end $$;

create trigger auditoria_sem_update before update or delete on public.auditoria
  for each row execute function public.auditoria_imutavel();
create trigger auditoria_sem_truncate before truncate on public.auditoria
  for each statement execute function public.auditoria_imutavel();

create or replace function public.brl(v numeric)
returns text language sql immutable as $$
  select 'R$ ' || replace(replace(replace(to_char(v, 'FM999G999G990D00'), ',', '#'), '.', ','), '#', '.')
$$;

create or replace function public.registrar_auditoria()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  r jsonb := to_jsonb(coalesce(new, old));
  acao text := case tg_op when 'INSERT' then 'Cadastrou' when 'UPDATE' then 'Editou' else 'Excluiu' end;
  modulo text;
  resumo text;
  publico text;
  quem text;
  fam text;
  mudou text;
begin
  select nome into quem from perfis where id = auth.uid();
  quem := coalesce(quem, 'Sistema');

  if tg_op = 'UPDATE' then
    select string_agg(k, ', ') into mudou
      from jsonb_object_keys(to_jsonb(new)) k
     where to_jsonb(new) -> k is distinct from to_jsonb(old) -> k;
    if mudou is null then return new; end if;
  end if;

  case tg_table_name
    when 'familias' then
      modulo := 'Atendimentos';
      fam := 'Família nº ' || lpad(r->>'id', 4, '0');
      resumo := 'Família de ' || (r->>'nome_mae') || coalesce(' (campos: ' || mudou || ')', '');
      publico := fam || case tg_op when 'INSERT' then ' cadastrada' when 'UPDATE' then ': ficha alterada' else ' excluída' end
                 || ' (dados pessoais ocultos)';
    when 'entregas' then
      modulo := 'Atendimentos';
      select nome_mae into fam from familias where id = (r->>'familia_id')::bigint;
      resumo := (r->>'tipo') || ' em ' || to_char((r->>'data')::date, 'DD/MM/YYYY')
                || coalesce(' para ' || fam, '') || ' · termo: ' || (r->>'termo_status');
      publico := (r->>'tipo') || ' em ' || to_char((r->>'data')::date, 'DD/MM/YYYY')
                 || case when r->>'familia_id' is not null then ' para Família nº ' || lpad(r->>'familia_id', 4, '0') else '' end;
    when 'encaminhamentos' then
      modulo := 'Atendimentos';
      select nome_mae into fam from familias where id = (r->>'familia_id')::bigint;
      resumo := 'Encaminhamento de ' || coalesce(fam, '?') || ' para ' || (r->>'destino') || ' · ' || (r->>'status');
      publico := 'Encaminhamento da Família nº ' || lpad(r->>'familia_id', 4, '0') || ' para ' || (r->>'destino');
    when 'termos_institucionais' then
      modulo := 'Atendimentos';
      resumo := 'Termo institucional ' || (r->>'instituicao') || ' de '
                || to_char((r->>'periodo_inicio')::date, 'MM/YYYY') || ' a ' || to_char((r->>'periodo_fim')::date, 'MM/YYYY')
                || coalesce(' (campos: ' || mudou || ')', '');
      publico := resumo;
    when 'termo_itens' then
      modulo := 'Atendimentos';
      resumo := 'Item de termo institucional: ' || (r->>'bens') || ', ' || (r->>'quantidade');
      publico := resumo;
    when 'kit_composicoes' then
      modulo := 'Atendimentos';
      resumo := 'Composição do kit vigente desde ' || to_char((r->>'vigente_desde')::date, 'DD/MM/YYYY');
      publico := resumo;
    when 'receitas' then
      modulo := 'Financeiro';
      resumo := (r->>'fonte') || ': ' || coalesce(nullif(r->>'origem', ''), '-') || ', ' || brl((r->>'valor')::numeric)
                || coalesce(' (campos: ' || mudou || ')', '');
      publico := resumo;
    when 'despesas' then
      modulo := 'Financeiro';
      resumo := 'Despesa: ' || (r->>'categoria') || ', ' || (r->>'fornecedor') || ', ' || brl((r->>'valor')::numeric)
                || ', ' || (r->>'documento') || coalesce(' (campos: ' || mudou || ')', '');
      publico := resumo;
    when 'associados' then
      modulo := 'Financeiro';
      resumo := 'Associado: ' || (r->>'nome') || coalesce(' (campos: ' || mudou || ')', '');
      publico := resumo;
    when 'documentos_fiscais' then
      modulo := 'Financeiro';
      resumo := (r->>'tipo') || ' ' || (r->>'ano') || coalesce(', ' || (r->>'semestre') || 'º semestre', '')
                || coalesce(' · ' || (r->>'resultado'), '');
      publico := resumo;
    when 'configuracoes' then
      modulo := 'Configurações';
      resumo := 'Configurações da associação' || coalesce(' (campos: ' || mudou || ')', '');
      publico := resumo;
    when 'perfis' then
      modulo := 'Usuários';
      resumo := 'Usuário ' || (r->>'nome') || ' · perfil ' || (r->>'papel')
                || case when (r->>'ativo')::boolean then '' else ' (desativado)' end
                || coalesce(' (campos: ' || mudou || ')', '');
      publico := resumo;
    else
      modulo := tg_table_name;
      resumo := tg_table_name;
      publico := tg_table_name;
  end case;

  insert into auditoria (usuario_id, usuario_nome, acao, modulo, tabela, registro_id, resumo, resumo_publico, antes, depois)
  values (auth.uid(), quem, acao, modulo, tg_table_name, r->>'id', resumo, publico,
          case when tg_op <> 'INSERT' then to_jsonb(old) end,
          case when tg_op <> 'DELETE' then to_jsonb(new) end);
  return coalesce(new, old);
end $$;

do $$
declare t text;
begin
  foreach t in array array['familias','entregas','encaminhamentos','termos_institucionais','termo_itens',
                           'kit_composicoes','receitas','despesas','associados','documentos_fiscais',
                           'configuracoes','perfis']
  loop
    execute format('create trigger auditar after insert or update or delete on public.%I
                    for each row execute function public.registrar_auditoria()', t);
  end loop;
end $$;

-- Registro de eventos sem alteração de dados (anexos, agradecimentos, acessos)
create or replace function public.registrar_evento(p_acao text, p_modulo text, p_resumo text, p_publico text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not eh_membro() then raise exception 'Acesso negado'; end if;
  insert into auditoria (usuario_id, usuario_nome, acao, modulo, tabela, resumo, resumo_publico)
  values (auth.uid(), (select nome from perfis where id = auth.uid()), p_acao, p_modulo, '-',
          p_resumo, coalesce(p_publico, p_resumo));
end $$;

-- Histórico: Administrador vê o detalhe; os demais, a versão sem dados pessoais.
create or replace function public.listar_auditoria(p_limite int default 200)
returns table (quando timestamptz, usuario_nome text, acao text, modulo text, resumo text)
language sql stable security definer set search_path = public as $$
  select a.quando, a.usuario_nome, a.acao, a.modulo,
         case when eh_admin() then a.resumo else a.resumo_publico end
    from auditoria a
   where eh_membro()
   order by a.quando desc
   limit least(greatest(p_limite, 1), 2000)
$$;

-- ---------------------------------------------------------------------
-- Indicadores agregados (sem nomes) para todos os perfis
-- ---------------------------------------------------------------------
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
    'maes_atendidas', (select count(distinct familia_id) from entregas where data between ini and fim and familia_id is not null),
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

-- ---------------------------------------------------------------------
-- Segurança por linha (RLS)
-- ---------------------------------------------------------------------
alter table public.perfis enable row level security;
alter table public.configuracoes enable row level security;
alter table public.kit_composicoes enable row level security;
alter table public.familias enable row level security;
alter table public.entregas enable row level security;
alter table public.encaminhamentos enable row level security;
alter table public.termos_institucionais enable row level security;
alter table public.termo_itens enable row level security;
alter table public.associados enable row level security;
alter table public.receitas enable row level security;
alter table public.despesas enable row level security;
alter table public.documentos_fiscais enable row level security;
alter table public.auditoria enable row level security;

-- Perfis: cada um vê o próprio; o Administrador vê e gerencia todos.
create policy perfis_ver on public.perfis for select using (id = auth.uid() or eh_admin());
create policy perfis_admin on public.perfis for all using (eh_admin()) with check (eh_admin());

-- Tabelas que todos os membros leem e só o Administrador altera.
do $$
declare t text;
begin
  foreach t in array array['configuracoes','kit_composicoes','termos_institucionais','termo_itens',
                           'associados','receitas','despesas','documentos_fiscais']
  loop
    execute format('create policy ler on public.%I for select using (eh_membro())', t);
    execute format('create policy admin_altera on public.%I for all using (eh_admin()) with check (eh_admin())', t);
  end loop;
  -- Dados pessoais das atendidas: só o Administrador.
  foreach t in array array['familias','entregas','encaminhamentos']
  loop
    execute format('create policy so_admin on public.%I for all using (eh_admin()) with check (eh_admin())', t);
  end loop;
end $$;

-- Auditoria: ninguém lê direto (usa listar_auditoria); ninguém grava direto.
revoke all on public.auditoria from anon, authenticated;
revoke all on function public.registrar_auditoria() from public, anon, authenticated;

-- Visitantes sem login não acessam nada.
revoke all on all tables in schema public from anon;

-- ---------------------------------------------------------------------
-- Arquivos (Supabase Storage, privados)
--   atendimentos: termos individuais e LGPD das mães (só Administrador)
--   financeiro:   comprovantes, termos institucionais, relatórios (todos leem)
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit)
values ('atendimentos', 'atendimentos', false, 20971520),
       ('financeiro', 'financeiro', false, 20971520)
on conflict (id) do nothing;

create policy "atendimentos so admin" on storage.objects for all
  using (bucket_id = 'atendimentos' and public.eh_admin())
  with check (bucket_id = 'atendimentos' and public.eh_admin());

create policy "financeiro membros leem" on storage.objects for select
  using (bucket_id = 'financeiro' and public.eh_membro());

create policy "financeiro admin envia" on storage.objects for insert
  with check (bucket_id = 'financeiro' and public.eh_admin());

create policy "financeiro admin altera" on storage.objects for update
  using (bucket_id = 'financeiro' and public.eh_admin());
-- Comprovantes não podem ser apagados (guarda de 10 anos): sem política de delete.

-- Marca que o usuário trocou a senha provisória.
create or replace function public.senha_trocada()
returns void language sql security definer set search_path = public as $$
  update perfis set trocar_senha = false where id = auth.uid() and trocar_senha
$$;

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

-- =====================================================================
-- AGYNDO · Liberar as tabelas para usuários logados (Data API)
-- Projetos novos do Supabase não liberam mais as tabelas automaticamente.
-- Estes "grants" só abrem a porta; quem pode ver ou alterar cada linha
-- continua decidido pelas regras de segurança (RLS) já criadas.
-- =====================================================================

grant usage on schema public to authenticated;

grant select, insert, update, delete on
  public.perfis, public.configuracoes, public.kit_composicoes,
  public.familias, public.entregas, public.encaminhamentos,
  public.termos_institucionais, public.termo_itens,
  public.associados, public.receitas, public.despesas, public.documentos_fiscais
to authenticated;

grant usage, select on all sequences in schema public to authenticated;

grant execute on function
  public.meu_papel(), public.eh_admin(), public.eh_membro(),
  public.listar_auditoria(int), public.indicadores(int),
  public.registrar_evento(text, text, text, text), public.senha_trocada(),
  public.brl(numeric)
to authenticated;

-- O histórico de auditoria continua fechado: só pela função listar_auditoria.
revoke all on public.auditoria from anon, authenticated;
-- Visitantes sem login não acessam nada.
revoke all on all tables in schema public from anon;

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


-- =====================================================================
-- Mais de um Administrador e novo perfil "Membro" (19/12/2026)
--   * O Presidente pediu que a Anna Beatriz tenha o mesmo acesso dele:
--     o sistema deixa de limitar a um único Administrador.
--   * Perfil "membro": associado(a) com acesso só de leitura, igual à
--     Diretoria (financeiro e relatórios; atendimentos só agregados).
--     As regras de acesso (RLS) usam eh_admin() e eh_membro(), então o
--     novo perfil já entra como somente leitura sem mudar nenhuma política.
-- =====================================================================

drop index if exists public.perfis_um_admin;

alter table public.perfis drop constraint if exists perfis_papel_check;
alter table public.perfis add constraint perfis_papel_check
  check (papel in ('admin', 'diretoria', 'conselho_fiscal', 'membro'));

-- Um Administrador não pode tirar o próprio acesso de Administrador nem se
-- desativar (assim sempre sobra pelo menos um Administrador ativo).
create or replace function public.proteger_proprio_admin()
returns trigger language plpgsql set search_path = public as $$
begin
  if old.id = auth.uid() and old.papel = 'admin' and (new.papel <> 'admin' or not new.ativo) then
    raise exception 'O Administrador não pode tirar o próprio acesso.';
  end if;
  return new;
end $$;

drop trigger if exists proteger_proprio_admin on public.perfis;
create trigger proteger_proprio_admin before update on public.perfis
  for each row execute function public.proteger_proprio_admin();
