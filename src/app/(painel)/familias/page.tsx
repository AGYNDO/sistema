import Link from "next/link";
import { sessao } from "@/lib/sessao";
import { data } from "@/lib/formato";
import { Aviso, Bloqueado, Cabecalho, Pill, Tabela } from "@/components/ui";

export default async function Familias({ searchParams }: { searchParams: Promise<{ q?: string; ok?: string; erro?: string }> }) {
  const { supabase, admin } = await sessao();
  if (!admin) return <Bloqueado />;
  const busca = await searchParams;
  let q = supabase.from("familias").select("id, nome_mae, nome_bebe, bairro, cidade, criado_em, termo_lgpd_path, situacao").order("id", { ascending: false });
  if (busca.q) {
    const t = busca.q.replace(/[%,()]/g, " ").trim();
    q = q.or(`nome_mae.ilike.%${t}%,bairro.ilike.%${t}%,nome_bebe.ilike.%${t}%`);
  }
  const { data: fams } = await q;
  return (
    <>
      <Cabecalho titulo="Famílias atendidas" sub={`${fams?.length ?? 0} famílias${busca.q ? " encontradas" : " cadastradas"}. Clique no nome para abrir a ficha. Atendimento gratuito, sem exigência de filiação ou pagamento.`}>
        <Link className="btn" href="/familias/nova">Nova família</Link>
      </Cabecalho>
      <Aviso busca={busca} />
      <form className="fl">
        <input name="q" defaultValue={busca.q} placeholder="Buscar por nome da mãe, do bebê ou bairro" aria-label="Buscar" style={{ flex: 1, minWidth: 200 }} />
        <button className="btn sec">Buscar</button>
      </form>
      <Tabela
        cab={["Mãe", "Bebê", "Bairro / cidade", "Cadastro", "Termo LGPD", "Situação"]}
        vazio="Nenhuma família cadastrada ainda."
        linhas={(fams ?? []).map((f) => ({
          k: f.id,
          href: `/familias/${f.id}`,
          c: [<b key="n">{f.nome_mae}</b>, f.nome_bebe, [f.bairro, f.cidade].filter(Boolean).join(", "), data(f.criado_em),
            f.termo_lgpd_path ? <Pill key="l" t="Anexado" /> : <Pill key="l" t="Sem PDF" />, <Pill key="s" t={f.situacao} />],
        }))}
      />
    </>
  );
}
