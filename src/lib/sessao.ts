import { cache } from "react";
import { redirect } from "next/navigation";
import { supabaseServidor } from "./supabase/server";
import type { Papel } from "./constantes";

export type Perfil = { id: string; nome: string; cargo: string; papel: Papel; trocar_senha: boolean };

/** Usuário logado e seu perfil. Sem perfil ativo, volta para o login. */
export const sessao = cache(async () => {
  const supabase = await supabaseServidor();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/login");
  const { data: perfil, error } = await supabase
    .from("perfis")
    .select("id, nome, cargo, papel, trocar_senha, ativo")
    .eq("id", data.user.id)
    .maybeSingle();
  if (error) redirect("/login?erro=" + encodeURIComponent(`Erro ao ler o perfil (${error.code ?? "?"}): ${error.message}`));
  if (!perfil || !perfil.ativo) redirect("/login?erro=sem-perfil");
  return { supabase, perfil: perfil as Perfil & { ativo: boolean }, admin: perfil.papel === "admin" };
});

/** Para ações de gravação: garante que é o Administrador. */
export async function exigirAdmin() {
  const s = await sessao();
  if (!s.admin) throw new Error("Somente o Administrador pode alterar registros.");
  return s;
}
