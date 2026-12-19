"use server";
import { revalidatePath } from "next/cache";
import { exigirAdmin } from "@/lib/sessao";
import { enviarArquivo } from "@/lib/arquivos";
import { dinheiro, erroBanco, falha, int, sucesso, txt } from "@/lib/form";
import { brl, hoje } from "@/lib/formato";

// ---------------- Receitas e contribuições ----------------
export async function salvarReceita(f: FormData) {
  const { supabase } = await exigirAdmin();
  const contribuicao = f.get("contribuicao") === "1";
  const volta = contribuicao ? "/associados/nova" : "/receitas/nova";
  // Doação em bens sem valor conhecido pode ficar com valor 0 (só registra a doação).
  const bens = !contribuicao && txt(f, "fonte") === "Doação em bens";
  const valor = dinheiro(f, "valor") ?? (bens ? 0 : null);
  if (valor === null || valor < 0 || (valor === 0 && !bens)) falha(volta, "Informe o valor.");
  let comprovante: string | null = null;
  try {
    comprovante = await enviarArquivo(supabase, "financeiro", "receitas", f.get("comprovante"));
  } catch (e) {
    falha(volta, (e as Error).message);
  }
  const associado_id = contribuicao ? int(f, "associado_id") : null;
  let origem = txt(f, "origem") ?? "";
  if (contribuicao) {
    if (!associado_id) falha(volta, "Escolha o associado.");
    const { data: a } = await supabase.from("associados").select("nome").eq("id", associado_id!).single();
    origem = a?.nome ?? "";
  }
  const { error } = await supabase.from("receitas").insert({
    data: txt(f, "data"),
    fonte: contribuicao ? "Contribuição voluntária de associado" : txt(f, "fonte"),
    origem,
    associado_id,
    valor,
    comprovante_path: comprovante,
    observacao: txt(f, "observacao"),
  });
  if (error) falha(volta, erroBanco(error));
  revalidatePath("/receitas");
  revalidatePath("/associados");
  sucesso(contribuicao ? "/associados" : "/receitas", "Receita registrada no histórico.");
}

export async function excluirReceita(f: FormData) {
  const { supabase } = await exigirAdmin();
  const volta = txt(f, "volta") ?? "/receitas";
  const { error } = await supabase.from("receitas").delete().eq("id", int(f, "id")!);
  if (error) falha(volta, erroBanco(error));
  revalidatePath(volta);
  sucesso(volta, "Receita excluída. A exclusão ficou registrada no histórico.");
}

export async function marcarAgradecido(f: FormData) {
  const { supabase } = await exigirAdmin();
  const { data, error } = await supabase
    .from("receitas")
    .update({ agradecido_em: hoje() })
    .eq("id", int(f, "id")!)
    .select("origem, valor")
    .single();
  if (error) falha("/associados", erroBanco(error));
  revalidatePath("/associados");
  sucesso("/associados", `Agradecimento a ${data!.origem} (${brl(data!.valor)}) registrado.`);
}

// ---------------- Associados ----------------
export async function salvarAssociado(f: FormData) {
  const { supabase } = await exigirAdmin();
  const id = int(f, "id");
  const nome = txt(f, "nome");
  if (!nome) falha("/associados", "Informe o nome do associado.");
  const dados = { nome, email: txt(f, "email"), telefone: txt(f, "telefone"), admitido_em: txt(f, "admitido_em"), ativo: f.get("ativo") !== "nao" };
  const { error } = id
    ? await supabase.from("associados").update(dados).eq("id", id)
    : await supabase.from("associados").insert(dados);
  if (error) falha("/associados", erroBanco(error));
  revalidatePath("/associados");
  sucesso("/associados", id ? "Associado atualizado." : "Associado cadastrado.");
}

// ---------------- Despesas ----------------
export async function salvarDespesa(f: FormData) {
  const { supabase } = await exigirAdmin();
  const volta = "/despesas/nova";
  const valor = dinheiro(f, "valor");
  if (!valor || valor <= 0) falha(volta, "Informe o valor.");
  if (!txt(f, "documento")) falha(volta, "Informe o número da nota fiscal, recibo ou extrato.");
  const categoria = txt(f, "categoria");
  if (categoria?.startsWith("Ressarcimento") && !txt(f, "autorizacao"))
    falha(volta, "Ressarcimento a dirigente exige autorização prévia da Diretoria (art. 22, § 4º). Informe a autorização.");
  let comprovante: string | null = null;
  try {
    comprovante = await enviarArquivo(supabase, "financeiro", "despesas", f.get("comprovante"));
  } catch (e) {
    falha(volta, (e as Error).message);
  }
  if (!comprovante) falha(volta, "Sem comprovante a despesa não é salva. Anexe a nota, recibo ou extrato.");
  const { error } = await supabase.from("despesas").insert({
    data: txt(f, "data"),
    categoria,
    fornecedor: txt(f, "fornecedor"),
    documento: txt(f, "documento"),
    valor,
    comprovante_path: comprovante,
    autorizacao: txt(f, "autorizacao"),
    observacao: txt(f, "observacao"),
  });
  if (error) falha(volta, erroBanco(error));
  revalidatePath("/despesas");
  sucesso("/despesas", "Despesa registrada com o comprovante.");
}

export async function excluirDespesa(f: FormData) {
  const { supabase } = await exigirAdmin();
  const { error } = await supabase.from("despesas").delete().eq("id", int(f, "id")!);
  if (error) falha("/despesas", erroBanco(error));
  revalidatePath("/despesas");
  sucesso("/despesas", "Despesa excluída. O comprovante continua guardado e a exclusão ficou no histórico.");
}

// ---------------- Relatórios, pareceres e balanços ----------------
export async function salvarDocumentoFiscal(f: FormData) {
  const { supabase } = await exigirAdmin();
  const volta = "/relatorios/novo";
  let arquivo: string | null = null;
  try {
    arquivo = await enviarArquivo(supabase, "financeiro", "relatorios", f.get("arquivo"));
  } catch (e) {
    falha(volta, (e as Error).message);
  }
  if (!arquivo) falha(volta, "Anexe o documento assinado.");
  const tipo = txt(f, "tipo");
  const { error } = await supabase.from("documentos_fiscais").insert({
    ano: int(f, "ano"),
    semestre: int(f, "semestre"),
    tipo,
    data_documento: txt(f, "data_documento"),
    resultado: tipo === "Parecer do Conselho Fiscal" ? txt(f, "resultado") : null,
    arquivo_path: arquivo,
    observacao: txt(f, "observacao"),
  });
  if (error) falha(volta, erroBanco(error));
  revalidatePath("/relatorios");
  sucesso("/relatorios", "Documento anexado e registrado no histórico.");
}
