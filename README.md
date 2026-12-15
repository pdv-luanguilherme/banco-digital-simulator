# Banco Digital Simulator — Etapa 1 (fundação)

## Arquitetura
HTML/CSS/JS estático na Vercel + Supabase (Auth e Postgres). O "backend" de permissões é o banco: RLS, privilégios por coluna e funções que checam o papel.
As páginas HTML do admin são arquivos estáticos (a casca pode ser baixada), mas nenhum dado é entregue a quem não é admin.
A sessão fica no armazenamento do navegador (padrão do supabase-js), não em cookie HttpOnly.

## Banco de dados
1. Crie um projeto Supabase **exclusivo** para este sistema.
2. Em SQL Editor, execute `supabase/schema.sql` uma vez.
3. Authentication > URL Configuration: defina a Site URL e libere `SEU-ENDERECO/**` (local: `http://localhost:3000/**`).
4. Mantenha a confirmação de e-mail ativa. Para produção, configure SMTP próprio.

## Primeiro administrador
1. Authentication > Users > Add user (e-mail e senha forte, já confirmado).
2. No SQL Editor:
   `update public.profiles set role='admin' where id=(select id from auth.users where email='SEU-EMAIL');`
3. Acesse `/admin/`.

## Variáveis e execução local (Node 20.6+)
Copie `.env.example` para `.env`, preencha com a URL e a chave **anon/publishable** (nunca a service_role) e rode `npm run dev`.

## Vercel
Importe o repositório, cadastre `SUPABASE_URL` e `SUPABASE_ANON_KEY` em Environment Variables e publique.

## Integração futura com a maquininha
Deverá ser uma API no servidor (Vercel Functions ou Supabase Edge Functions) com segredo próprio. O banco não será compartilhado.
