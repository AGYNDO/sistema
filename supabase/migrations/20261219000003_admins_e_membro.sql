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
