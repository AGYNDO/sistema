export type Papel = "admin" | "diretoria" | "conselho_fiscal" | "membro";

export const NOME_PAPEL: Record<Papel, string> = {
  admin: "Administrador",
  diretoria: "Diretoria",
  conselho_fiscal: "Conselho Fiscal",
  membro: "Membro",
};

export const FONTES_RECEITA = [
  "PIX pessoa física",
  "Empresa",
  "Doação em dinheiro",
  "Doação em bens",
  "Contribuição voluntária de associado",
  "Outras receitas",
] as const;

export const CATEGORIAS_DESPESA = [
  "Itens de enxoval",
  "Cestas básicas",
  "Ação pontual",
  "Tarifas bancárias",
  "Cartório e registros",
  "Honorários contábeis",
  "Ressarcimento a dirigente (art. 22, § 4º)",
  "Outros",
];

export const TIPOS_ENTREGA = ["Kit enxoval", "Cesta básica", "Ação pontual", "Outro"] as const;
export const STATUS_TERMO = ["Assinado", "Pendente", "Lista de presença"] as const;

export const DESTINOS = [
  "CRAS Vila Mutirão",
  "CRAS Jardim Curitiba",
  "CRAS Real Conquista",
  "CRAS Finsocial",
  "CRAS Aparecida (Garavelo)",
  "CREAS",
  "Unidade de saúde",
  "Outro",
];

export const MOTIVOS = [
  "Inclusão no CadÚnico",
  "Benefício eventual por natalidade",
  "Acompanhamento familiar (PAIF)",
  "Atualização do Bolsa Família",
  "Outro",
];

export const STATUS_ENCAMINHAMENTO = ["Aguardando retorno", "Em acompanhamento", "Atendida", "Não atendida"];

export const CIDADES = ["Goiânia", "Aparecida de Goiânia", "Senador Canedo", "Trindade", "Outra"];

export const TIPOS_DOC_FISCAL = [
  "Relatório do Tesoureiro",
  "Parecer do Conselho Fiscal",
  "Balanço e demonstrações",
  "Ata de assembleia",
  "Outro",
];
