import Link from "next/link";
import { notFound } from "next/navigation";
import { sessao } from "@/lib/sessao";
import { data, numeroFamilia } from "@/lib/formato";
import { Aviso, Bloqueado, Cabecalho, LinkArquivo, Pill, Tabela } from "@/components/ui";
import { BotaoConfirmar } from "@/components/BotaoConfirmar";
import { excluirFamilia } from "@/app/acoes/atendimentos";

export default async function Ficha({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const { supabase, admin } = await sessao();
  if (!admin) return <Bloqueado />;
  const id = Number((await params).id);
  const [{ data: f }, { data: ent }, { data: enc }] = await Promise.all([
    supabase.from("familias").select("*, perfis(nome)").eq("id", id).maybeSingle(),
    supabase.from("entregas").select("*").eq("familia_id", id).order("data", { ascending: false }),
    supabase.from("encaminhamentos").select("*").eq("familia_id", id).order("data", { ascending: false }),
  ]);
  if (!f) notFound();
  const autor = (f.perfis as { nome: string } | null)?.nome;
  return (
    <>
      <p><Link href="/familias">← Famílias atendidas</Link></p>
      <Cabecalho titulo={f.nome_mae} sub={`${numeroFamilia(f.id)} · cadastrada em ${data(f.criado_em)}${autor ? ` por ${autor}` : ""}`}>
        <Link className="btn" href={`/entregas/nova?familia=${f.id}`}>Registrar entrega</Link>
        <Link className="btn sec" href={`/encaminhamentos/novo?familia=${f.id}`}>Encaminhar</Link>
        <Link className="btn sec" href={`/familias/${f.id}/editar`}>Editar ficha</Link>
        <form action={excluirFamilia}><input type="hidden" name="id" value={f.id} />
          <BotaoConfirmar classe="btn del" texto="Excluir" pergunta="Excluir esta ficha? A exclusão fica registrada no histórico com seu nome, data e hora." /></form>
      </Cabecalho>
      <Aviso busca={await searchParams} />
      <div className="lgpd">
        <div><b>Consentimento LGPD assinado em {data(f.lgpd_assinado_em)}.</b> Finalidade: cadastro para entrega de enxoval, cestas e encaminhamento à rede socioassistencial.{" "}
          {f.termo_lgpd_path ? <LinkArquivo b="atendimentos" p={f.termo_lgpd_path}>Ver termo assinado</LinkArquivo>
            : <span className="mut">O arquivo do termo ainda não foi anexado (anexe em “Editar ficha”).</span>}</div>
      </div>
      <div className="grid2">
        <div className="card"><h2>Dados da família</h2><dl>
          <dt>Mãe</dt><dd>{f.nome_mae}{f.idade_mae ? `, ${f.idade_mae} anos` : ""}</dd>
          <dt>Bebê</dt><dd>{f.nome_bebe ?? "—"}{f.nascimento_bebe ? `, nascido(a) em ${data(f.nascimento_bebe)}` : ""}</dd>
          <dt>Endereço</dt><dd>{[f.endereco, f.bairro, f.cidade].filter(Boolean).join(", ")}</dd>
          <dt>Telefone</dt><dd>{f.telefone ?? "—"}</dd>
          <dt>Situação</dt><dd><Pill t={f.situacao} /></dd>
          {f.observacoes && <><dt>Observações</dt><dd>{f.observacoes}</dd></>}
        </dl></div>
        <div className="card"><h2>Encaminhamentos</h2>
          {enc?.length ? enc.map((e) => <p key={e.id}><b>{e.destino}</b> · {data(e.data)}<br />{e.motivo} <Pill t={e.status} />{e.retorno && <><br /><span className="mut">{e.retorno}</span></>}</p>)
            : <p className="mut">Nenhum encaminhamento.</p>}
        </div>
      </div>
      <div className="card"><h2>Entregas recebidas</h2>
        <Tabela cab={["Data", "O quê", "Local", "Termo"]} vazio="Nenhuma entrega registrada."
          linhas={(ent ?? []).map((e) => ({ k: e.id, c: [data(e.data), `${e.tipo}${e.itens ? ": " + e.itens : ""}`, e.local,
            e.termo_path ? <LinkArquivo key="t" b="atendimentos" p={e.termo_path}><Pill t="Assinado" /></LinkArquivo> : <Pill key="t" t={e.termo_status} />] }))} />
      </div>
    </>
  );
}
