# Deploy

O deploy é **manual** (`workflow_dispatch`) e roda na AWS. O workflow está em
`.github/workflows/deploy.yml`.

## Como disparar

1. Aba **Actions** do repositório → workflow **Deploy (manual)**.
2. **Run workflow**, escolhendo o ambiente: `dev` ou `prod`.
3. O job usa os _secrets_ do **GitHub Environment** correspondente.

> Por convenção, a branch `dev` publica no ambiente de desenvolvimento e a
> `master` em produção.

## O que o workflow faz

```
checkout
  └─ credenciais AWS (OIDC / role-to-assume)
       ├─ API:  docker build ./server → push no Amazon ECR
       │         └─ SSH na EC2: docker pull + run (DB_CLIENT=pg)
       └─ Front: npm ci + build (web/build) → S3 sync → invalidação CloudFront
```

- **API** — a imagem Docker é construída a partir de `server/Dockerfile`,
  enviada ao **Amazon ECR** e executada numa instância **EC2** via SSH, com
  `DB_CLIENT=pg` apontando para o PostgreSQL de produção.
- **Front** — build estático do Vite (saída em `web/build`), sincronizado para
  um bucket **S3** e servido via **CloudFront** (o cache é invalidado ao fim).

## Secrets necessários

Configure-os em cada **Environment** (`dev` e `prod`):

| Secret                | Uso                                             |
| --------------------- | ----------------------------------------------- |
| `AWS_REGION`          | região AWS                                      |
| `AWS_DEPLOY_ROLE_ARN` | role assumida para o deploy                     |
| `ECR_REPOSITORY`      | nome do repositório no ECR                      |
| `EC2_HOST`            | host da instância EC2                           |
| `EC2_USER`            | usuário SSH                                     |
| `EC2_SSH_KEY`         | chave privada SSH                               |
| `DATABASE_URL`        | string de conexão do PostgreSQL                 |
| `JWT_SECRET`          | segredo do JWT em produção                      |
| `DEV_USERNAME`        | usuário administrativo inicial                  |
| `DEV_PASSWORD`        | senha do usuário inicial                        |
| `API_URL`             | URL pública da API (injetada no build do front) |
| `S3_BUCKET`           | bucket do front                                 |
| `CLOUDFRONT_DIST_ID`  | distribuição do CloudFront                      |

## Pré-requisitos de infraestrutura

- Repositório ECR criado.
- Instância EC2 com Docker instalado e acesso ao ECR.
- Banco PostgreSQL acessível pela EC2.
- Bucket S3 + distribuição CloudFront para o front.
- Role IAM com permissões de ECR, EC2, S3 e CloudFront, confiável para o OIDC do
  GitHub Actions.
