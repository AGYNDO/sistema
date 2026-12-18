import Link from "next/link";
import { sessao } from "@/lib/sessao";
import { data } from "@/lib/formato";
import { STATUS_ENCAMINHAMENTO } from "@/lib/constantes";
import { Aviso, Bloqueado, Cabecalho, Pill, Tabela } from "@/components/ui";
import { BotaoConfirmar, BotaoSalvar } from "@/components/BotaoConfirmar";
import { atualizarEncaminhamento, excluirEncaminhamento } from "@/app/acoes/atendimentos";

export default async function Encaminhamentos({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const { supabase, admin } = await sessao();
  if (!admin) return <Bloqueado />;
  const { data: lista } = await supabase.from("encaminhamentos").select("*, familias(id, nome_mae)").order("data", { ascending: false });
  return (
    <>
      <Cabecalho titulo="Encaminhamentos ao CRAS" sub="Famílias encaminhadas à rede socioassistencial do município, com o retorno de cada caso.">
        <Link className="btn" href="/encaminhamentos/novo">Novo encaminhamento</Link>
      </Cabecalho>
      <Aviso busca={await searchParams} />
      <Tabela
        cab={["Data", "Família", "Para", "Motivo", "Retorno", { t: "Ações", n: true }]}
        vazio="Nenhum encaminhamento registrado."
        linhas={(lista ?? []).map((e) => {
          const f = e.familias as { id: number; nome_mae: string } | null;
          return {
            k: e.id,
            c: [
              data(e.data),
              f ? <Link key="f" href={`/familias/${f.id}`}>{f.nome_mae}</Link> : "",
              e.destino, e.motivo,
              <details key="r"><summary><Pill t={e.status} /></summary>
                <form action={atualizarEncaminhamento} className="form" style={{ padding: 12, marginTop: 6 }}>
                  <input type="hidden" name="id" value={e.id} />
                  <label htmlFor={`st${e.id}`}>Situação</label>
                  <select id={`st${e.id}`} name="status" defaultValue={e.status}>{STATUS_ENCAMINHAMENTO.map((s) => <option key={s}>{s}</option>)}</select>
                  <label htmlFor={`rt${e.id}`}>Retorno recebido</label>
                  <input id={`rt${e.id}`} name="retorno" defaultValue={e.retorno ?? ""} />
                  <div className="mact"><BotaoSalvar texto="Atualizar" /></div>
                </form>
                {e.retorno && <span className="mut">{e.retorno}</span>}
              </details>,
              <form key="d" action={excluirEncaminhamento}><input type="hidden" name="id" value={e.id} />
                <BotaoConfirmar texto="Excluir" pergunta="Excluir este encaminhamento?" /></form>,
            ],
          };
        })}
      />
    </>
  );
}
