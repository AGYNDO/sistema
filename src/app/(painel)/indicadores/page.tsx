import { sessao } from "@/lib/sessao";
import { anoAtual, brl, MESES, num, soma } from "@/lib/formato";
import { Barras, Cabecalho, Kpi } from "@/components/ui";
import { TermosInstitucionais } from "@/components/TermosInstitucionais";
import { FONTES_RECEITA } from "@/lib/constantes";
import { ImprimirBotao } from "@/components/Imprimir";

type Ind = {
  familias_ano: number; maes_atendidas: number; kits: number; cestas: number; familias_com_cesta: number; acoes_pontuais: number;
  encaminhamentos: number; capacidade_mensal: number; kits_por_mes: number[]; idade_maes: Record<string, number>;
  cidades: Record<string, number>; bairros: [string, number][]; destinos: Record<string, number>; avaliacoes: number; nota_media: number | null;
};

export default async function Indicadores({ searchParams }: { searchParams: Promise<{ ano?: string }> }) {
  const { supabase } = await sessao();
  const ano = Number((await searchParams).ano) || anoAtual();
  const ini = `${ano}-01-01`, fim = `${ano}-12-31`;
  const [{ data: ind }, { data: rec }, { data: desp }, { data: assoc }, { data: equipe }] = await Promise.all([
    supabase.rpc("indicadores", { p_ano: ano }),
    supabase.from("receitas").select("fonte, valor").gte("data", ini).lte("data", fim),
    supabase.from("despesas").select("categoria, valor").gte("data", ini).lte("data", fim),
    supabase.from("associados").select("id", { count: "exact" }).eq("ativo", true),
    supabase.from("configuracoes").select("mandato").eq("id", 1).maybeSingle(),
  ]);
  const i = ind as Ind;
  const cap = i.capacidade_mensal ?? 5;
  const eventuais = i.kits_por_mes.reduce((s, v) => s + Math.max(0, v - cap), 0);
  const fontes = FONTES_RECEITA.map((f) => [f, soma((rec ?? []).filter((r) => r.fonte === f), (r) => r.valor)] as [string, number]).filter((x) => x[1] > 0);
  const cats: Record<string, number> = {};
  (desp ?? []).forEach((d) => (cats[d.categoria] = (cats[d.categoria] ?? 0) + Number(d.valor)));
  return (
    <>
      <Cabecalho
        titulo="Indicadores para o CMASGyn"
        sub={`Gerados automaticamente a partir dos registros, nos itens do relatório anual de atividades (Res. CNAS 14/2014). Período: 01/01/${ano} a 31/12/${ano}. Sem nomes: todos os perfis podem ver. O relatório é assinado pelo Vice-presidente (assistente social, CRESS) e pelo Presidente.`}
      >
        <form className="fl" style={{ margin: 0 }}>
          <select name="ano" defaultValue={ano} aria-label="Ano">{[anoAtual(), anoAtual() - 1, anoAtual() - 2].map((a) => <option key={a}>{a}</option>)}</select>
          <button className="btn sec">Ver ano</button>
        </form>
        <ImprimirBotao />
      </Cabecalho>
      <div className="card"><h2>1. Público atendido</h2>
        <div className="kpis">
          <Kpi hi v={num(i.familias_ano)} t="famílias cadastradas no ano" />
          <Kpi v={num(i.maes_atendidas)} t="mães que receberam entregas" />
          <Kpi v={num(i.familias_com_cesta)} t="famílias com cesta básica" />
          <Kpi v={num(i.acoes_pontuais)} t="beneficiados em ações pontuais" />
          <Kpi v={num(i.encaminhamentos)} t="encaminhamentos à rede" />
        </div>
        <h3>Idade das mães</h3>
        <Barras linhas={Object.entries(i.idade_maes).filter(([, v]) => v > 0)} />
      </div>
      <div className="grid2">
        <div className="card"><h2>2. Capacidade de atendimento</h2>
          <p className="mut" style={{ marginTop: 0 }}>Capacidade: {cap} kits de enxoval por mês. O que passa disso é entrega eventual, e as cestas dependem das doações. Realizado em {ano}: {i.kits} kits ({eventuais} eventuais) e {i.cestas} cestas.</p>
          <Barras max={Math.max(cap + 2, ...i.kits_por_mes)} linhas={MESES.map((m, k) => { const v = i.kits_por_mes[k] ?? 0; return [m, v, v > cap ? `${cap} + ${v - cap} eventual` : `${v} de ${cap}`]; })} />
        </div>
        <div className="card"><h2>5. Abrangência territorial</h2>
          <Barras cor="b2" linhas={Object.entries(i.cidades).sort((a, b) => b[1] - a[1])} />
          <h3>Bairros com mais famílias</h3>
          <Barras cor="b2" linhas={i.bairros} />
          {Object.keys(i.destinos).length > 0 && <><h3>Encaminhamentos por destino</h3><Barras cor="b2" linhas={Object.entries(i.destinos)} /></>}
        </div>
      </div>
      <TermosInstitucionais supabase={supabase} admin={false} />
      <div className="grid2">
        <div className="card"><h2>3. Recursos financeiros</h2>
          <Barras linhas={fontes.map(([f, v]) => [f, v, brl(v)])} />
          <p><b>Recursos públicos: {brl(0)}.</b> A AGYNDO é mantida só por doações. Doações em bens entram pelo valor estimado e não somam no caixa.</p>
          <h3>Aplicação</h3>
          <Barras cor="b2" linhas={Object.entries(cats).sort((a, b) => b[1] - a[1]).map(([c, v]) => [c, v, brl(v)])} />
        </div>
        <div className="card"><h2>4. Recursos humanos (equipe)</h2>
          <table><tbody>
            <tr><td>Diretoria (Presidente, Vice, Secretário, Tesoureiro)</td><td className="n"><b>4</b></td></tr>
            <tr><td>Assistente social com CRESS (Vice-presidente)</td><td className="n"><b>1</b></td></tr>
            <tr><td>Conselho Fiscal</td><td className="n"><b>3</b></td></tr>
            <tr><td>Associados ativos cadastrados</td><td className="n"><b>{assoc?.length ?? 0}</b></td></tr>
            <tr><td>Voluntários com termo de adesão</td><td className="n mut">módulo 4</td></tr>
            <tr><td>Profissionais remunerados</td><td className="n"><b>0</b></td></tr>
          </tbody></table>
          {equipe?.mandato && <p className="note">{equipe.mandato}</p>}
          <h2 style={{ marginTop: 18 }}>6. Participação dos usuários</h2>
          <p>Escuta na entrega: <b>{i.avaliacoes}</b> mães responderam à avaliação{i.nota_media ? <>, com nota média <b>{String(i.nota_media).replace(".", ",")} de 5</b></> : ""}. As sugestões registradas orientam a composição do kit.</p>
        </div>
      </div>
    </>
  );
}
