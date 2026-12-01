# 🛍️ Mercado

Sistema de mercado full-stack com catálogo de produtos, ofertas e gestão de
usuários. Backend em Node.js/TypeScript (Express + Knex) com autenticação JWT e
controle de acesso por papel; frontend em React + TypeScript (Vite).

> SQLite é usado **apenas em desenvolvimento**. Em produção o banco é
> **PostgreSQL**. A troca é feita por variável de ambiente, sem mudar o código.

---

## Índice

- [Funcionalidades](#funcionalidades)
- [Arquitetura](#arquitetura)
- [Pré-requisitos](#pré-requisitos)
- [Como rodar (desenvolvimento)](#como-rodar-desenvolvimento)
- [Como rodar com Docker](#como-rodar-com-docker)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Scripts](#scripts)
- [Testes e qualidade](#testes-e-qualidade)
- [CI/CD](#cicd)
- [Documentação](#documentação)
- [Estrutura de pastas](#estrutura-de-pastas)

---

## Funcionalidades

- **Autenticação JWT** — login e registro, token Bearer com expiração.
- **Controle de acesso por papel** (`user`, `admin`, `dev`):
  - **user** — navega o catálogo, cria e gerencia as próprias ofertas.
  - **admin** — tudo do user, mais gestão de produtos, categorias e usuários.
  - **dev** — tudo do admin, mais o histórico de ações e a criação de contas
    privilegiadas.
- **Catálogo** — produtos por categoria com as ofertas disponíveis e preços.
- **CRUD completo** de categorias, produtos, ofertas e usuários.
- **Histórico** — registro de ações do sistema (visível para `dev`).
- **Segurança** — senhas com hash bcrypt, proteção contra SQL injection
  (whitelist de colunas), bloqueio de escalonamento de privilégio e verificação
  de propriedade das ofertas.

## Arquitetura

```
┌──────────────┐        HTTP/JSON (JWT)        ┌──────────────┐
│   Frontend   │ ───────────────────────────► │   Backend    │
│ React + Vite │                               │   Express    │
└──────────────┘                               │   + Knex     │
                                               └──────┬───────┘
                                                      │
                                   ┌──────────────────┴─────────────────┐
                                   │                                    │
                             dev │ SQLite                     prod │ PostgreSQL
```

- **Backend** (`server/`) — API REST em Express. Camada de acesso a dados com
  **Knex** (query builder, não ORM), migrations versionadas e driver trocável
  (`better-sqlite3` em dev, `pg` em prod).
- **Frontend** (`web/`) — SPA em React 19 com `react-router-dom` e `axios`;
  interceptor injeta o JWT e trata expiração de sessão.

> **Por que Knex e não um ORM?** Knex é um _query builder_: escreve SQL de forma
> programática e portável entre SQLite e PostgreSQL, sem a camada de mapeamento
> objeto-relacional de um ORM. Mantém o controle sobre as queries e facilita a
> portabilidade dev ↔ prod.

## Pré-requisitos

- Node.js 20+
- npm 10+
- (opcional) Docker e Docker Compose

## Como rodar (desenvolvimento)

### 1. Backend

```bash
cd server
npm install
cp .env.example .env     # ajuste JWT_SECRET e as credenciais do seed se quiser
npm run dev              # sobe em http://localhost:3333 (SQLite + seed dev)
```

Na primeira execução são aplicadas as migrations e criado um usuário `dev`
(credenciais vindas de `DEV_USERNAME`/`DEV_PASSWORD`, ou geradas e impressas no
log).

### 2. Frontend

```bash
cd web
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:3333
npm run dev              # sobe em http://localhost:3000
```

Acesse `http://localhost:3000`, faça login com o usuário `dev` e explore.

## Como rodar com Docker

Sobe API + PostgreSQL já conectados:

```bash
docker compose up --build
```

A API fica em `http://localhost:3333` usando o PostgreSQL do compose
(`DB_CLIENT=pg`). Variáveis podem ser ajustadas no `docker-compose.yml`.

## Variáveis de ambiente

### Backend (`server/.env`)

| Variável       | Descrição                                   | Padrão (dev)   |
| -------------- | ------------------------------------------- | -------------- |
| `DB_CLIENT`    | `sqlite` (dev) ou `pg` (prod)               | `sqlite`       |
| `SQLITE_FILE`  | Caminho do arquivo SQLite (quando `sqlite`) | `./dev.sqlite` |
| `DATABASE_URL` | String de conexão PostgreSQL (quando `pg`)  | —              |
| `JWT_SECRET`   | Segredo de assinatura do JWT (**troque!**)  | —              |
| `DEV_USERNAME` | Usuário do seed de desenvolvimento          | `dev`          |
| `DEV_PASSWORD` | Senha do seed de desenvolvimento            | (gerada)       |
| `PORT`         | Porta da API                                | `3333`         |

### Frontend (`web/.env`)

| Variável       | Descrição       | Padrão                  |
| -------------- | --------------- | ----------------------- |
| `VITE_API_URL` | URL base da API | `http://localhost:3333` |

## Scripts

Na raiz (qualidade do projeto):

| Script                 | O que faz                |
| ---------------------- | ------------------------ |
| `npm run lint`         | ESLint                   |
| `npm run format`       | Prettier (escreve)       |
| `npm run format:check` | Prettier (somente checa) |

No `server/`:

| Script                  | O que faz                            |
| ----------------------- | ------------------------------------ |
| `npm run dev`           | API em modo desenvolvimento (SQLite) |
| `npm run build`         | Compila TypeScript para `dist/`      |
| `npm start`             | Roda a build de produção             |
| `npm test`              | Testes (Jest + Supertest)            |
| `npm run test:coverage` | Testes com relatório de cobertura    |

No `web/`:

| Script            | O que faz                     |
| ----------------- | ----------------------------- |
| `npm run dev`     | Dev server (Vite)             |
| `npm run build`   | Build de produção em `build/` |
| `npm run preview` | Serve a build localmente      |

## Testes e qualidade

- **Testes de API** cobrindo login, bloqueio de acesso não autenticado (401),
  RBAC, bloqueio de escalonamento de privilégio, rejeição de SQL injection e o
  catálogo público.
- **Lint/format** com ESLint + Prettier, **hooks** com Husky e `lint-staged`.
- **SAST** com Semgrep (regras customizadas em `.semgrep.yml`).

## CI/CD

- **CI** (`.github/workflows/ci.yml`) — roda em push na `dev` e em PR para a
  `master`: lint, format, typecheck, testes com cobertura, SAST (Semgrep) e DAST
  (OWASP ZAP).
- **Deploy** (`.github/workflows/deploy.yml`) — manual (`workflow_dispatch`),
  com ambientes `dev`/`prod`, publicando a API (ECR/EC2) e o front (S3 +
  CloudFront). Veja [`docs/deploy.md`](docs/deploy.md).

### Branches

- `dev` — ambiente de desenvolvimento.
- `master` — ambiente de produção (protegida: recebe código apenas via Pull
  Request a partir da `dev`, sem push direto).

## Documentação

Na pasta [`docs/`](docs/):

- [`architecture.md`](docs/architecture.md) — visão geral e decisões técnicas.
- [`api.md`](docs/api.md) — endpoints, parâmetros e respostas.
- [`database.md`](docs/database.md) — esquema e migrations.
- [`security.md`](docs/security.md) — medidas de segurança adotadas.
- [`deploy.md`](docs/deploy.md) — pipeline de deploy na AWS.

## Estrutura de pastas

```
.
├── server/              # API (Express + Knex + TypeScript)
│   ├── src/
│   │   ├── controllers/  # regras de cada recurso
│   │   ├── database/      # conexão + migrations
│   │   ├── app.ts         # app Express (sem listen; testável)
│   │   ├── routes.ts      # rotas públicas e protegidas
│   │   └── server.ts      # bootstrap (migrate + seed + listen)
│   └── tests/             # Jest + Supertest
├── web/                 # SPA (React + Vite + TypeScript)
│   └── src/
│       ├── components/    # Layout, tabela, modal, campos
│       ├── pages/         # Login, Register, Catálogo
│       ├── api.ts         # axios + interceptors JWT
│       └── resources.ts   # configuração do CRUD genérico
├── docs/                # documentação
├── .github/workflows/   # CI e deploy
└── docker-compose.yml
```

## Licença

MIT.
