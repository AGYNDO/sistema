import Link from "next/link";
import { sessao } from "@/lib/sessao";
import { anoAtual, brl, data, hoje, MESES, MESES_LONGOS, num, soma } from "@/lib/formato";
import { Aviso, Cabecalho, Kpi, Pill } from "@/components/ui";
import { TabelaAuditoria } from "@/components/TabelaAuditoria";

export default async function Inicio({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const { supabase, perfil, admin } = await sessao();
  const ano = anoAtual();
  const ini = `${ano}-01-01`, fim = `${ano}-12-31`;
  const [rec, desp, recTodas, despTodas, ind, aud, agr, termos] = await Promise.all([
    supabase.from("receitas").select("data, valor, fonte").gte("data", ini).lte("data", fim),
    supabase.from("despesas").select("data, valor").gte("data", ini).lte("data", fim),
    supabase.from("receitas").select("valor, fonte").neq("fonte", "Doação em bens"),
    supabase.from("despesas").select("valor"),
    supabase.rpc("indicadores", { p_ano: ano }),
    supabase.rpc("listar_auditoria", { p_limite: 5 }),
    supabase.from("receitas").select("id", { count: "exact", head: true })
      .eq("fonte", "Contribuição voluntária de associado").is("agradecido_em", null),
    supabase.from("termos_institucionais").select("periodo_fim, arquivo_path").order("periodo_fim", { ascending: false }).limit(1),
  ]);
  const dinheiro = (rec.data ?? []).filter((r) => r.fonte !== "Doação em bens");
  const entradas = soma(dinheiro, (r) => r.valor);
  const saidas = soma(desp.data ?? [], (d) => d.valor);
  const saldo = soma(recTodas.data ?? [], (r) => r.valor) - soma(despTodas.data ?? [], (d) => d.valor);
  const i = (ind.data ?? {}) as Record<string, number>;
  const meses = MESES.map((m, k) => {
    const pre = `${ano}-${String(k + 1).padStart(2, "0")}`;
    return [m, soma(dinheiro.filter((r) => r.data.startsWith(pre)), (r) => r.valor), soma((desp.data ?? []).filter((d) => d.data.startsWith(pre)), (d) => d.valor)] as const;
  });
  const mx = Math.max(1, ...meses.flatMap((x) => [x[1], x[2]]));
  const h = hoje();
  const ultimoTermo = termos.data?.[0]?.periodo_fim;
  const hora = Number(new Intl.DateTimeFormat("pt-BR", { hour: "numeric", timeZone: "America/Sao_Paulo" }).format(new Date()));
  const saudacao = hora < 12 ? "Bom dia" : hora < 18 ? "Boa tarde" : "Boa noite";

  return (
    <>
      <Cabecalho titulo={`${saudacao}, ${perfil.nome.split(" ")[0]}`} sub={`Resumo de ${ano} até hoje, ${Number(h.slice(8))} de ${MESES_LONGOS[Number(h.slice(5, 7)) - 1]}.`} />
      <Aviso busca={await searchParams} />
      <div className="kpis">
        <Kpi hi v={brl(saldo)} t="saldo em caixa (todas as entradas menos saídas registradas)" />
        <Kpi v={brl(entradas)} t={`doações em dinheiro em ${ano}`} />
        <Kpi v={brl(saidas)} t={`despesas em ${ano}`} />
        <Kpi v={num(i.familias_ano)} t={`famílias cadastradas em ${ano}${admin ? "" : " (só o número)"}`} />
        <Kpi v={num(i.kits)} t="kits de enxoval entregues" />
        <Kpi v={num(i.cestas)} t="cestas básicas entregues" />
      </div>
      <div className="grid2">
        <div className="card">
          <h2>Entradas e saídas por mês</h2>
          <div className="leg">
            <span><i style={{ background: "var(--acc)" }} />Doações em dinheiro</span>
            <span><i style={{ background: "var(--wine2)" }} />Despesas</span>
          </div>
          {meses.map(([m, a, b]) => (
            <div className="mo" key={m}>
              <span>{m}</span>
              <div>
                <i style={{ width: `${(a / mx) * 100}%`, background: "var(--acc)" }} title={brl(a)} />
                <i style={{ width: `${(b / mx) * 100}%`, background: "var(--wine2)" }} title={brl(b)} />
              </div>
            </div>
          ))}
        </div>
        <div className="card">
          <h2>O que precisa de atenção</h2>
          <table className="stack">
            <tbody>
              <tr><td><Link href="/entregas">Termos de recebimento pendentes</Link></td>
                <td>{i.termos_pendentes ? <Pill c="w" t={`${i.termos_pendentes} pendentes`} /> : <Pill t="Em dia" c="ok" />}</td></tr>
              {admin && <tr><td><Link href="/associados">Agradecimentos a enviar aos associados</Link></td>
                <td>{agr.count ? <Pill c="w" t={`${agr.count} a enviar`} /> : <Pill t="Em dia" c="ok" />}</td></tr>}
              <tr><td><Link href="/entregas">Termo institucional do HEMNSL</Link></td>
                <td>{ultimoTermo ? <span className="pill w">último período até {data(ultimoTermo)}</span> : <Pill c="w" t="nenhum" />}</td></tr>
              <tr><td><Link href="/relatorios">Relatório do Tesoureiro e parecer do Conselho Fiscal</Link></td><td><span className="pill">por semestre</span></td></tr>
              <tr><td><Link href="/indicadores">Relatório anual ao CMASGyn</Link></td><td><span className="pill w">até 30/04/{ano + 1}</span></td></tr>
              <tr><td>Assembleia Geral Ordinária (art. 26, I)</td><td><span className="pill w">até 30/04/{ano + 1}</span></td></tr>
            </tbody>
          </table>
        </div>
      </div>
      <div className="card">
        <h2>Últimas alterações</h2>
        <TabelaAuditoria linhas={aud.data ?? []} />
        <p><Link href="/auditoria">Ver histórico completo</Link></p>
      </div>
    </>
  );
}
