# Notas para quem for mexer no código

- Usuário (Presidente da AGYNDO) não é programador: explique em português simples.
- Toda regra de acesso deve existir no banco (RLS em `supabase/migrations`); a tela apenas esconde botões.
- Dados pessoais das atendidas (familias, entregas, encaminhamentos, bucket `atendimentos`) só para `eh_admin()`. Outros perfis usam a função `indicadores()`.
- Contribuição de associado é voluntária: nunca criar cobrança, vencimento, inadimplência ou bloqueio.
- Toda tabela nova precisa do trigger `auditar` (função `registrar_auditoria`) e de um `case` com resumo e `resumo_publico` sem dados pessoais.
- O cliente `service_role` (`src/lib/supabase/admin.ts`) só pode ser usado para Auth admin (criar login, trocar senha). Dados sempre pelo cliente do usuário, para passar pela auditoria.
- Nova mudança no banco = novo arquivo em `supabase/migrations` (nunca editar um já aplicado). Regenerar `supabase/instalar.sql` só para instalações novas.
- Next.js 16: o arquivo de interceptação é `src/proxy.ts` (antigo middleware).
