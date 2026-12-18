import { sessao } from "@/lib/sessao";
import { Cabecalho } from "@/components/ui";
import { TabelaAuditoria } from "@/components/TabelaAuditoria";

export default async function Auditoria() {
  const { supabase, admin } = await sessao();
  const { data } = await supabase.rpc("listar_auditoria", { p_limite: 1000 });
  return (
    <>
      <Cabecalho titulo="Histórico de auditoria" sub="Registro automático de quem fez cada alteração e quando. Ninguém, nem o Administrador, consegue apagar ou editar este histórico." />
      {!admin && <p className="note" style={{ marginTop: -8 }}>Para a Diretoria e o Conselho Fiscal, alterações em fichas das atendidas aparecem sem nomes nem dados pessoais.</p>}
      <TabelaAuditoria linhas={data ?? []} />
      <p className="note">Mostrando os 1.000 registros mais recentes.</p>
    </>
  );
}
