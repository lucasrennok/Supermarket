# Arquitetura

## Visão geral

O sistema é dividido em duas aplicações independentes:

- **`server/`** — API REST em Node.js + TypeScript (Express). Responsável por
  autenticação, regras de negócio e acesso ao banco.
- **`web/`** — SPA em React + TypeScript (Vite). Consome a API via HTTP/JSON.

A comunicação é stateless: o frontend guarda o token JWT e o envia no cabeçalho
`Authorization: Bearer <token>` a cada requisição protegida.

## Backend

### Camadas

```
server/src/
├── app.ts            # cria o app Express (middlewares + rotas). NÃO dá listen.
├── server.ts         # bootstrap: migrate + seed + listen.
├── bootstrap.ts      # migrate() e seedDev()
├── routes.ts         # define rotas públicas e protegidas
├── auth.ts           # JWT (sign/verify), middleware e helpers de segurança
├── controllers/      # uma classe por recurso
└── database/
    ├── connections.ts  # conexão Knex (sqlite em dev, pg em prod)
    └── migrations/     # esquema versionado
```

A separação entre `app.ts` (sem `listen`) e `server.ts` permite instanciar o app
em memória nos testes (Supertest) sem abrir uma porta.

### Banco de dados — Knex

Usamos **Knex**, um _query builder_ (não um ORM). Ele gera SQL de forma
programática e portável, o que permite usar **SQLite em desenvolvimento** e
**PostgreSQL em produção** com o mesmo código. A escolha do driver é feita em
`database/connections.ts` a partir de `DB_CLIENT`:

- `DB_CLIENT=sqlite` → `better-sqlite3` (arquivo local).
- `DB_CLIENT=pg` → `pg` (PostgreSQL).

As migrations em `database/migrations/` criam e versionam o esquema; são
aplicadas automaticamente no bootstrap em dev e podem ser rodadas no deploy.

## Frontend

SPA em React 19 com `react-router-dom`. Pontos principais:

- **`api.ts`** — instância `axios` com dois interceptors: um injeta o token nas
  requisições, outro detecta `401` e encerra a sessão (limpa o storage e volta
  ao login).
- **`auth.tsx`** — contexto de autenticação (`AuthProvider`/`useAuth`) com
  `login`/`logout` e os dados do usuário.
- **`resources.ts`** — descreve cada recurso (colunas, campos de formulário,
  endpoints e permissões). Um único componente genérico (`ResourceView`) renderiza
  a tabela, a busca e os formulários de criação/edição para todos os recursos.
- **`Layout.tsx`** — navegação lateral que mostra apenas as seções permitidas ao
  papel do usuário logado.

## Decisões técnicas

| Decisão                          | Motivo                                                     |
| -------------------------------- | ---------------------------------------------------------- |
| JWT em vez de sessão em server   | API stateless, escala horizontalmente sem store de sessão. |
| Knex em vez de ORM               | SQL portável dev↔prod, controle total das queries.         |
| SQLite (dev) / PostgreSQL (prod) | Setup zero em dev; banco robusto em produção.              |
| `app` separado do `listen`       | Testes de integração rápidos com Supertest.                |
| CRUD genérico no front           | Menos código duplicado; novo recurso = nova config.        |
