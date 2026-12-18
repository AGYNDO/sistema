import Link from "next/link";
import { sessao } from "@/lib/sessao";
import { hoje } from "@/lib/formato";
import { CATEGORIAS_DESPESA } from "@/lib/constantes";
import { Aviso, Cabecalho, SoAdmin } from "@/components/ui";
import { BotaoSalvar } from "@/components/BotaoConfirmar";
import { salvarDespesa } from "@/app/acoes/financeiro";

export default async function NovaDespesa({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { admin } = await sessao();
  if (!admin) return <SoAdmin />;
  return (
    <>
      <Cabecalho titulo="Registrar despesa" sub="Sem comprovante a despesa não é salva. Ressarcimento a dirigente exige autorização prévia da Diretoria (art. 22, § 4º)." />
      <Aviso busca={await searchParams} />
      <form className="form" action={salvarDespesa}>
        <div className="linha">
          <div><label htmlFor="categoria">Categoria *</label><select id="categoria" name="categoria">{CATEGORIAS_DESPESA.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div><label htmlFor="data">Data *</label><input id="data" name="data" type="date" defaultValue={hoje()} required /></div>
        </div>
        <label htmlFor="fornecedor">Fornecedor *</label><input id="fornecedor" name="fornecedor" required />
        <div className="linha">
          <div><label htmlFor="documento">Nº da nota, recibo ou extrato *</label><input id="documento" name="documento" placeholder="Ex.: NF-e 48211" required /></div>
          <div><label htmlFor="valor">Valor (R$) *</label><input id="valor" name="valor" inputMode="decimal" placeholder="Ex.: 1.250,00" required /></div>
        </div>
        <label htmlFor="comprovante">Comprovante (PDF ou foto) *</label><input id="comprovante" name="comprovante" type="file" accept="application/pdf,image/*" required />
        <label htmlFor="autorizacao">Autorização da Diretoria (só para ressarcimento a dirigente)</label><input id="autorizacao" name="autorizacao" placeholder="Ex.: Reunião de Diretoria de 10/12/2026" />
        <label htmlFor="observacao">Observação</label><textarea id="observacao" name="observacao" />
        <div className="mact"><Link className="btn sec" href="/despesas">Cancelar</Link><BotaoSalvar /></div>
      </form>
    </>
  );
}
