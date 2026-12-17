# 🛍️ Mercado

Sistema de mercado full-stack com catálogo de produtos, ofertas e gestão de
usuários. Backend em Node.js/TypeScript (Express + Knex) com autenticação JWT e
controle de acesso por papel; frontend em React + TypeScript (Vite).

> SQLite é usado **apenas em desenvolvimento**. Em produção o banco é
> **PostgreSQL**. A troca é feita por variável de ambiente, sem mudar o código.

**Requisitos:** só **Docker** para rodar tudo (recomendado — não precisa
instalar Node). Para rodar sem Docker: **Node.js 26 LTS**.

---

## Índice

- [Funcionalidades](#funcionalidades)
- [Arquitetura](#arquitetura)
- [Pré-requisitos](#pré-requisitos)
- [Como rodar com Docker (recomendado)](#como-rodar-com-docker-recomendado)
- [Como rodar sem Docker (desenvolvimento)](#como-rodar-sem-docker-desenvolvimento)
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
- **Imagens** — envio de fotos do computador para produtos e usuários (guardadas
  no banco, reduzidas no navegador antes do envio) ou uso de uma URL externa.
  Descrição e imagem são opcionais.
- **Minha conta** — o usuário comum edita o próprio cadastro e troca a senha.
- **Histórico** — registro de ações do sistema (visível para `dev`).
- **Segurança** — senhas com hash bcrypt, proteção contra SQL injection
  (whitelist de colunas), bloqueio de escalonamento de privilégio, verificação
  de propriedade das ofertas, validação de preços e dados de usuário, e upload
  que confere o tipo real do arquivo (SVG recusado).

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

**Opção 1 — Docker (recomendado):** só o Docker com Docker Compose. Não
precisa instalar Node nem banco: as imagens já trazem **Node.js 26** e
**PostgreSQL**.

**Opção 2 — sem Docker:** **Node.js 26 (LTS)** e npm. A versão está fixada no
`.nvmrc` (com nvm, basta `nvm use`) e no campo `engines` dos `package.json`.

## Como rodar com Docker (recomendado)

Sobe o sistema completo — PostgreSQL + API + front — com um comando:

```bash
docker compose up --build
```

| Serviço | Endereço                |
| ------- | ----------------------- |
| Front   | <http://localhost:3000> |
| API     | <http://localhost:3333> |

Login inicial: usuário `developer`, senha `troque-esta-senha` (definidos no
`docker-compose.yml` — troque antes de usar fora da sua máquina).

Para parar: `docker compose down` (com `-v` apaga também os dados do banco).

## Como rodar sem Docker (desenvolvimento)

Requer **Node.js 26**. Usa SQLite, sem precisar de banco instalado. Use dois
terminais, ambos começando na raiz do projeto.

### 1. Backend (terminal 1)

```bash
cd server
npm install
cp .env.example .env     # ajuste JWT_SECRET e as credenciais do seed se quiser
npm run dev              # sobe em http://localhost:3333 (SQLite + seed dev)
```

Na primeira execução são aplicadas as migrations e criado um usuário `dev`
(credenciais vindas de `DEV_USERNAME`/`DEV_PASSWORD`, ou geradas e impressas no
log).

### 2. Frontend (terminal 2)

```bash
cd web
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:3333
npm run dev              # sobe em http://localhost:3000
```

Acesse `http://localhost:3000` e faça login com o `DEV_USERNAME`/`DEV_PASSWORD`
do `server/.env`.

## Variáveis de ambiente

### Backend (`server/.env`)

| Variável                                                  | Descrição                                                                         | Padrão                         |
| --------------------------------------------------------- | --------------------------------------------------------------------------------- | ------------------------------ |
| `DB_CLIENT`                                               | `sqlite` (dev) ou `pg` (PostgreSQL)                                               | `sqlite`                       |
| `SQLITE_FILE`                                             | Arquivo do SQLite (quando `sqlite`)                                               | `src/database/database.sqlite` |
| `DATABASE_URL`                                            | Conexão PostgreSQL, ex.: `postgres://user:senha@host:5432/db?sslmode=require`     | —                              |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Alternativa à `DATABASE_URL` (usada no `docker-compose.yml`)                      | —                              |
| `JWT_SECRET`                                              | Segredo de assinatura do JWT (**troque!**)                                        | —                              |
| `DEV_USERNAME`                                            | Usuário administrador criado na primeira execução                                 | `developer`                    |
| `DEV_PASSWORD`                                            | Senha desse usuário (vazia: é gerada e mostrada no log)                           | —                              |
| `CORS_ORIGIN`                                             | URL(s) do front autorizadas, separadas por vírgula. Vazia: aceita qualquer origem | — (use em produção)            |
| `PORT`                                                    | Porta da API                                                                      | `3333`                         |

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
  RBAC, bloqueio de escalonamento de privilégio, rejeição de SQL injection,
  catálogo público, busca e validação de entradas. A suíte roda **em SQLite e em
  PostgreSQL** (`TEST_DB_CLIENT=pg`), garantindo o mesmo comportamento em dev e
  em produção.
- **Lint/format** com ESLint + Prettier, **hooks** com Husky e `lint-staged`.
- **SAST** com Semgrep (regras customizadas em `.semgrep.yml`).

## CI/CD

- **CI** (`.github/workflows/ci.yml`) — roda em push na `dev` e em PR para a
  `master`: lint, format, typecheck, testes com cobertura (SQLite e
  PostgreSQL), build das imagens Docker subindo o sistema completo, SAST
  (Semgrep) e DAST (OWASP ZAP).
- **Deploy** (`.github/workflows/deploy.yml`) — manual (`workflow_dispatch`),
  com ambientes `dev`/`prod`, publicando a API (ECR/EC2 atrás do CloudFront,
  banco no RDS) e o front (S3 + CloudFront). **Passo a passo completo da
  infraestrutura ao primeiro deploy em [`docs/deploy.md`](docs/deploy.md).**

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
- [`deploy.md`](docs/deploy.md) — passo a passo do deploy na AWS.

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
