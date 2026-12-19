import { Cabecalho } from "@/components/ui";

const R: [string, string, string, string, string][] = [
  ["Ver painel e indicadores CMASGyn", "y", "y", "y", "y"],
  ["Ver termos institucionais do HEMNSL", "y", "y", "y", "y"],
  ["Ver nomes e fichas das mães e bebês", "y", "—", "—", "—"],
  ["Ver entregas e encaminhamentos com nomes", "y", "—", "—", "—"],
  ["Ver receitas, despesas e comprovantes", "y", "y", "y", "y"],
  ["Ver relatórios do Tesoureiro e pareceres", "y", "y", "y", "y"],
  ["Ver histórico de auditoria", "y", "sem dados pessoais", "sem dados pessoais", "sem dados pessoais"],
  ["Criar, editar e excluir registros", "y", "—", "—", "—"],
  ["Cadastrar usuários e mudar configurações", "y", "—", "—", "—"],
];
const C = ({ v }: { v: string }) => (v === "y" ? <span className="y">Sim</span> : v === "—" ? <span className="no">Não</span> : <span className="pill w">{v}</span>);

export default function Perfis() {
  return (
    <>
      <Cabecalho titulo="Quem vê o quê" sub="Regras de acesso do sistema. Elas são aplicadas no próprio banco de dados, e não só na tela." />
      <div className="scroll"><table className="matrix"><thead><tr><th>Permissão</th><th>Administrador</th><th>Diretoria</th><th>Conselho Fiscal</th><th>Membro</th></tr></thead>
        <tbody>{R.map((r) => <tr key={r[0]}><td>{r[0]}</td><td><C v={r[1]} /></td><td><C v={r[2]} /></td><td><C v={r[3]} /></td><td><C v={r[4]} /></td></tr>)}</tbody></table></div>
      <div className="card" style={{ marginTop: 18 }}><h2>Regras fixas do sistema</h2><ul>
        <li>Atendimento gratuito: nenhuma ficha pede filiação ou pagamento.</li>
        <li>Contribuição de associado é voluntária: sem cobrança, sem inadimplência, sem bloqueio de direitos.</li>
        <li>Sem consentimento LGPD assinado, a ficha da família não pode ser salva.</li>
        <li>Despesas sem comprovante não são salvas, e os comprovantes não podem ser apagados (guarda de 10 anos).</li>
        <li>Todo cadastro, edição e exclusão fica no histórico com nome, data e hora, e esse histórico não pode ser alterado.</li>
        <li>Pode haver mais de um Administrador. Um Administrador não consegue tirar o próprio acesso.</li>
      </ul></div>
    </>
  );
}
