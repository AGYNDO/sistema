import { dataHora } from "@/lib/formato";
import { Tabela } from "./ui";

type A = { quando: string; usuario_nome: string; acao: string; modulo: string; resumo: string };
export function TabelaAuditoria({ linhas }: { linhas: A[] }) {
  return (
    <Tabela
      cab={["Quando", "Quem", "Ação", "Módulo", "Detalhe"]}
      vazio="Nenhuma alteração registrada ainda."
      linhas={linhas.map((a, k) => ({
        k,
        c: [<span key="q" style={{ whiteSpace: "nowrap" }}>{dataHora(a.quando)}</span>, a.usuario_nome, a.acao, a.modulo, a.resumo],
      }))}
    />
  );
}
