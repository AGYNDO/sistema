"use client";
export function ImprimirBotao({ texto = "Imprimir / salvar PDF" }: { texto?: string }) {
  return <button type="button" className="btn" onClick={() => window.print()}>{texto}</button>;
}
