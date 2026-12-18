"use server";
import { revalidatePath } from "next/cache";
import { exigirAdmin } from "@/lib/sessao";
import { enviarArquivo } from "@/lib/arquivos";
import { erroBanco, falha, int, sucesso, txt } from "@/lib/form";

// ---------------- Famílias ----------------
function dadosFamilia(f: FormData) {
  return {
    nome_mae: txt(f, "nome_mae"),
    idade_mae: int(f, "idade_mae"),
    nome_bebe: txt(f, "nome_bebe"),
    nascimento_bebe: txt(f, "nascimento_bebe"),
    telefone: txt(f, "telefone"),
    endereco: txt(f, "endereco"),
    bairro: txt(f, "bairro"),
    cidade: txt(f, "cidade") ?? "Goiânia",
    observacoes: txt(f, "observacoes"),
    lgpd_assinado_em: txt(f, "lgpd_assinado_em"),
  };
}

export async function salvarFamilia(f: FormData) {
  const { supabase } = await exigirAdmin();
  const id = int(f, "id");
  const volta = id ? `/familias/${id}/editar` : "/familias/nova";
  const d = dadosFamilia(f);
  if (!d.nome_mae) falha(volta, "Informe o nome da mãe.");
  if (!d.lgpd_assinado_em || f.get("lgpd_ok") !== "on")
    falha(volta, "Sem o consentimento LGPD assinado a ficha não pode ser salva. Marque a confirmação e informe a data.");
  let termo: string | null = null;
  try {
    termo = await enviarArquivo(supabase, "atendimentos", "lgpd", f.get("termo_lgpd"));
  } catch (e) {
    falha(volta, (e as Error).message);
  }
  const registro = termo ? { ...d, termo_lgpd_path: termo } : d;
  const q = id
    ? supabase.from("familias").update(registro).eq("id", id).select("id").single()
    : supabase.from("familias").insert(registro).select("id").single();
  const { data, error } = await q;
  if (error) falha(volta, erroBanco(error));
  revalidatePath("/familias");
  sucesso(`/familias/${data!.id}`, id ? "Ficha atualizada e registrada no histórico." : "Família cadastrada e registrada no histórico.");
}

export async function excluirFamilia(f: FormData) {
  const { supabase } = await exigirAdmin();
  const id = int(f, "id");
  const { error } = await supabase.from("familias").delete().eq("id", id!);
  if (error) falha(`/familias/${id}`, erroBanco(error));
  revalidatePath("/familias");
  sucesso("/familias", "Ficha excluída. A exclusão ficou registrada no histórico.");
}

// ---------------- Entregas ----------------
export async function salvarEntrega(f: FormData) {
  const { supabase } = await exigirAdmin();
  const volta = "/entregas/nova";
  const tipo = txt(f, "tipo");
  const familia_id = int(f, "familia_id");
  if ((tipo === "Kit enxoval" || tipo === "Cesta básica") && !familia_id)
    falha(volta, "Kit e cesta são entregas individuais: escolha a família.");
  let termo: string | null = null;
  try {
    termo = await enviarArquivo(supabase, "atendimentos", "termos-individuais", f.get("termo"));
  } catch (e) {
    falha(volta, (e as Error).message);
  }
  const { error } = await supabase.from("entregas").insert({
    data: txt(f, "data"),
    tipo,
    familia_id,
    quantidade: int(f, "quantidade") ?? 1,
    itens: txt(f, "itens") ?? "",
    local: txt(f, "local") ?? "",
    termo_status: termo ? "Assinado" : txt(f, "termo_status") ?? "Pendente",
    termo_path: termo,
    avaliacao: int(f, "avaliacao"),
    sugestao: txt(f, "sugestao"),
  });
  if (error) falha(volta, erroBanco(error));
  revalidatePath("/entregas");
  sucesso(familia_id ? `/familias/${familia_id}` : "/entregas", "Entrega registrada no histórico.");
}

export async function anexarTermoEntrega(f: FormData) {
  const { supabase } = await exigirAdmin();
  const id = int(f, "id");
  let termo: string | null = null;
  try {
    termo = await enviarArquivo(supabase, "atendimentos", "termos-individuais", f.get("termo"));
  } catch (e) {
    falha("/entregas", (e as Error).message);
  }
  if (!termo) falha("/entregas", "Escolha o arquivo do termo assinado.");
  const { error } = await supabase.from("entregas").update({ termo_path: termo, termo_status: "Assinado" }).eq("id", id!);
  if (error) falha("/entregas", erroBanco(error));
  revalidatePath("/entregas");
  sucesso("/entregas", "Termo anexado. A entrega passou para \"Assinado\".");
}

export async function excluirEntrega(f: FormData) {
  const { supabase } = await exigirAdmin();
  const { error } = await supabase.from("entregas").delete().eq("id", int(f, "id")!);
  if (error) falha("/entregas", erroBanco(error));
  revalidatePath("/entregas");
  sucesso("/entregas", "Entrega excluída. A exclusão ficou registrada no histórico.");
}

// ---------------- Termos institucionais (HEMNSL) ----------------
export async function salvarTermoInstitucional(f: FormData) {
  const { supabase } = await exigirAdmin();
  const volta = "/entregas/termo-institucional";
  let arquivo: string | null = null;
  try {
    arquivo = await enviarArquivo(supabase, "financeiro", "termos-institucionais", f.get("arquivo"));
  } catch (e) {
    falha(volta, (e as Error).message);
  }
  const { data, error } = await supabase.from("termos_institucionais").insert({
    instituicao: txt(f, "instituicao") ?? "HEMNSL – Serviço Social",
    periodo_inicio: txt(f, "periodo_inicio"),
    periodo_fim: txt(f, "periodo_fim"),
    assinado_em: txt(f, "assinado_em"),
    assinado_por: txt(f, "assinado_por"),
    composicao_kit: txt(f, "composicao_kit"),
    observacao: txt(f, "observacao"),
    arquivo_path: arquivo,
  }).select("id").single();
  if (error) falha(volta, erroBanco(error));
  const itens = [0, 1, 2, 3, 4, 5]
    .map((k) => ({ termo_id: data!.id, mes: txt(f, `mes_${k}`), bens: txt(f, `bens_${k}`), quantidade: txt(f, `qtd_${k}`) }))
    .filter((i) => i.mes && i.bens && i.quantidade)
    .map((i) => ({ ...i, mes: `${i.mes}-01` }));
  if (itens.length) {
    const r = await supabase.from("termo_itens").insert(itens);
    if (r.error) falha(volta, erroBanco(r.error));
  }
  revalidatePath("/entregas");
  sucesso("/entregas", "Termo institucional registrado.");
}

export async function anexarPdfTermoInstitucional(f: FormData) {
  const { supabase } = await exigirAdmin();
  let arquivo: string | null = null;
  try {
    arquivo = await enviarArquivo(supabase, "financeiro", "termos-institucionais", f.get("arquivo"));
  } catch (e) {
    falha("/entregas", (e as Error).message);
  }
  if (!arquivo) falha("/entregas", "Escolha o PDF assinado.");
  const { error } = await supabase.from("termos_institucionais").update({ arquivo_path: arquivo }).eq("id", int(f, "id")!);
  if (error) falha("/entregas", erroBanco(error));
  revalidatePath("/entregas");
  sucesso("/entregas", "PDF do termo anexado.");
}

// ---------------- Encaminhamentos ----------------
export async function salvarEncaminhamento(f: FormData) {
  const { supabase } = await exigirAdmin();
  const volta = "/encaminhamentos/novo";
  const destino = txt(f, "destino") === "Outro" ? txt(f, "destino_outro") : txt(f, "destino");
  const motivo = txt(f, "motivo") === "Outro" ? txt(f, "motivo_outro") : txt(f, "motivo");
  if (!destino || !motivo) falha(volta, "Informe para onde e por qual motivo.");
  const { error } = await supabase.from("encaminhamentos").insert({
    data: txt(f, "data"),
    familia_id: int(f, "familia_id"),
    destino,
    motivo,
    status: "Aguardando retorno",
  });
  if (error) falha(volta, erroBanco(error));
  revalidatePath("/encaminhamentos");
  sucesso("/encaminhamentos", "Encaminhamento registrado.");
}

export async function atualizarEncaminhamento(f: FormData) {
  const { supabase } = await exigirAdmin();
  const { error } = await supabase
    .from("encaminhamentos")
    .update({ status: txt(f, "status"), retorno: txt(f, "retorno") })
    .eq("id", int(f, "id")!);
  if (error) falha("/encaminhamentos", erroBanco(error));
  revalidatePath("/encaminhamentos");
  sucesso("/encaminhamentos", "Retorno atualizado.");
}

export async function excluirEncaminhamento(f: FormData) {
  const { supabase } = await exigirAdmin();
  const { error } = await supabase.from("encaminhamentos").delete().eq("id", int(f, "id")!);
  if (error) falha("/encaminhamentos", erroBanco(error));
  revalidatePath("/encaminhamentos");
  sucesso("/encaminhamentos", "Encaminhamento excluído.");
}
