import Link from "next/link";
import { sessao } from "@/lib/sessao";
import { anoAtual, hoje } from "@/lib/formato";
import { TIPOS_DOC_FISCAL } from "@/lib/constantes";
import { Aviso, Cabecalho, SoAdmin } from "@/components/ui";
import { BotaoSalvar } from "@/components/BotaoConfirmar";
import { salvarDocumentoFiscal } from "@/app/acoes/financeiro";

export default async function NovoDoc({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { admin } = await sessao();
  if (!admin) return <SoAdmin />;
  return (
    <>
      <Cabecalho titulo="Anexar documento assinado" sub="Relatório do Tesoureiro, parecer do Conselho Fiscal, balanço ou ata. Documentos anexados não podem ser apagados." />
      <Aviso busca={await searchParams} />
      <form className="form" action={salvarDocumentoFiscal}>
        <label htmlFor="tipo">Documento *</label><select id="tipo" name="tipo">{TIPOS_DOC_FISCAL.map((t) => <option key={t}>{t}</option>)}</select>
        <div className="linha">
          <div><label htmlFor="ano">Ano de referência *</label><input id="ano" name="ano" type="number" defaultValue={anoAtual()} required /></div>
          <div><label htmlFor="semestre">Semestre</label><select id="semestre" name="semestre" defaultValue=""><option value="">Ano todo</option><option value="1">1º (jan–jun)</option><option value="2">2º (jul–dez)</option></select></div>
        </div>
        <div className="linha">
          <div><label htmlFor="data_documento">Data do documento *</label><input id="data_documento" name="data_documento" type="date" defaultValue={hoje()} required /></div>
          <div><label htmlFor="resultado">Resultado (só parecer)</label><select id="resultado" name="resultado" defaultValue=""><option value="">—</option><option>Favorável</option><option>Favorável com ressalvas</option><option>Desfavorável</option></select></div>
        </div>
        <label htmlFor="arquivo">Arquivo assinado (PDF) *</label><input id="arquivo" name="arquivo" type="file" accept="application/pdf,image/*" required />
        <label htmlFor="observacao">Observação</label><textarea id="observacao" name="observacao" />
        <div className="mact"><Link className="btn sec" href="/relatorios">Cancelar</Link><BotaoSalvar /></div>
      </form>
    </>
  );
}
