"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

type Item = [href: string, titulo: string, tipo?: "pessoal" | "admin"];
const GRUPOS: [string, Item[]][] = [
  ["Visão geral", [["/", "Início"]]],
  ["1. Atendimentos", [
    ["/familias", "Famílias atendidas", "pessoal"],
    ["/entregas", "Entregas e termos"],
    ["/encaminhamentos", "Encaminhamentos CRAS", "pessoal"],
    ["/indicadores", "Indicadores CMASGyn"],
  ]],
  ["2. Doações e financeiro", [
    ["/receitas", "Receitas"],
    ["/despesas", "Despesas"],
    ["/associados", "Contribuições de associados"],
    ["/relatorios", "Relatórios e parecer"],
  ]],
  ["Controle", [
    ["/auditoria", "Histórico de auditoria"],
    ["/usuarios", "Usuários e configurações", "admin"],
    ["/perfis", "Quem vê o quê"],
  ]],
];

export function Menu({ admin }: { admin: boolean }) {
  const atual = usePathname();
  return (
    <nav id="nav" aria-label="Menu principal">
      {GRUPOS.map(([g, itens]) => (
        <div key={g} style={{ display: "contents" }}>
          <h4>{g}</h4>
          {itens.map(([href, titulo, tipo]) => {
            if (tipo === "admin" && !admin) return null;
            const lock = tipo === "pessoal" && !admin;
            const on = href === "/" ? atual === "/" : atual.startsWith(href);
            return (
              <Link key={href} href={href} className={`${on ? "on" : ""} ${lock ? "lock" : ""}`} aria-current={on ? "page" : undefined}>
                {titulo}
                {lock && <span className="tag">bloqueado</span>}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
