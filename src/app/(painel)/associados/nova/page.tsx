import Link from "next/link";
import { sessao } from "@/lib/sessao";
import { hoje } from "@/lib/formato";
import { Aviso, Cabecalho, SoAdmin } from "@/components/ui";
import { BotaoSalvar } from "@/components/BotaoConfirmar";
import { salvarReceita } from "@/app/acoes/financeiro";

export default async function NovaContribuicao({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { supabase, admin } = await sessao();
  if (!admin) return <SoAdmin />;
  const { data: assoc } = await supabase.from("associados").select("id, nome").eq("ativo", true).order("nome");
  return (
    <>
      <Cabecalho titulo="Registrar contribuição voluntária" sub="Registro de doação espontânea. O sistema não cria cobrança nem prazo." />
      <Aviso busca={await searchParams} />
      {!assoc?.length && <div className="aviso erro">Cadastre primeiro o associado em “Contribuições de associados” → “Cadastrar associado”.</div>}
      <form className="form" action={salvarReceita}>
        <input type="hidden" name="contribuicao" value="1" />
        <label htmlFor="associado_id">Associado *</label>
        <select id="associado_id" name="associado_id" required defaultValue="">
          <option value="" disabled>Escolha</option>
          {assoc?.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
        </select>
        <div className="linha">
          <div><label htmlFor="valor">Valor (R$) *</label><input id="valor" name="valor" inputMode="decimal" required /></div>
          <div><label htmlFor="data">Data *</label><input id="data" name="data" type="date" defaultValue={hoje()} required /></div>
        </div>
        <label htmlFor="comprovante">Comprovante (opcional)</label><input id="comprovante" name="comprovante" type="file" accept="application/pdf,image/*" />
        <div className="mact"><Link className="btn sec" href="/associados">Cancelar</Link><BotaoSalvar /></div>
      </form>
    </>
  );
}
