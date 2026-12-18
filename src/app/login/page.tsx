import { entrar } from "../acoes/conta";
import { BotaoSalvar } from "@/components/BotaoConfirmar";

export default async function Login({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { erro } = await searchParams;
  const msg = erro === "sem-perfil"
    ? "Seu login existe, mas ainda não tem perfil de acesso. Fale com o Presidente da AGYNDO."
    : erro;
  return (
    <div className="login">
      <form className="form" action={entrar}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="AGYNDO – Associação Goiana de Desenvolvimento" width={560} height={187} />
        <h1 style={{ textAlign: "center", fontSize: 24 }}>Painel de gestão</h1>
        {msg && <div className="aviso erro" role="alert">{msg}</div>}
        <label htmlFor="email">E-mail</label>
        <input id="email" name="email" type="email" autoComplete="username" required />
        <label htmlFor="senha">Senha</label>
        <input id="senha" name="senha" type="password" autoComplete="current-password" required />
        <div className="mact"><BotaoSalvar texto="Entrar" /></div>
        <p className="note">Acesso restrito à Diretoria e ao Conselho Fiscal da AGYNDO. Esqueceu a senha? Peça ao Presidente para gerar uma nova.</p>
      </form>
    </div>
  );
}
