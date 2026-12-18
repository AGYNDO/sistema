# Sistema de gestão da AGYNDO

Painel interno da **AGYNDO – Associação Goiana de Desenvolvimento** (CNPJ 55.039.258/0001-93).

- **Módulo 1 · Atendimentos:** famílias (com consentimento LGPD obrigatório), entregas de kits e cestas com termo individual, termos institucionais do HEMNSL, encaminhamentos ao CRAS e indicadores para o CMASGyn (Res. CNAS 14/2014).
- **Módulo 2 · Doações e financeiro:** receitas, despesas com comprovante obrigatório, contribuições voluntárias de associados (sem cobrança), relatórios do Tesoureiro e pareceres do Conselho Fiscal.
- **Controle:** perfis (um Administrador; Diretoria e Conselho Fiscal só leitura e sem dados pessoais das atendidas) e histórico de auditoria imutável.

**Como instalar:** veja [docs/PASSO-A-PASSO.md](docs/PASSO-A-PASSO.md).

## Tecnologia

- Next.js 16 (App Router, Server Actions) hospedado na Vercel.
- Supabase: Postgres com Row Level Security, Auth (e-mail e senha) e Storage privado.
- As regras de acesso, a auditoria e as validações ficam **no banco** (`supabase/migrations`), não só na tela.

## Rodar no computador (para desenvolvedores)

```bash
cp .env.example .env.local   # preencha com as chaves do Supabase
npm install
npm run dev
```

Nunca faça commit de `.env.local` nem de chaves.
