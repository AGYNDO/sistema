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
