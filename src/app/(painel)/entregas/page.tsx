import Link from "next/link";
import { sessao } from "@/lib/sessao";
import { anoAtual, data, num } from "@/lib/formato";
import { STATUS_TERMO, TIPOS_ENTREGA } from "@/lib/constantes";
import { Aviso, Cabecalho, Kpi, LinkArquivo, Pill, Tabela } from "@/components/ui";
import { BotaoConfirmar, BotaoSalvar } from "@/components/BotaoConfirmar";
import { TermosInstitucionais } from "@/components/TermosInstitucionais";
import { anexarTermoEntrega, excluirEntrega } from "@/app/acoes/atendimentos";

type Busca = { tipo?: string; termo?: string; ok?: string; erro?: string };

export default async function Entregas({ searchParams }: { searchParams: Promise<Busca> }) {
  const { supabase, admin } = await sessao();
  const busca = await searchParams;
  const [{ data: kits }, { data: ind }] = await Promise.all([
    supabase.from("kit_composicoes").select("*").order("vigente_desde", { ascending: false }),
    supabase.rpc("indicadores", { p_ano: anoAtual() }),
  ]);
  const i = (ind ?? {}) as Record<string, number>;

  let lista = null;
  if (admin) {
    let q = supabase.from("entregas").select("*, familias(id, nome_mae)").order("data", { ascending: false }).limit(500);
    if (busca.tipo) q = q.eq("tipo", busca.tipo);
    if (busca.termo) q = q.eq("termo_status", busca.termo);
    lista = (await q).data ?? [];
  }

  return (
    <>
      <Cabecalho titulo="Entregas e termos de recebimento" sub={`Kits de enxoval na maternidade (HEMNSL), cestas básicas e ações pontuais. Capacidade: ${i.capacidade_mensal ?? 5} kits por mês; o que passar disso é entrega eventual.`}>
        {admin && <Link className="btn" href="/entregas/nova">Registrar entrega</Link>}
      </Cabecalho>
      <Aviso busca={busca} />
      <div className="kpis">
        <Kpi hi v={num(i.kits)} t={`kits de enxoval em ${anoAtual()}`} />
        <Kpi v={num(i.cestas)} t="cestas básicas" />
        <Kpi v={num(i.acoes_pontuais)} t="itens/crianças em ações pontuais" />
        <Kpi v={num(i.termos_pendentes)} t="termos individuais pendentes" />
      </div>
      <div className="grid2">
        <div className="card"><h2>Termo individual (mãe)</h2>
          <p style={{ marginTop: 0 }}>Cada kit tem o <b>Termo de Recebimento de Kit Enxoval</b>, assinado pela mãe, com a conferência dos itens e a autorização de uso dos dados (LGPD). Fica anexado à entrega e só o Administrador vê.</p></div>
        <div className="card"><h2>Composição do kit por período</h2>
          {kits?.map((k) => (
            <details key={k.id}><summary>Desde {data(k.vigente_desde)}: {k.descricao}</summary>
              <p className="mut">{(k.itens as string[]).join("; ")}.<br />Fonte: {k.origem}</p></details>
          ))}
        </div>
      </div>
      <TermosInstitucionais supabase={supabase} admin={admin} />
      {admin && lista && (
        <div className="card">
          <h2>Entregas registradas</h2>
          <form className="fl">
            <select name="tipo" defaultValue={busca.tipo ?? ""} aria-label="Tipo"><option value="">Todos os tipos</option>{TIPOS_ENTREGA.map((t) => <option key={t}>{t}</option>)}</select>
            <select name="termo" defaultValue={busca.termo ?? ""} aria-label="Termo"><option value="">Todos os termos</option>{STATUS_TERMO.map((t) => <option key={t}>{t}</option>)}</select>
            <button className="btn sec">Filtrar</button>
          </form>
          <Tabela
            cab={["Data", "Tipo", "Para quem", "Itens", "Termo", { t: "Ações", n: true }]}
            vazio="Nenhuma entrega encontrada."
            linhas={lista.map((e) => {
              const f = e.familias as { id: number; nome_mae: string } | null;
              return {
                k: e.id,
                c: [
                  data(e.data), e.tipo,
                  f ? <Link key="f" href={`/familias/${f.id}`}>{f.nome_mae}</Link>
                    : <span key="f" className="mut">{e.termo_id ? `Pelo termo institucional (${e.quantidade})` : `Coletiva (${e.quantidade})`}</span>,
                  <span key="i">{e.quantidade > 1 && e.familia_id ? `${e.quantidade} × ` : ""}{e.itens}<br /><span className="mut">{e.local}</span></span>,
                  e.termo_path ? <LinkArquivo key="t" b="atendimentos" p={e.termo_path}><Pill t="Assinado" /></LinkArquivo>
                    : e.termo_status === "Pendente" ? (
                      <form key="t" action={anexarTermoEntrega} className="fl" style={{ margin: 0 }}>
                        <input type="hidden" name="id" value={e.id} />
                        <Pill t="Pendente" />
                        <input type="file" name="termo" accept="application/pdf,image/*" required aria-label="Termo assinado" style={{ maxWidth: 210, minHeight: 34, padding: 4, fontSize: 13 }} />
                        <BotaoSalvar texto="Anexar" />
                      </form>
                    ) : <Pill key="t" t={e.termo_status} />,
                  <form key="d" action={excluirEntrega}><input type="hidden" name="id" value={e.id} />
                    <BotaoConfirmar texto="Excluir" pergunta="Excluir esta entrega? A exclusão fica registrada no histórico." /></form>,
                ],
              };
            })}
          />
        </div>
      )}
      {!admin && <p className="note">A lista de entregas com nomes das mães é restrita ao Administrador (LGPD). Os números acima e os termos institucionais estão disponíveis para todos.</p>}
    </>
  );
}
