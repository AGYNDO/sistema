import Link from "next/link";
import { salvarFamilia } from "@/app/acoes/atendimentos";
import { CIDADES } from "@/lib/constantes";
import { hoje } from "@/lib/formato";
import { BotaoSalvar } from "./BotaoConfirmar";

type F = Partial<{
  id: number; nome_mae: string; idade_mae: number | null; nome_bebe: string | null; nascimento_bebe: string | null;
  telefone: string | null; endereco: string | null; bairro: string | null; cidade: string; observacoes: string | null;
  lgpd_assinado_em: string; termo_lgpd_path: string | null;
}>;

export function FormFamilia({ f = {} }: { f?: F }) {
  const cidades = f.cidade && !CIDADES.includes(f.cidade) ? [f.cidade, ...CIDADES] : CIDADES;
  return (
    <form className="form" action={salvarFamilia}>
      {f.id && <input type="hidden" name="id" value={f.id} />}
      <div className="linha">
        <div><label htmlFor="nome_mae">Nome da mãe *</label><input id="nome_mae" name="nome_mae" defaultValue={f.nome_mae} required /></div>
        <div><label htmlFor="idade_mae">Idade da mãe</label><input id="idade_mae" name="idade_mae" type="number" min={10} max={70} defaultValue={f.idade_mae ?? ""} /></div>
      </div>
      <div className="linha">
        <div><label htmlFor="nome_bebe">Nome do bebê</label><input id="nome_bebe" name="nome_bebe" defaultValue={f.nome_bebe ?? ""} /></div>
        <div><label htmlFor="nascimento_bebe">Nascimento do bebê</label><input id="nascimento_bebe" name="nascimento_bebe" type="date" defaultValue={f.nascimento_bebe ?? ""} /></div>
      </div>
      <label htmlFor="telefone">Telefone</label><input id="telefone" name="telefone" type="tel" defaultValue={f.telefone ?? ""} />
      <label htmlFor="endereco">Endereço</label><input id="endereco" name="endereco" defaultValue={f.endereco ?? ""} />
      <div className="linha">
        <div><label htmlFor="bairro">Bairro</label><input id="bairro" name="bairro" defaultValue={f.bairro ?? ""} /></div>
        <div><label htmlFor="cidade">Cidade</label>
          <select id="cidade" name="cidade" defaultValue={f.cidade ?? "Goiânia"}>{cidades.map((c) => <option key={c}>{c}</option>)}</select></div>
      </div>
      <label htmlFor="observacoes">Observações</label><textarea id="observacoes" name="observacoes" defaultValue={f.observacoes ?? ""} />
      <h3>Consentimento LGPD</h3>
      <label className="ck"><input type="checkbox" name="lgpd_ok" defaultChecked={!!f.id} required /> A mãe leu e assinou o termo de consentimento para uso dos dados (LGPD).</label>
      <div className="linha">
        <div><label htmlFor="lgpd_assinado_em">Data da assinatura *</label><input id="lgpd_assinado_em" name="lgpd_assinado_em" type="date" defaultValue={f.lgpd_assinado_em ?? hoje()} required /></div>
        <div><label htmlFor="termo_lgpd">{f.termo_lgpd_path ? "Substituir termo assinado (PDF ou foto)" : "Termo assinado (PDF ou foto)"}</label><input id="termo_lgpd" name="termo_lgpd" type="file" accept="application/pdf,image/*" /></div>
      </div>
      <p className="dica">O atendimento é gratuito e não depende de filiação nem de pagamento.</p>
      <div className="mact">
        <Link className="btn sec" href={f.id ? `/familias/${f.id}` : "/familias"}>Cancelar</Link>
        <BotaoSalvar />
      </div>
    </form>
  );
}
