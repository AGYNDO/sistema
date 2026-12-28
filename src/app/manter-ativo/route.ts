import { NextResponse } from "next/server";
import { supabaseServidor } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const CONSULTAS = 3;

/**
 * Chamada pela Vercel algumas vezes por dia (vercel.json) para o Supabase
 * gratuito não pausar o banco por falta de uso.
 *
 * É pública porque não mostra nem altera dados: chama `meu_papel()` sem login,
 * que consulta a tabela `perfis` e devolve vazio. A resposta só diz se o banco
 * respondeu; o motivo de uma falha fica no registro (log) da Vercel.
 */
export async function GET() {
  const supabase = await supabaseServidor();
  for (let i = 0; i < CONSULTAS; i++) {
    const { error } = await supabase.rpc("meu_papel");
    if (error) {
      console.error("manter-ativo: o banco não respondeu como esperado", error.code, error.message);
      return NextResponse.json({ ok: false }, { status: 503 });
    }
  }
  return NextResponse.json({ ok: true });
}
