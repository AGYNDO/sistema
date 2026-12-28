# Como colocar o sistema da AGYNDO no ar

Guia para quem não é programador. São três serviços gratuitos, todos em nome da associação:

| Serviço | Para que serve | Conta |
|---|---|---|
| **GitHub** | guarda o código do sistema | organização `agyndo` |
| **Supabase** | banco de dados, logins e arquivos (PDFs) | e-mail associacaoagyndo@gmail.com |
| **Vercel** | deixa o sistema acessível pela internet | entrar com o GitHub |

> Regra de ouro: as **chaves** do Supabase nunca vão para o GitHub nem para mensagens.
> Elas só são coladas no próprio site da Vercel (passo 3).

---

## Passo 1 · Criar o banco no Supabase (10 minutos)

1. Abra <https://supabase.com> e clique em **Start your project**. Crie a conta com o e-mail **associacaoagyndo@gmail.com**.
2. Clique em **New project**:
   - Name: `agyndo-sistema`
   - Database Password: clique em **Generate a password** e guarde essa senha num lugar seguro (não vamos precisar dela no dia a dia).
   - Region: **South America (São Paulo)**.
   - Plano: **Free**. Clique em **Create new project** e espere uns 2 minutos.
3. No menu da esquerda, abra **SQL Editor** → **New query**.
4. Abra o arquivo `supabase/instalar.sql` (no GitHub, clique no arquivo e depois no botão **Copy raw file**), cole tudo no editor e clique em **Run**. Deve aparecer *Success*.
5. Bloquear cadastros abertos: menu **Authentication** → **Sign In / Providers** → desligue **Allow new users to sign up** → **Save**.
   (Assim só o Administrador cria acessos, de dentro do sistema.)
6. Criar o seu login de Administrador: **Authentication** → **Users** → **Add user** → **Create new user**.
   Coloque o seu e-mail e uma senha forte, deixe marcado **Auto Confirm User** e clique em **Create user**.
7. Volte ao **SQL Editor** → **New query**, cole o texto abaixo **trocando o nome e o e-mail pelos seus** e clique em **Run**:

   ```sql
   insert into public.perfis (id, nome, cargo, papel, trocar_senha)
   select id, 'SEU NOME COMPLETO', 'Presidente', 'admin', false
   from auth.users where email = 'SEU-EMAIL-AQUI';
   ```

8. Pegue as chaves: **Project Settings** (engrenagem) → **API Keys** (ou **Data API**). Deixe esta aba aberta; você vai copiar três informações no passo 3:
   - **Project URL** (algo como `https://abcd.supabase.co`)
   - **anon public** (chave pública)
   - **service_role** (chave secreta: clique em *Reveal*)

## Passo 2 · O código no GitHub

Já feito pelo Claude depois que você criou a organização `agyndo`, o repositório e liberou o acesso.

## Passo 3 · Publicar na Vercel (10 minutos)

1. Abra <https://vercel.com/signup> e escolha **Continue with GitHub** (use a sua conta do GitHub, que é dona da organização `agyndo`). Plano **Hobby**.
2. Clique em **Add New… → Project**. Se a organização `agyndo` não aparecer, clique em **Adjust GitHub App Permissions** e libere o repositório `sistema`.
3. Escolha o repositório **sistema** → **Import**.
4. Abra **Environment Variables** e cadastre as três, copiando do Supabase (passo 1.8):

   | Name | Value |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | Project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | chave anon public |
   | `SUPABASE_SERVICE_ROLE_KEY` | chave service_role (secreta) |

5. Clique em **Deploy** e espere uns 2 minutos. A Vercel mostra o endereço do sistema (algo como `agyndo-sistema.vercel.app`).
6. Entre com o e-mail e a senha do passo 1.6.

Depois, se quiser um endereço próprio como `painel.agyndo.org.br`, é só adicionar em **Settings → Domains** na Vercel e criar o registro que ela indicar no provedor do domínio.

## Passo 4 · Primeiros usos

1. **Entregas e termos** → no termo do HEMNSL de ago. a out./2026 (já cadastrado), clique em **Anexar PDF** e envie o termo assinado.
2. **Usuários e configurações** → **Cadastrar usuário** para cada membro da Diretoria e do Conselho Fiscal. O sistema mostra uma **senha provisória**: envie por mensagem reservada. No primeiro acesso a pessoa cria a própria senha.
3. Comece a lançar famílias, entregas, receitas e despesas. Tudo vai para o **Histórico de auditoria**.

## Dúvidas comuns

- **Esqueceram a senha?** Em *Usuários e configurações* → *Gerenciar* → *Gerar nova senha provisória*.
- **Alguém saiu da Diretoria?** *Gerenciar* → Acesso: *Desativado*. O histórico dessa pessoa continua guardado.
- **Custa algo?** Supabase Free e Vercel Hobby são gratuitos para o tamanho da AGYNDO (até 500 MB de banco e 1 GB de arquivos no Supabase). O Supabase pausa projetos gratuitos com pouco uso em 7 dias. Para evitar isso, o próprio sistema consulta o banco quatro vezes por dia (`vercel.json`). Isso reduz muito o risco, mas o Supabase não dá garantia no plano gratuito. Se pausar, entre no painel do Supabase e clique em **Resume project**; os dados continuam lá.
- **Backup:** o plano gratuito do Supabase não guarda cópias diárias para restaurar. Recomenda-se exportar os dados mensalmente (em breve o sistema terá um botão de exportação).
