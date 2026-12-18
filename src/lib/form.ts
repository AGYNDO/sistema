import { redirect } from "next/navigation";

export const txt = (f: FormData, k: string) => {
  const v = String(f.get(k) ?? "").trim();
  return v === "" ? null : v;
};
export const int = (f: FormData, k: string) => {
  const v = txt(f, k);
  return v === null ? null : Number.parseInt(v, 10);
};
/** Aceita "1.234,56", "1234,56" ou "1234.56". */
export const dinheiro = (f: FormData, k: string) => {
  let v = txt(f, k);
  if (v === null) return null;
  v = v.replace(/[R$\s]/g, "");
  if (v.includes(",")) v = v.replace(/\./g, "").replace(",", ".");
  const n = Number(v);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
};

export const falha = (caminho: string, msg: string): never =>
  redirect(`${caminho}${caminho.includes("?") ? "&" : "?"}erro=${encodeURIComponent(msg)}`);
export const sucesso = (caminho: string, msg: string): never =>
  redirect(`${caminho}${caminho.includes("?") ? "&" : "?"}ok=${encodeURIComponent(msg)}`);

/** Traduz erros do banco para português simples. */
export function erroBanco(e: { message: string; code?: string } | null): string {
  if (!e) return "";
  if (e.code === "23503") return "Este registro está ligado a outros (por exemplo, entregas de uma família) e não pode ser excluído antes deles.";
  if (e.code === "23514") return "Algum campo obrigatório ficou vazio ou com valor inválido.";
  if (e.code === "23502") return "Preencha todos os campos obrigatórios.";
  if (e.code === "42501") return "Seu perfil não tem permissão para isso.";
  return "Não foi possível salvar: " + e.message;
}
