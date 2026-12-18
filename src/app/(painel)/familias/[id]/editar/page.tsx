import { notFound } from "next/navigation";
import { sessao } from "@/lib/sessao";
import { Aviso, Cabecalho, SoAdmin } from "@/components/ui";
import { FormFamilia } from "@/components/FormFamilia";

export default async function Editar({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ erro?: string }> }) {
  const { supabase, admin } = await sessao();
  if (!admin) return <SoAdmin />;
  const { id } = await params;
  const { data: f } = await supabase.from("familias").select("*").eq("id", Number(id)).maybeSingle();
  if (!f) notFound();
  return (
    <>
      <Cabecalho titulo={`Editar ficha de ${f.nome_mae}`} sub="A alteração fica registrada no histórico de auditoria." />
      <Aviso busca={await searchParams} />
      <FormFamilia f={f} />
    </>
  );
}
