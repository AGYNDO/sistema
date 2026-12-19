import Link from "next/link";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { sessao } from "@/lib/sessao";
import { NOME_PAPEL } from "@/lib/constantes";
import { Menu } from "@/components/Menu";
import { sair } from "../acoes/conta";

const INFO = {
  admin: "Administrador. Você vê tudo e pode criar, editar e excluir registros e cadastrar usuários. Cada alteração entra no histórico de auditoria com o seu nome.",
  diretoria: "Diretoria, somente leitura. Você vê todo o financeiro e os relatórios. Dos atendimentos, vê apenas números agregados, sem nomes, telefones ou endereços das mães e bebês (LGPD).",
  conselho_fiscal: "Conselho Fiscal, somente leitura. Foco no financeiro e nos relatórios. Dos atendimentos, vê apenas números agregados, sem dados pessoais das mães e bebês (LGPD).",
  membro: "Membro, somente leitura. Você vê o financeiro e os relatórios. Dos atendimentos, vê apenas números agregados, sem dados pessoais das mães e bebês (LGPD).",
};

export default async function PainelLayout({ children }: { children: React.ReactNode }) {
  const { perfil, admin } = await sessao();
  const caminho = (await headers()).get("x-caminho") ?? "";
  if (perfil.trocar_senha && caminho !== "/minha-senha") redirect("/minha-senha");
  return (
    <div id="app">
      <aside id="side">
        <Link className="logo" href="/">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="AGYNDO – Associação Goiana de Desenvolvimento" width={560} height={187} />
          <small>Painel de gestão</small>
        </Link>
        <Menu admin={admin} />
      </aside>
      <main>
        <header id="top">
          <div className="who">
            <div className="av" aria-hidden="true">{perfil.nome.charAt(0)}</div>
            <div>
              <b>{perfil.nome}</b>
              <small>{perfil.cargo} · {NOME_PAPEL[perfil.papel]}</small>
            </div>
          </div>
          <form action={sair} className="acts">
            <Link className="btn sec sm" href="/minha-senha">Trocar senha</Link>
            <button className="btn sec sm">Sair</button>
          </form>
        </header>
        <div id="info">{INFO[perfil.papel]}</div>
        <section id="view">{children}</section>
      </main>
    </div>
  );
}
