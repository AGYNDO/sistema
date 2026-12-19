import Link from "next/link";
import { sessao } from "@/lib/sessao";
import { hoje } from "@/lib/formato";
import { FONTES_RECEITA } from "@/lib/constantes";
import { Aviso, Cabecalho, SoAdmin } from "@/components/ui";
import { BotaoSalvar } from "@/components/BotaoConfirmar";
import { salvarReceita } from "@/app/acoes/financeiro";

export default async function NovaReceita({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { admin } = await sessao();
  if (!admin) return <SoAdmin />;
  return (
    <>
      <Cabecalho titulo="Registrar receita" sub="Para contribuição de associado, use a tela “Contribuições de associados”." />
      <Aviso busca={await searchParams} />
      <form className="form" action={salvarReceita}>
        <div className="linha">
          <div><label htmlFor="fonte">Fonte *</label>
            <select id="fonte" name="fonte">{FONTES_RECEITA.filter((f) => !f.startsWith("Contribuição")).map((f) => <option key={f}>{f}</option>)}</select></div>
          <div><label htmlFor="data">Data *</label><input id="data" name="data" type="date" defaultValue={hoje()} required /></div>
        </div>
        <label htmlFor="origem">Origem (doador ou descrição)</label><input id="origem" name="origem" placeholder="Ex.: Doação via PIX (CNPJ)" />
        <label htmlFor="valor">Valor (R$) *</label><input id="valor" name="valor" inputMode="decimal" placeholder="Ex.: 150,00" />
        <p className="dica">Para doação em bens, informe o valor estimado. Se não souber, deixe 0 e descreva os itens na observação.</p>
        <label htmlFor="comprovante">Comprovante (opcional)</label><input id="comprovante" name="comprovante" type="file" accept="application/pdf,image/*" />
        <label htmlFor="observacao">Observação</label><textarea id="observacao" name="observacao" />
        <div className="mact"><Link className="btn sec" href="/receitas">Cancelar</Link><BotaoSalvar /></div>
      </form>
    </>
  );
}
