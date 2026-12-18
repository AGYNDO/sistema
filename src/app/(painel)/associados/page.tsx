import Link from "next/link";
import { sessao } from "@/lib/sessao";
import { anoAtual, brl, data, soma } from "@/lib/formato";
import { Aviso, Cabecalho, Kpi, Pill, Tabela } from "@/components/ui";
import { BotaoConfirmar, BotaoSalvar } from "@/components/BotaoConfirmar";
import { excluirReceita, marcarAgradecido, salvarAssociado } from "@/app/acoes/financeiro";

export default async function Associados({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const { supabase, admin } = await sessao();
  const ano = anoAtual();
  const [{ data: contr }, { data: assoc }] = await Promise.all([
    supabase.from("receitas").select("*").eq("fonte", "Contribuição voluntária de associado").order("data", { ascending: false }).limit(300),
    supabase.from("associados").select("*").order("nome"),
  ]);
  const doAno = (contr ?? []).filter((c) => c.data.startsWith(String(ano)));
  const cab: (string | { t: string; n?: boolean })[] = ["Data", "Associado", { t: "Valor", n: true }, "Agradecimento"];
  if (admin) cab.push({ t: "Ações", n: true });
  return (
    <>
      <Cabecalho titulo="Contribuições voluntárias de associados"
        sub="O estatuto não prevê mensalidade. O sistema só registra e agradece o que cada associado decidiu doar. Não existe cobrança, atraso nem inadimplência, e nenhum direito do associado depende de contribuir.">
        {admin && <Link className="btn" href="/associados/nova">Registrar contribuição</Link>}
      </Cabecalho>
      <Aviso busca={await searchParams} />
      <div className="kpis">
        <Kpi hi v={brl(soma(doAno, (c) => c.valor))} t={`recebido de associados em ${ano}`} />
        <Kpi v={String(new Set(doAno.map((c) => c.associado_id)).size)} t="associados que contribuíram no ano" />
        <Kpi v={String(doAno.length)} t="contribuições no ano" />
      </div>
      <div className="card"><h2>Contribuições recebidas</h2>
        <Tabela cab={cab} vazio="Nenhuma contribuição registrada."
          linhas={(contr ?? []).map((r) => {
            const c = [data(r.data), r.origem, brl(r.valor),
              r.agradecido_em ? <span key="a"><Pill t="Agradecido" /> <span className="mut">{data(r.agradecido_em)}</span></span>
                : admin ? <form key="a" action={marcarAgradecido}><input type="hidden" name="id" value={r.id} /><BotaoSalvar texto="Marcar como agradecido" /></form>
                  : <Pill key="a" t="A enviar" />];
            if (admin) c.push(<form key="d" action={excluirReceita}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="volta" value="/associados" />
              <BotaoConfirmar texto="Excluir" pergunta="Excluir esta contribuição? A exclusão fica registrada no histórico." /></form>);
            return { k: r.id, c };
          })} />
        <p className="note">Não há lista de quem “deixou de pagar”: quem não contribuiu simplesmente não aparece.</p>
      </div>
      <div className="card"><h2>Quadro de associados</h2>
        <Tabela cab={["Nome", "Admissão", "Situação"]} vazio="Nenhum associado cadastrado ainda."
          linhas={(assoc ?? []).map((a) => ({ k: a.id, c: [a.nome, data(a.admitido_em) || "—", a.ativo ? <Pill key="s" t="Ativa" /> : <Pill key="s" t="Encerrada" />] }))} />
        {admin && (
          <details style={{ marginTop: 12 }}><summary className="btn sec sm" style={{ display: "inline-flex" }}>Cadastrar associado</summary>
            <form className="form" action={salvarAssociado} style={{ marginTop: 10 }}>
              <label htmlFor="nome">Nome *</label><input id="nome" name="nome" required />
              <div className="linha">
                <div><label htmlFor="email">E-mail</label><input id="email" name="email" type="email" /></div>
                <div><label htmlFor="telefone">Telefone</label><input id="telefone" name="telefone" /></div>
              </div>
              <label htmlFor="admitido_em">Data de admissão</label><input id="admitido_em" name="admitido_em" type="date" />
              <div className="mact"><BotaoSalvar /></div>
            </form>
          </details>
        )}
      </div>
    </>
  );
}
