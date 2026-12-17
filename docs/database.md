# Banco de dados

## Estratégia

- **Desenvolvimento:** SQLite (arquivo local, zero configuração).
- **Produção:** PostgreSQL.

O mesmo código atende os dois graças ao **Knex**. A seleção do driver é feita por
`DB_CLIENT` em `server/src/database/connections.ts`.

As migrations em `server/src/database/migrations/` versionam o esquema e são
aplicadas no bootstrap (dev) ou no deploy (prod).

## Esquema

### `user`

| Coluna      | Tipo  | Observações                 |
| ----------- | ----- | --------------------------- |
| `username`  | texto | **PK**                      |
| `name`      | texto |                             |
| `email`     | texto | único                       |
| `password`  | texto | hash bcrypt                 |
| `phone`     | texto | único                       |
| `type`      | texto | `user` / `admin` / `dev`    |
| `image_url` | texto | opcional (vazio = sem foto) |

### `category`

| Coluna        | Tipo  | Observações |
| ------------- | ----- | ----------- |
| `name`        | texto | **PK**      |
| `description` | texto | opcional    |

### `product`

| Coluna        | Tipo    | Observações                             |
| ------------- | ------- | --------------------------------------- |
| `id`          | inteiro | **PK**, auto-incremento                 |
| `name`        | texto   |                                         |
| `description` | texto   | opcional                                |
| `image_url`   | texto   | opcional: `/images/<id>` ou URL externa |
| `category`    | texto   | **FK** → `category.name`                |

### `offer`

| Coluna          | Tipo    | Observações                     |
| --------------- | ------- | ------------------------------- |
| `id`            | inteiro | **PK**, auto-incremento         |
| `price`         | decimal |                                 |
| `quantity`      | inteiro |                                 |
| `product_id`    | inteiro | **FK** → `product.id`           |
| `quantity_type` | texto   | enum: `kg`, `un`, `g`           |
| `provider`      | texto   | **FK** → `user.username` (dono) |
| `status`        | texto   | `ativa`, `pausada`, `esgotada`  |

### `history`

| Coluna       | Tipo     | Observações             |
| ------------ | -------- | ----------------------- |
| `id`         | inteiro  | **PK**, auto-incremento |
| `created_at` | datetime |                         |
| `username`   | texto    | quem executou           |
| `action`     | texto    | descrição da ação       |

### `image`

| Coluna        | Tipo     | Observações                          |
| ------------- | -------- | ------------------------------------ |
| `id`          | inteiro  | **PK**, auto-incremento              |
| `mime`        | texto    | `image/jpeg`, `png`, `webp` ou `gif` |
| `data`        | binário  | o arquivo (`bytea` / `blob`)         |
| `size`        | inteiro  | bytes (máx. 2 MB)                    |
| `uploaded_by` | texto    | quem enviou                          |
| `created_at`  | datetime |                                      |

## Relacionamentos

```
user (1) ──< offer (provider)
category (1) ──< product ──< offer
```

## Migrations

Ordem de aplicação:

1. `00_create_user`
2. `01_create_category`
3. `02_create_product`
4. `03_create_offer`
5. `04_create_history`
6. `05_create_image`

As migrations são registradas no banco **sem extensão** (`00_create_user`), de
modo que o mesmo banco funciona rodando em TypeScript (dev/testes) ou compilado
em JavaScript (Docker/produção). Bancos antigos, que gravavam `.ts`/`.js`, são
normalizados automaticamente na inicialização.

## Testes nos dois bancos

```bash
npm test                                   # SQLite (padrão)
TEST_DB_CLIENT=pg DB_HOST=localhost DB_PORT=5432 \
  DB_USER=... DB_PASSWORD=... DB_NAME=... npm test   # PostgreSQL
```
