import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Cliente com a chave secreta (service_role). Usado SOMENTE para criar e
 * gerenciar logins (Authentication). Nunca use para ler ou gravar dados:
 * isso passaria por cima das regras de acesso e da auditoria.
 */
export function supabaseAdminAuth() {
  const chave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!chave) throw new Error("Falta a variável SUPABASE_SERVICE_ROLE_KEY no servidor.");
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, chave, {
    auth: { autoRefreshToken: false, persistSession: false },
  }).auth.admin;
}
