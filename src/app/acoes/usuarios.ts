"use server";
import { randomInt } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigirAdmin } from "@/lib/sessao";
import { supabaseAdminAuth } from "@/lib/supabase/admin";
import { dinheiro, erroBanco, falha, int, sucesso, txt } from "@/lib/form";
import { NOME_PAPEL } from "@/lib/constantes";

const papelValido = (p: string | null | undefined) => !!p && p in NOME_PAPEL;

const senhaProvisoria = () => {
  const c = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  return Array.from({ length: 12 }, () => c[randomInt(c.length)]).join("");
};

export async function criarUsuario(f: FormData) {
  const { supabase } = await exigirAdmin();
  const email = txt(f, "email")?.toLowerCase();
  const nome = txt(f, "nome");
  const papel = txt(f, "papel");
  if (!email || !nome || !papelValido(papel))
    falha("/usuarios", "Preencha nome, e-mail e perfil.");
  const senha = senhaProvisoria();
  const auth = supabaseAdminAuth();
  const { data, error } = await auth.createUser({ email: email!, password: senha, email_confirm: true });
  if (error) falha("/usuarios", "Não foi possível criar o login: " + error.message);
  // O perfil é gravado com o login do Administrador, para entrar na auditoria com o nome dele.
  const r = await supabase.from("perfis").insert({ id: data.user!.id, nome, cargo: txt(f, "cargo") ?? "", papel, trocar_senha: true });
  if (r.error) {
    await auth.deleteUser(data.user!.id);
    falha("/usuarios", erroBanco(r.error));
  }
  revalidatePath("/usuarios");
  redirect(`/usuarios?nova_senha=${encodeURIComponent(senha)}&para=${encodeURIComponent(email!)}`);
}

export async function novaSenhaProvisoria(f: FormData) {
  const { supabase } = await exigirAdmin();
  const id = txt(f, "id")!;
  const senha = senhaProvisoria();
  const { data: alvo } = await supabase.from("perfis").select("nome").eq("id", id).single();
  const { data, error } = await supabaseAdminAuth().updateUserById(id, { password: senha });
  if (error) falha("/usuarios", "Não foi possível gerar a senha: " + error.message);
  await supabase.from("perfis").update({ trocar_senha: true }).eq("id", id);
  await supabase.rpc("registrar_evento", { p_acao: "Gerou senha provisória", p_modulo: "Usuários", p_resumo: `Nova senha provisória para ${alvo?.nome ?? ""}` });
  revalidatePath("/usuarios");
  redirect(`/usuarios?nova_senha=${encodeURIComponent(senha)}&para=${encodeURIComponent(data.user?.email ?? "")}`);
}

export async function alterarUsuario(f: FormData) {
  const { supabase, perfil } = await exigirAdmin();
  const id = txt(f, "id")!;
  if (id === perfil.id) falha("/usuarios", "O Administrador não pode mudar o próprio perfil por aqui.");
  const papel = txt(f, "papel");
  if (!papelValido(papel)) falha("/usuarios", "Perfil inválido.");
  const { error } = await supabase.from("perfis").update({
    nome: txt(f, "nome"), cargo: txt(f, "cargo") ?? "", papel, ativo: f.get("ativo") === "sim",
  }).eq("id", id);
  if (error) falha("/usuarios", erroBanco(error));
  revalidatePath("/usuarios");
  sucesso("/usuarios", "Usuário atualizado.");
}

export async function salvarConfiguracoes(f: FormData) {
  const { supabase } = await exigirAdmin();
  const { error } = await supabase.from("configuracoes").update({
    nome: txt(f, "nome"), cnpj: txt(f, "cnpj"), sede: txt(f, "sede"), chaves_pix: txt(f, "chaves_pix") ?? "",
    estatuto: txt(f, "estatuto") ?? "", mandato: txt(f, "mandato") ?? "",
    capacidade_mensal_kits: int(f, "capacidade_mensal_kits") ?? 5,
    custo_medio_kit: dinheiro(f, "custo_medio_kit") ?? 0, custo_base: txt(f, "custo_base") ?? "",
    atualizado_em: new Date().toISOString(),
  }).eq("id", 1);
  if (error) falha("/usuarios", erroBanco(error));
  revalidatePath("/", "layout");
  sucesso("/usuarios", "Configurações salvas.");
}
