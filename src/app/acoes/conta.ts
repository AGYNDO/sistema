"use server";
import { redirect } from "next/navigation";
import { supabaseServidor } from "@/lib/supabase/server";
import { sessao } from "@/lib/sessao";

export async function entrar(form: FormData) {
  const supabase = await supabaseServidor();
  const { error } = await supabase.auth.signInWithPassword({
    email: String(form.get("email") ?? "").trim(),
    password: String(form.get("senha") ?? ""),
  });
  if (error) redirect("/login?erro=" + encodeURIComponent("E-mail ou senha incorretos."));
  redirect("/");
}

export async function sair() {
  const supabase = await supabaseServidor();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function trocarSenha(form: FormData) {
  const { supabase, perfil } = await sessao();
  const nova = String(form.get("senha") ?? "");
  const conf = String(form.get("confirmar") ?? "");
  const volta = (m: string) => redirect("/minha-senha?erro=" + encodeURIComponent(m));
  if (nova.length < 10) volta("A senha precisa ter pelo menos 10 caracteres.");
  if (nova !== conf) volta("As duas senhas não são iguais.");
  const { error } = await supabase.auth.updateUser({ password: nova });
  if (error) volta("Não foi possível trocar a senha: " + error.message);
  // marca que a senha provisória já foi trocada
  await supabase.rpc("senha_trocada");
  redirect("/?ok=" + encodeURIComponent(`Senha alterada, ${perfil.nome.split(" ")[0]}.`));
}
