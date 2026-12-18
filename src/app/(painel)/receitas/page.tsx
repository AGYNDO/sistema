import Link from "next/link";
import { sessao } from "@/lib/sessao";
import { anoAtual, brl, data, soma } from "@/lib/formato";
import { FONTES_RECEITA } from "@/lib/constantes";
import { Aviso, Cabecalho, Kpi, LinkArquivo, Tabela } from "@/components/ui";
import { BotaoConfirmar } from "@/components/BotaoConfirmar";
import { excluirReceita } from "@/app/acoes/financeiro";

export default async function Receitas({ searchParams }: { searchParams: Promise<{ fonte?: string; ano?: string; ok?: string; erro?: string }> }) {
  const { supabase, admin } = await sessao();
  const busca = await searchParams;
  const ano = Number(busca.ano) || anoAtual();
  let q = supabase.from("receitas").select("*").gte("data", `${ano}-01-01`).lte("data", `${ano}-12-31`).order("data", { ascending: false });
  if (busca.fonte) q = q.eq("fonte", busca.fonte);
  const { data: todas } = await supabase.from("receitas").select("fonte, valor").gte("data", `${ano}-01-01`).lte("data", `${ano}-12-31`);
  const { data: lista } = await q;
  const cab: (string | { t: string; n?: boolean })[] = ["Data", "Fonte", "Origem", "Comprovante", { t: "Valor", n: true }];
  if (admin) cab.push({ t: "Ações", n: true });
  return (
    <>
      <Cabecalho titulo="Receitas" sub={`Todas as entradas de ${ano}, por fonte. PIX recebidos pela chave CNPJ e pelo e-mail da associação. Doações em bens entram pelo valor estimado e não somam no caixa.`}>
        {admin && <Link className="btn" href="/receitas/nova">Registrar receita</Link>}
      </Cabecalho>
      <Aviso busca={busca} />
      <div className="kpis">
        {FONTES_RECEITA.map((f) => {
          const v = soma((todas ?? []).filter((r) => r.fonte === f), (r) => r.valor);
          return v > 0 ? <Kpi key={f} v={brl(v)} t={f + (f === "Doação em bens" ? " (estimado, fora do caixa)" : "")} /> : null;
        })}
        <Kpi hi v={brl(soma((todas ?? []).filter((r) => r.fonte !== "Doação em bens"), (r) => r.valor))} t={`total em dinheiro em ${ano}`} />
      </div>
      <form className="fl">
        <select name="fonte" defaultValue={busca.fonte ?? ""} aria-label="Fonte"><option value="">Todas as fontes</option>{FONTES_RECEITA.map((f) => <option key={f}>{f}</option>)}</select>
        <input name="ano" type="number" defaultValue={ano} aria-label="Ano" style={{ width: 110 }} />
        <button className="btn sec">Filtrar</button>
      </form>
      <Tabela cab={cab} vazio="Nenhuma receita registrada neste período."
        linhas={(lista ?? []).map((r) => {
          const c = [data(r.data), r.fonte, r.origem || "—",
            r.comprovante_path ? <LinkArquivo key="c" b="financeiro" p={r.comprovante_path}>Ver</LinkArquivo> : <span key="c" className="mut">—</span>,
            brl(r.valor)];
          if (admin) c.push(<form key="d" action={excluirReceita}><input type="hidden" name="id" value={r.id} />
            <BotaoConfirmar texto="Excluir" pergunta="Excluir esta receita? A exclusão fica registrada no histórico." /></form>);
          return { k: r.id, c };
        })} />
    </>
  );
}
