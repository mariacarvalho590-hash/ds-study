# DS Study

Sistema de organização de estudos construído com **Vite + React + TypeScript**, **Shadcn UI**, **Supabase**, **Tailwind CSS**, **React Router DOM**, **Recharts**, **React Hook Form** e **Zod**.

## Funcionalidades

- Autenticação com Supabase Auth
- Dashboard com indicadores e gráficos
- Gestão de tarefas em lista, kanban e calendário
- CRUD de matérias, provas e metas
- Relatórios de produtividade
- Configurações de perfil, tema e notificações
- Lembretes básicos com a API de notificações do navegador
- Seed inicial automática para novos usuários

## Como executar

```bash
npm install
cp .env.example .env
npm run dev
```

## Variáveis de ambiente

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

## Configuração do Supabase

1. Crie um projeto no Supabase.
2. Ative o provedor de autenticação por email/senha.
3. Execute o conteúdo de `supabase/migrations/schema.sql` no SQL Editor.
4. Preencha as variáveis do `.env`.

## Seed inicial

O projeto chama automaticamente a função `seed_initial_data()` no primeiro acesso autenticado do usuário. Ela cria:

- Matérias de exemplo
- Tarefas iniciais
- Uma prova futura
- Metas básicas
- Sessões de estudo simuladas

## Deploy na Vercel

O arquivo `vercel.json` já inclui rewrite para SPA.

```bash
npm run build
```

Depois, basta conectar o repositório à Vercel e configurar as variáveis de ambiente do Supabase.
