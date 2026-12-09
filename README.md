# Biblioteca Acadêmica

FACET-SNP-310 – Trabalho Final (2026.2)

## Integrantes

- Francisco Everal De Lima Furtado – @everaldo321

## Tema, entidades e funcionalidades

Aplicação full stack para gerenciamento de uma biblioteca.

- Entidade principal: livros — título, autor, ISBN, data de publicação, páginas, disponibilidade e categoria.
- Entidade secundária: categorias — nome e descrição.
- CRUD completo das duas entidades.
- Filtros combináveis por título e categoria.
- Consulta pública de estados e municípios da API do IBGE.

## Autenticação

Opção A — JWT próprio.

Usuário de teste:

- E-mail: `admin@biblioteca.com`
- Senha: `Admin123!`

O usuário e a senha são criados pelo script `backend/seed.js`; a senha é armazenada com bcrypt.

## Como executar

1. Instale e inicie o MySQL.
2. Crie o banco e as tabelas:
   ```bash
   mysql -u USUARIO -p < backend/schema.sql
   ```
3. Configure o back-end:
   ```bash
   cd backend
   cp .env.example .env
   npm install
   npm run seed
   npm run dev
   ```
4. Em outro terminal, configure e execute o front-end:
   ```bash
   cd frontend
   cp .env.example .env
   npm install
   npm run dev
   ```

## Rotas da API

Todas as rotas abaixo exigem `Authorization: Bearer <token>`, exceto o login.

| Método | Caminho | Filtros | Proteção |
|---|---|---|---|
| POST | `/api/auth/login` | — | Pública |
| GET | `/api/livros` | `titulo`, `categoriaId` | Protegida |
| GET | `/api/livros/:id` | — | Protegida |
| POST | `/api/livros` | — | Protegida |
| PUT | `/api/livros/:id` | — | Protegida |
| DELETE | `/api/livros/:id` | — | Protegida |
| GET | `/api/categorias` | — | Protegida |
| GET | `/api/categorias/:id` | — | Protegida |
| POST | `/api/categorias` | — | Protegida |
| PUT | `/api/categorias/:id` | — | Protegida |
| DELETE | `/api/categorias/:id` | — | Protegida |
