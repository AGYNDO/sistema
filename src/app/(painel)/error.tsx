"use client";
export default function Erro({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="lockbox">
      <h2>Algo deu errado</h2>
      <p className="mut">{error.message.includes("Administrador") ? error.message : "Não foi possível concluir esta ação. Tente de novo; se continuar, avise o Administrador."}</p>
      <p><button className="btn" onClick={reset}>Tentar de novo</button></p>
    </div>
  );
}
