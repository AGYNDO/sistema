import Link from "next/link";
import { sessao } from "@/lib/sessao";
import { anoAtual, brl, data, soma } from "@/lib/formato";
import { Aviso, Cabecalho, LinkArquivo, Pill, Tabela } from "@/components/ui";
import { ImprimirBotao } from "@/components/Imprimir";

export default async function Relatorios({ searchParams }: { searchParams: Promise<{ ano?: string; ok?: string; erro?: string }> }) {
  const { supabase, admin } = await sessao();
  const busca = await searchParams;
  const ano = Number(busca.ano) || anoAtual();
  const ini = `${ano}-01-01`, fim = `${ano}-12-31`;
  const [{ data: rec }, { data: desp }, { data: docs }, { data: conf }, { data: ind }] = await Promise.all([
    supabase.from("receitas").select("data, valor, fonte").gte("data", ini).lte("data", fim),
    supabase.from("despesas").select("data, valor").gte("data", ini).lte("data", fim),
    supabase.from("documentos_fiscais").select("*").order("data_documento", { ascending: false }),
    supabase.from("configuracoes").select("custo_medio_kit").eq("id", 1).maybeSingle(),
    supabase.rpc("indicadores", { p_ano: ano }),
  ]);
  const kit = Number(conf?.custo_medio_kit ?? 0);
  const kpm = ((ind as { kits_por_mes?: number[] })?.kits_por_mes ?? []);
  const sem = (s: 1 | 2) => {
    const dentro = (d: string) => (s === 1 ? d <= `${ano}-06-30` : d >= `${ano}-07-01`);
    const r = (rec ?? []).filter((x) => dentro(x.data));
    const dinheiro = soma(r.filter((x) => x.fonte !== "Doação em bens"), (x) => x.valor);
    const bens = soma(r.filter((x) => x.fonte === "Doação em bens"), (x) => x.valor);
    const d = soma((desp ?? []).filter((x) => dentro(x.data)), (x) => x.valor);
    const kits = kpm.slice(s === 1 ? 0 : 6, s === 1 ? 6 : 12).reduce((a, b) => a + b, 0);
    const ds = (docs ?? []).filter((x) => x.ano === ano && x.semestre === s);
    return (
      <div className="card" key={s}><h2>{s}º semestre de {ano}</h2>
        <dl>
          <dt>Doações em dinheiro</dt><dd>{brl(dinheiro)}</dd>
          <dt>Doações em bens</dt><dd>{brl(bens)}</dd>
          <dt>Despesas</dt><dd>{brl(d)}</dd>
          <dt>Resultado</dt><dd><b>{brl(dinheiro - d)}</b></dd>
          <dt>Gratuidades concedidas</dt><dd>{brl(kits * kit)} <span className="mut">({kits} kits a {brl(kit)}; registro segregado, art. 45)</span></dd>
          <dt>Relatório do Tesoureiro</dt><dd>{ds.find((x) => x.tipo === "Relatório do Tesoureiro") ? <Pill t="Anexado" /> : <Pill t="Pendente" />}</dd>
          <dt>Parecer do Conselho Fiscal</dt><dd>{(() => { const p = ds.find((x) => x.tipo === "Parecer do Conselho Fiscal"); return p ? <Pill t={p.resultado ?? "Anexado"} /> : <Pill t="Pendente" />; })()}</dd>
        </dl>
      </div>
    );
  };
  return (
    <>
      <Cabecalho titulo="Relatórios do Tesoureiro e parecer do Conselho Fiscal"
        sub="Semestres de janeiro a junho e de julho a dezembro, porque o exercício é o ano civil (art. 3º). O Administrador anexa o relatório e o parecer assinados; o sistema registra quem anexou e quando.">
        <form className="fl" style={{ margin: 0 }}><input name="ano" type="number" defaultValue={ano} aria-label="Ano" style={{ width: 110 }} /><button className="btn sec">Ver ano</button></form>
        {admin && <Link className="btn" href="/relatorios/novo">Anexar documento assinado</Link>}
        <ImprimirBotao texto="Imprimir resumo" />
      </Cabecalho>
      <Aviso busca={busca} />
      <div className="steps" style={{ marginBottom: 18 }}>
        <div><b>1. Relatório do Tesoureiro</b><span className="mut">a cada semestre, à Diretoria e ao Conselho Fiscal (art. 37, III)</span></div>
        <div><b>2. Reunião do Conselho Fiscal</b><span className="mut">ordinária a cada semestre (art. 40), com parecer (art. 39, II)</span></div>
        <div><b>3. Balanço anual</b><span className="mut">e demonstrações contábeis, com contador (arts. 37 e 45)</span></div>
        <div><b>4. Assembleia Ordinária</b><span className="mut">aprova as contas até 30/04 (art. 26, I)</span></div>
      </div>
      <div className="grid2">{sem(1)}{sem(2)}</div>
      <div className="card"><h2>Documentos assinados</h2>
        <Tabela cab={["Data", "Documento", "Período", "Resultado", "Arquivo"]} vazio="Nenhum documento anexado ainda."
          linhas={(docs ?? []).map((x) => ({ k: x.id, c: [data(x.data_documento), x.tipo, `${x.ano}${x.semestre ? ` · ${x.semestre}º sem.` : ""}`,
            x.resultado ? <Pill key="r" t={x.resultado} /> : "—", <LinkArquivo key="a" b="financeiro" p={x.arquivo_path}>Abrir</LinkArquivo>] }))} />
      </div>
      <div className="card"><h2>Calendário sugerido para as contas de {ano}</h2>
        <p className="mut" style={{ marginTop: 0 }}>O estatuto só fixa o prazo de 30 de abril. As outras datas são uma sugestão para o parecer sair a tempo.</p>
        <Tabela cab={["Até", "O quê", "Base"]} linhas={[
          [`15/02/${ano + 1}`, "Relatório do Tesoureiro do 2º semestre", "art. 37, III"],
          [`15/03/${ano + 1}`, `Balanço e demonstrações contábeis de ${ano}`, "arts. 37, III, e 45"],
          [`31/03/${ano + 1}`, "Reunião do Conselho Fiscal e parecer sobre as contas", "arts. 39, II, e 40"],
          ["5 dias antes da AGO", "Edital de convocação afixado e divulgado", "art. 28"],
          [`30/04/${ano + 1}`, "Assembleia Geral Ordinária aprova as contas", "art. 26, I"],
        ].map((r, k) => ({ k, c: [<b key="a">{r[0]}</b>, r[1], <span key="c" className="mut">{r[2]}</span>] }))} />
      </div>
    </>
  );
}
