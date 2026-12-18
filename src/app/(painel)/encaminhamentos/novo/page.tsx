import Link from "next/link";
import { sessao } from "@/lib/sessao";
import { hoje } from "@/lib/formato";
import { DESTINOS, MOTIVOS } from "@/lib/constantes";
import { Aviso, Cabecalho, SoAdmin } from "@/components/ui";
import { BotaoSalvar } from "@/components/BotaoConfirmar";
import { salvarEncaminhamento } from "@/app/acoes/atendimentos";

export default async function Novo({ searchParams }: { searchParams: Promise<{ familia?: string; erro?: string }> }) {
  const { supabase, admin } = await sessao();
  if (!admin) return <SoAdmin />;
  const busca = await searchParams;
  const { data: fams } = await supabase.from("familias").select("id, nome_mae").order("nome_mae");
  return (
    <>
      <Cabecalho titulo="Novo encaminhamento" />
      <Aviso busca={busca} />
      <form className="form" action={salvarEncaminhamento}>
        <label htmlFor="familia_id">Família *</label>
        <select id="familia_id" name="familia_id" defaultValue={busca.familia ?? ""} required>
          <option value="" disabled>Escolha a família</option>
          {fams?.map((f) => <option key={f.id} value={f.id}>{f.nome_mae}</option>)}
        </select>
        <div className="linha">
          <div><label htmlFor="destino">Encaminhar para *</label><select id="destino" name="destino">{DESTINOS.map((d) => <option key={d}>{d}</option>)}</select></div>
          <div><label htmlFor="destino_outro">Se “Outro”, qual?</label><input id="destino_outro" name="destino_outro" /></div>
        </div>
        <div className="linha">
          <div><label htmlFor="motivo">Motivo *</label><select id="motivo" name="motivo">{MOTIVOS.map((d) => <option key={d}>{d}</option>)}</select></div>
          <div><label htmlFor="motivo_outro">Se “Outro”, qual?</label><input id="motivo_outro" name="motivo_outro" /></div>
        </div>
        <label htmlFor="data">Data *</label><input id="data" name="data" type="date" defaultValue={hoje()} required />
        <div className="mact"><Link className="btn sec" href="/encaminhamentos">Cancelar</Link><BotaoSalvar /></div>
      </form>
    </>
  );
}
