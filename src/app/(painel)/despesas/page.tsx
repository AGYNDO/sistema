import Link from "next/link";
import { sessao } from "@/lib/sessao";
import { anoAtual, brl, data, soma } from "@/lib/formato";
import { Aviso, Cabecalho, Kpi, LinkArquivo, Tabela } from "@/components/ui";
import { BotaoConfirmar } from "@/components/BotaoConfirmar";
import { excluirDespesa } from "@/app/acoes/financeiro";

export default async function Despesas({ searchParams }: { searchParams: Promise<{ ano?: string; ok?: string; erro?: string }> }) {
  const { supabase, admin } = await sessao();
  const busca = await searchParams;
  const ano = Number(busca.ano) || anoAtual();
  const { data: lista } = await supabase.from("despesas").select("*").gte("data", `${ano}-01-01`).lte("data", `${ano}-12-31`).order("data", { ascending: false });
  const cab: (string | { t: string; n?: boolean })[] = ["Data", "Categoria", "Fornecedor", "Comprovante", { t: "Valor", n: true }];
  if (admin) cab.push({ t: "Ações", n: true });
  return (
    <>
      <Cabecalho titulo="Despesas" sub="Cada saída tem nota fiscal, recibo ou extrato anexado, guardado por 10 anos (arts. 37, IV, e 46, IV, do estatuto). Sem comprovante a despesa não é salva.">
        {admin && <Link className="btn" href="/despesas/nova">Registrar despesa</Link>}
      </Cabecalho>
      <Aviso busca={busca} />
      <div className="kpis">
        <Kpi hi v={brl(soma(lista ?? [], (d) => d.valor))} t={`total em ${ano}`} />
        <Kpi v={String(lista?.length ?? 0)} t="lançamentos" />
        <Kpi v="100%" t="com comprovante anexado (obrigatório)" />
      </div>
      <form className="fl"><input name="ano" type="number" defaultValue={ano} aria-label="Ano" style={{ width: 110 }} /><button className="btn sec">Ver ano</button></form>
      <Tabela cab={cab} vazio="Nenhuma despesa registrada neste período."
        linhas={(lista ?? []).map((d) => {
          const c = [data(d.data), <span key="c">{d.categoria}{d.autorizacao && <><br /><span className="mut">Autorização: {d.autorizacao}</span></>}</span>, d.fornecedor,
            <LinkArquivo key="a" b="financeiro" p={d.comprovante_path}>{d.documento}</LinkArquivo>, brl(d.valor)];
          if (admin) c.push(<form key="x" action={excluirDespesa}><input type="hidden" name="id" value={d.id} />
            <BotaoConfirmar texto="Excluir" pergunta="Excluir esta despesa? O comprovante continua guardado e a exclusão fica no histórico." /></form>);
          return { k: d.id, c };
        })} />
    </>
  );
}
