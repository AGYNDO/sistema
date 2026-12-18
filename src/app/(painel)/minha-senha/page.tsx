import { trocarSenha } from "../../acoes/conta";
import { sessao } from "@/lib/sessao";
import { Aviso, Cabecalho } from "@/components/ui";
import { BotaoSalvar } from "@/components/BotaoConfirmar";

export default async function MinhaSenha({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { perfil } = await sessao();
  return (
    <>
      <Cabecalho
        titulo="Trocar senha"
        sub={perfil.trocar_senha
          ? "Este é o seu primeiro acesso. Crie uma senha só sua para continuar."
          : "Escolha uma senha nova, com pelo menos 10 caracteres."}
      />
      <Aviso busca={await searchParams} />
      <form className="form" action={trocarSenha}>
        <label htmlFor="senha">Nova senha</label>
        <input id="senha" name="senha" type="password" minLength={10} autoComplete="new-password" required />
        <label htmlFor="confirmar">Repita a nova senha</label>
        <input id="confirmar" name="confirmar" type="password" minLength={10} autoComplete="new-password" required />
        <div className="mact"><BotaoSalvar texto="Salvar senha" /></div>
      </form>
    </>
  );
}
