import Link from "next/link";
import { sessao } from "@/lib/sessao";
import { Aviso, Cabecalho, SoAdmin } from "@/components/ui";
import { BotaoSalvar } from "@/components/BotaoConfirmar";
import { salvarTermoInstitucional } from "@/app/acoes/atendimentos";

export default async function NovoTermo({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { admin } = await sessao();
  if (!admin) return <SoAdmin />;
  return (
    <>
      <Cabecalho titulo="Registrar termo institucional" sub="Declaração do Serviço Social do hospital sobre o que recebeu da AGYNDO no período. Preencha conforme o documento assinado." />
      <Aviso busca={await searchParams} />
      <form className="form" action={salvarTermoInstitucional}>
        <label htmlFor="instituicao">Instituição</label><input id="instituicao" name="instituicao" defaultValue="HEMNSL – Serviço Social" required />
        <div className="linha">
          <div><label htmlFor="periodo_inicio">Período: de *</label><input id="periodo_inicio" name="periodo_inicio" type="date" required /></div>
          <div><label htmlFor="periodo_fim">até *</label><input id="periodo_fim" name="periodo_fim" type="date" required /></div>
        </div>
        <div className="linha">
          <div><label htmlFor="assinado_em">Assinado em</label><input id="assinado_em" name="assinado_em" type="date" /></div>
          <div><label htmlFor="assinado_por">Assinado por (nome, cargo, CRESS)</label><input id="assinado_por" name="assinado_por" /></div>
        </div>
        <h3>Itens declarados no termo</h3>
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <div className="linha" key={k}>
            <div><label htmlFor={`mes_${k}`}>Mês</label><input id={`mes_${k}`} name={`mes_${k}`} type="month" /></div>
            <div><label htmlFor={`bens_${k}`}>Bens doados</label><input id={`bens_${k}`} name={`bens_${k}`} /></div>
            <div><label htmlFor={`qtd_${k}`}>Quantidade</label><input id={`qtd_${k}`} name={`qtd_${k}`} placeholder="Ex.: 10 (dez) kits" /></div>
          </div>
        ))}
        <label htmlFor="composicao_kit">Composição do kit descrita no termo</label><textarea id="composicao_kit" name="composicao_kit" />
        <label htmlFor="observacao">Observação</label><textarea id="observacao" name="observacao" />
        <label htmlFor="arquivo">PDF assinado</label><input id="arquivo" name="arquivo" type="file" accept="application/pdf,image/*" />
        <div className="mact"><Link className="btn sec" href="/entregas">Cancelar</Link><BotaoSalvar /></div>
      </form>
    </>
  );
}
