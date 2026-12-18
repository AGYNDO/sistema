import Link from "next/link";
import type { SupabaseClient } from "@supabase/supabase-js";
import { data, MESES_LONGOS } from "@/lib/formato";
import { LinkArquivo, Pill } from "./ui";
import { anexarPdfTermoInstitucional } from "@/app/acoes/atendimentos";
import { BotaoSalvar } from "./BotaoConfirmar";

const mes = (s: string) => `${MESES_LONGOS[Number(s.slice(5, 7)) - 1]} de ${s.slice(0, 4)}`.replace(/^./, (c) => c.toUpperCase());

export async function TermosInstitucionais({ supabase, admin }: { supabase: SupabaseClient; admin: boolean }) {
  const { data: termos } = await supabase
    .from("termos_institucionais")
    .select("*, termo_itens(*)")
    .order("periodo_inicio", { ascending: false });
  return (
    <div className="card">
      <div className="hd" style={{ marginBottom: 10 }}>
        <div>
          <h2 style={{ margin: 0 }}>Termos institucionais (HEMNSL)</h2>
          <p className="sub" style={{ margin: "4px 0 0" }}>O Serviço Social da maternidade declara o que recebeu da AGYNDO em cada período. Não traz dados das mães, por isso todos os perfis podem ver.</p>
        </div>
        {admin && <Link className="btn sec" href="/entregas/termo-institucional">Registrar novo termo</Link>}
      </div>
      {!termos?.length && <p className="mut">Nenhum termo registrado.</p>}
      {termos?.map((t) => (
        <div className="lgpd" style={{ background: "var(--soft)" }} key={t.id}>
          <div style={{ flex: 1 }}>
            <b style={{ color: "var(--ink)" }}>{t.instituicao}: {mes(t.periodo_inicio)} a {mes(t.periodo_fim).toLowerCase()}</b>{" "}
            {t.assinado_em ? <Pill t="Assinado" /> : <Pill t="Pendente" />}
            <br />
            {t.assinado_em && <span className="mut">Assinado em {data(t.assinado_em)}{t.assinado_por ? ` por ${t.assinado_por}` : ""}</span>}
            <div className="scroll" style={{ marginTop: 8 }}>
              <table className="stack">
                <thead><tr><th>Mês da entrega</th><th>Bens doados</th><th>Quantidade</th></tr></thead>
                <tbody>
                  {(t.termo_itens as { id: number; mes: string; bens: string; quantidade: string }[])
                    .sort((a, b) => a.mes.localeCompare(b.mes) || a.id - b.id)
                    .map((i) => <tr key={i.id}><td data-l="Mês">{mes(i.mes)}</td><td data-l="Bens">{i.bens}</td><td data-l="Quantidade">{i.quantidade}</td></tr>)}
                </tbody>
              </table>
            </div>
            {t.composicao_kit && <p className="note"><b style={{ color: "var(--ink)" }}>Composição do kit no termo:</b> {t.composicao_kit}</p>}
            <p style={{ margin: "10px 0 0" }}>
              {t.arquivo_path
                ? <LinkArquivo b="financeiro" p={t.arquivo_path}><span className="btn sm">Ver documento assinado</span></LinkArquivo>
                : <span className="pill w">PDF assinado ainda não anexado</span>}
            </p>
            {admin && !t.arquivo_path && (
              <form action={anexarPdfTermoInstitucional} className="fl" style={{ marginTop: 10 }}>
                <input type="hidden" name="id" value={t.id} />
                <input type="file" name="arquivo" accept="application/pdf,image/*" required aria-label="PDF assinado" />
                <BotaoSalvar texto="Anexar PDF" />
              </form>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
