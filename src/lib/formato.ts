export const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
export const MESES_LONGOS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

export const brl = (v: number | string | null | undefined) =>
  Number(v ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const num = (v: number | string | null | undefined) => Number(v ?? 0).toLocaleString("pt-BR");

/** "2026-12-18" -> "18/12/2026" */
export const data = (s?: string | null) => (s ? s.slice(0, 10).split("-").reverse().join("/") : "");

export const dataHora = (s?: string | null) => {
  if (!s) return "";
  return new Date(s).toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

/** Data de hoje em Goiânia, no formato do banco (AAAA-MM-DD). */
export const hoje = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());

export const anoAtual = () => Number(hoje().slice(0, 4));

export const numeroFamilia = (id: number) => "Família nº " + String(id).padStart(4, "0");

export const soma = <T,>(lista: T[], campo: (x: T) => number | string | null) =>
  lista.reduce((s, x) => s + Number(campo(x) ?? 0), 0);
