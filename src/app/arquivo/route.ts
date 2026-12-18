import { NextResponse, type NextRequest } from "next/server";
import { supabaseServidor } from "@/lib/supabase/server";

/** Abre um arquivo guardado. As regras do banco decidem quem pode ver. */
export async function GET(req: NextRequest) {
  const b = req.nextUrl.searchParams.get("b");
  const p = req.nextUrl.searchParams.get("p");
  if ((b !== "atendimentos" && b !== "financeiro") || !p) return new NextResponse("Arquivo inválido", { status: 400 });
  const supabase = await supabaseServidor();
  const { data, error } = await supabase.storage.from(b).createSignedUrl(p, 120);
  if (error || !data) return new NextResponse("Arquivo não encontrado ou sem permissão.", { status: 404 });
  return NextResponse.redirect(data.signedUrl);
}
