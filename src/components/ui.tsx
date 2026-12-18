import Link from "next/link";
import type { ReactNode } from "react";

const COR_PILL: Record<string, string> = {
  Assinado: "ok", Atendida: "ok", Ativa: "ok", Agradecido: "ok", Favorável: "ok", Anexado: "ok",
  Pendente: "w", "Aguardando retorno": "w", "A enviar": "w", "Sem PDF": "w", "Favorável com ressalvas": "w",
  Desfavorável: "r", "Não atendida": "r", Encerrada: "",
};
export const Pill = ({ t, c }: { t: string; c?: string }) => (
  <span className={`pill ${c ?? COR_PILL[t] ?? ""}`}>{t}</span>
);

export function Cabecalho({ titulo, sub, children }: { titulo: ReactNode; sub?: ReactNode; children?: ReactNode }) {
  return (
    <div className="hd">
      <div>
        <h1>{titulo}</h1>
        {sub && <p className="sub">{sub}</p>}
      </div>
      {children && <div className="acts">{children}</div>}
    </div>
  );
}

export function Aviso({ busca }: { busca?: { erro?: string; ok?: string } }) {
  if (busca?.erro) return <div className="aviso erro" role="alert">{busca.erro}</div>;
  if (busca?.ok) return <div className="aviso ok" role="status">{busca.ok}</div>;
  return null;
}

export const Kpi = ({ v, t, hi }: { v: ReactNode; t: string; hi?: boolean }) => (
  <div className={`kpi ${hi ? "hi" : ""}`}>
    <b>{v}</b>
    <span>{t}</span>
  </div>
);

export function Barras({ linhas, max, cor }: { linhas: [string, number, string?][]; max?: number; cor?: "b2" }) {
  const m = max ?? Math.max(1, ...linhas.map((l) => l[1]));
  if (!linhas.length) return <p className="mut">Sem registros no período.</p>;
  return (
    <div className="bars">
      {linhas.map(([l, v, txt]) => (
        <div className="bar" key={l}>
          <span>{l}</span>
          <i className={cor} style={{ width: `${Math.max(2, (v / m) * 100)}%` }} />
          <b>{txt ?? v.toLocaleString("pt-BR")}</b>
        </div>
      ))}
    </div>
  );
}

type Col = string | { t: string; n?: boolean };
export type Linha = { k: string | number; href?: string; c: ReactNode[] };

export function Tabela({ cab, linhas, vazio }: { cab: Col[]; linhas: Linha[]; vazio?: string }) {
  const cols = cab.map((c) => (typeof c === "string" ? { t: c, n: false } : c));
  if (!linhas.length) return <p className="mut">{vazio ?? "Nenhum registro ainda."}</p>;
  return (
    <div className="scroll">
      <table className="stack">
        <thead>
          <tr>
            {cols.map((c) => (
              <th key={c.t} className={c.n ? "n" : undefined}>{c.t}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {linhas.map((l) => (
            <tr key={l.k} className={l.href ? "clk" : undefined}>
              {l.c.map((cel, i) => (
                <td key={i} data-l={cols[i]?.t} className={cols[i]?.n ? "n" : undefined}>
                  {l.href && i === 0 ? <Link href={l.href}>{cel}</Link> : cel}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Bloqueado() {
  return (
    <div className="lockbox">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="4" y="10" width="16" height="11" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      </svg>
      <h2>Área com dados pessoais das atendidas</h2>
      <p className="mut">
        Diretoria e Conselho Fiscal não veem nomes, telefones, endereços ou fichas das mães e bebês. Esses dados
        são sensíveis pela LGPD e só aparecem para o Administrador, que faz os cadastros.
      </p>
      <p>
        <Link className="btn" href="/indicadores">Ver os números agregados</Link>
      </p>
    </div>
  );
}

export function SoAdmin() {
  return (
    <div className="lockbox">
      <h2>Somente o Administrador</h2>
      <p className="mut">Esta tela é usada apenas pelo Administrador para incluir ou alterar registros.</p>
    </div>
  );
}

/** Link que abre um arquivo guardado (gera um endereço temporário e seguro). */
export const LinkArquivo = ({ b, p, children }: { b: "atendimentos" | "financeiro"; p: string | null; children: ReactNode }) =>
  p ? (
    <a href={`/arquivo?b=${b}&p=${encodeURIComponent(p)}`} target="_blank" rel="noopener">
      {children}
    </a>
  ) : null;
