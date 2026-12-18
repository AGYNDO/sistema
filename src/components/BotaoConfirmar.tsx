"use client";
import { useFormStatus } from "react-dom";

/** Botão de formulário que pede confirmação antes de enviar (ex.: excluir). */
export function BotaoConfirmar({ texto, pergunta, classe = "btn sm del" }: { texto: string; pergunta: string; classe?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      className={classe}
      disabled={pending}
      onClick={(e) => {
        if (!confirm(pergunta)) e.preventDefault();
      }}
    >
      {pending ? "Aguarde…" : texto}
    </button>
  );
}

export function BotaoSalvar({ texto = "Salvar" }: { texto?: string }) {
  const { pending } = useFormStatus();
  return (
    <button className="btn" disabled={pending}>
      {pending ? "Salvando…" : texto}
    </button>
  );
}
