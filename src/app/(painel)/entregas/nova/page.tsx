import Link from "next/link";
import { sessao } from "@/lib/sessao";
import { hoje } from "@/lib/formato";
import { STATUS_TERMO, TIPOS_ENTREGA } from "@/lib/constantes";
import { Aviso, Cabecalho, SoAdmin } from "@/components/ui";
import { BotaoSalvar } from "@/components/BotaoConfirmar";
import { salvarEntrega } from "@/app/acoes/atendimentos";

export default async function NovaEntrega({ searchParams }: { searchParams: Promise<{ familia?: string; erro?: string }> }) {
  const { supabase, admin } = await sessao();
  if (!admin) return <SoAdmin />;
  const busca = await searchParams;
  const { data: fams } = await supabase.from("familias").select("id, nome_mae").eq("situacao", "Ativa").order("nome_mae");
  return (
    <>
      <Cabecalho titulo="Registrar entrega" sub="Kit e cesta são individuais (escolha a família). Ação pontual, como a do Dia das Crianças, é coletiva: deixe a família em branco e informe a quantidade." />
      <Aviso busca={busca} />
      <form className="form" action={salvarEntrega}>
        <div className="linha">
          <div><label htmlFor="tipo">Tipo *</label><select id="tipo" name="tipo">{TIPOS_ENTREGA.map((t) => <option key={t}>{t}</option>)}</select></div>
          <div><label htmlFor="data">Data *</label><input id="data" name="data" type="date" defaultValue={hoje()} required /></div>
        </div>
        <label htmlFor="familia_id">Família</label>
        <select id="familia_id" name="familia_id" defaultValue={busca.familia ?? ""}>
          <option value="">— Entrega coletiva (sem família) —</option>
          {fams?.map((f) => <option key={f.id} value={f.id}>{f.nome_mae}</option>)}
        </select>
        <div className="linha">
          <div><label htmlFor="quantidade">Quantidade</label><input id="quantidade" name="quantidade" type="number" min={1} defaultValue={1} /></div>
          <div><label htmlFor="local">Local</label><input id="local" name="local" defaultValue="HEMNSL" /></div>
        </div>
        <label htmlFor="itens">Itens entregues</label><input id="itens" name="itens" placeholder="Ex.: Kit completo (14 itens)" />
        <h3>Termo de recebimento</h3>
        <div className="linha">
          <div><label htmlFor="termo_status">Situação do termo</label><select id="termo_status" name="termo_status" defaultValue="Pendente">{STATUS_TERMO.map((t) => <option key={t}>{t}</option>)}</select></div>
          <div><label htmlFor="termo">Termo assinado (PDF ou foto)</label><input id="termo" name="termo" type="file" accept="application/pdf,image/*" /></div>
        </div>
        <p className="dica">Se você anexar o termo, a entrega já fica como “Assinado”.</p>
        <h3>Escuta da mãe (opcional)</h3>
        <div className="linha">
          <div><label htmlFor="avaliacao">Nota de satisfação (1 a 5)</label>
            <select id="avaliacao" name="avaliacao" defaultValue=""><option value="">Não respondeu</option>{[5, 4, 3, 2, 1].map((n) => <option key={n}>{n}</option>)}</select></div>
          <div><label htmlFor="sugestao">Sugestão</label><input id="sugestao" name="sugestao" /></div>
        </div>
        <div className="mact"><Link className="btn sec" href="/entregas">Cancelar</Link><BotaoSalvar /></div>
      </form>
    </>
  );
}
