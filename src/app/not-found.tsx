import Link from "next/link";
export default function NaoEncontrado() {
  return <div className="lockbox"><h2>Página não encontrada</h2><p><Link className="btn" href="/">Voltar ao início</Link></p></div>;
}
