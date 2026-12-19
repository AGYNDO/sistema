import { sessao } from "@/lib/sessao";
import { NOME_PAPEL, type Papel } from "@/lib/constantes";
import { Aviso, Cabecalho, Pill, SoAdmin, Tabela } from "@/components/ui";
import { BotaoSalvar } from "@/components/BotaoConfirmar";
import { alterarUsuario, criarUsuario, novaSenhaProvisoria, salvarConfiguracoes } from "@/app/acoes/usuarios";
import { brl } from "@/lib/formato";

const OpcoesPerfil = () => (
  <><option value="diretoria">Diretoria (só leitura)</option><option value="conselho_fiscal">Conselho Fiscal (só leitura)</option>
    <option value="membro">Membro (só leitura)</option><option value="admin">Administrador (edita tudo)</option></>
);

type Busca = { ok?: string; erro?: string; nova_senha?: string; para?: string };

export default async function Usuarios({ searchParams }: { searchParams: Promise<Busca> }) {
  const { supabase, admin, perfil } = await sessao();
  if (!admin) return <SoAdmin />;
  const busca = await searchParams;
  const [{ data: us }, { data: c }] = await Promise.all([
    supabase.from("perfis").select("*").order("papel").order("nome"),
    supabase.from("configuracoes").select("*").eq("id", 1).single(),
  ]);
  return (
    <>
      <Cabecalho titulo="Usuários e configurações" sub="Quem tem acesso ao sistema e com qual perfil. Administradores podem cadastrar e editar; os demais perfis apenas leem." />
      <Aviso busca={busca} />
      {busca.nova_senha && (
        <div className="aviso ok" role="status">
          Senha provisória de <b>{busca.para}</b>: <code style={{ fontSize: 18, fontWeight: 800 }}>{busca.nova_senha}</code><br />
          Anote e envie à pessoa por um canal reservado. No primeiro acesso o sistema pede para criar uma senha própria. Esta senha não aparece de novo.
        </div>
      )}
      <div className="card"><h2>Usuários</h2>
        <Tabela cab={["Nome", "Cargo", "Perfil", "Situação", "Gerenciar"]}
          linhas={(us ?? []).map((u) => ({ k: u.id, c: [<b key="n">{u.nome}</b>, u.cargo, <Pill key="p" t={NOME_PAPEL[u.papel as Papel]} />,
            u.ativo ? (u.trocar_senha ? <Pill key="s" c="w" t="Aguardando 1º acesso" /> : <Pill key="s" t="Ativa" />) : <Pill key="s" c="r" t="Desativado" />,
            u.id === perfil.id ? <span key="g" className="mut">você</span> : (
              <details key="g"><summary className="btn sec sm" style={{ display: "inline-flex" }}>Gerenciar</summary>
                <form className="form" action={alterarUsuario} style={{ padding: 12, marginTop: 6 }}>
                  <input type="hidden" name="id" value={u.id} />
                  <label>Nome<input name="nome" defaultValue={u.nome} required /></label>
                  <label>Cargo<input name="cargo" defaultValue={u.cargo} /></label>
                  <label>Perfil<select name="papel" defaultValue={u.papel}><OpcoesPerfil /></select></label>
                  <label>Acesso<select name="ativo" defaultValue={u.ativo ? "sim" : "nao"}><option value="sim">Ativo</option><option value="nao">Desativado</option></select></label>
                  <div className="mact"><BotaoSalvar /></div>
                </form>
                <form action={novaSenhaProvisoria} style={{ marginTop: 6 }}><input type="hidden" name="id" value={u.id} /><BotaoSalvar texto="Gerar nova senha provisória" /></form>
              </details>)] }))} />
        <details style={{ marginTop: 14 }}><summary className="btn" style={{ display: "inline-flex" }}>Cadastrar usuário</summary>
          <form className="form" action={criarUsuario} style={{ marginTop: 10 }}>
            <label htmlFor="nome">Nome completo *</label><input id="nome" name="nome" required />
            <label htmlFor="email">E-mail *</label><input id="email" name="email" type="email" required />
            <div className="linha">
              <div><label htmlFor="cargo">Cargo</label><input id="cargo" name="cargo" placeholder="Ex.: Tesoureiro" /></div>
              <div><label htmlFor="papel">Perfil *</label><select id="papel" name="papel"><OpcoesPerfil /></select></div>
            </div>
            <p className="dica">O sistema cria o login e mostra uma senha provisória para você repassar.</p>
            <div className="mact"><BotaoSalvar texto="Criar acesso" /></div>
          </form>
        </details>
      </div>
      <div className="card"><h2>Configurações da associação</h2>
        <form className="form" action={salvarConfiguracoes} style={{ maxWidth: "none", border: 0, padding: 0 }}>
          <label htmlFor="cn">Nome</label><input id="cn" name="nome" defaultValue={c?.nome} required />
          <div className="linha">
            <div><label htmlFor="cc">CNPJ</label><input id="cc" name="cnpj" defaultValue={c?.cnpj} required /></div>
            <div><label htmlFor="cp">Chaves PIX</label><input id="cp" name="chaves_pix" defaultValue={c?.chaves_pix} /></div>
          </div>
          <label htmlFor="cs">Sede</label><input id="cs" name="sede" defaultValue={c?.sede} required />
          <label htmlFor="ce">Estatuto vigente</label><input id="ce" name="estatuto" defaultValue={c?.estatuto} />
          <label htmlFor="cm">Mandato da Diretoria e do Conselho Fiscal</label><input id="cm" name="mandato" defaultValue={c?.mandato} />
          <div className="linha">
            <div><label htmlFor="ck">Capacidade mensal (kits)</label><input id="ck" name="capacidade_mensal_kits" type="number" min={0} defaultValue={c?.capacidade_mensal_kits} /></div>
            <div><label htmlFor="cv">Custo médio do kit (R$)</label><input id="cv" name="custo_medio_kit" inputMode="decimal" defaultValue={String(c?.custo_medio_kit ?? "").replace(".", ",")} /></div>
            <div><label htmlFor="cb">Base do custo</label><input id="cb" name="custo_base" defaultValue={c?.custo_base} /></div>
          </div>
          <p className="dica">Custo atual: {brl(c?.custo_medio_kit)} por kit, usado no cálculo das gratuidades concedidas (art. 45).</p>
          <div className="mact"><BotaoSalvar texto="Salvar configurações" /></div>
        </form>
      </div>
    </>
  );
}
