import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

const TIPOS = ["application/pdf", "image/jpeg", "image/png", "image/webp", "image/heic"];

/** Envia um arquivo do formulário para o Storage e devolve o caminho salvo. */
export async function enviarArquivo(
  supabase: SupabaseClient,
  bucket: "atendimentos" | "financeiro",
  pasta: string,
  arquivo: FormDataEntryValue | null,
): Promise<string | null> {
  if (!arquivo || typeof arquivo === "string" || arquivo.size === 0) return null;
  if (!TIPOS.includes(arquivo.type)) throw new Error("Envie um PDF ou uma foto (JPG, PNG).");
  if (arquivo.size > 20 * 1024 * 1024) throw new Error("O arquivo passa de 20 MB.");
  const ext = (arquivo.name.split(".").pop() || "pdf").toLowerCase().replace(/[^a-z0-9]/g, "");
  const caminho = `${pasta}/${new Date().toISOString().slice(0, 10)}-${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(bucket).upload(caminho, arquivo, {
    contentType: arquivo.type,
    upsert: false,
  });
  if (error) throw new Error("Não foi possível enviar o arquivo: " + error.message);
  return caminho;
}
