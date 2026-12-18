import { sessao } from "@/lib/sessao";
import { Aviso, Cabecalho, SoAdmin } from "@/components/ui";
import { FormFamilia } from "@/components/FormFamilia";

export default async function Nova({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { admin } = await sessao();
  if (!admin) return <SoAdmin />;
  return (
    <>
      <Cabecalho titulo="Nova família" sub="Sem o consentimento LGPD assinado a ficha não é salva." />
      <Aviso busca={await searchParams} />
      <FormFamilia />
    </>
  );
}
