# Deploy na AWS — passo a passo

O deploy é **manual**: alguém revisa o que entrou na branch e dispara o workflow
`.github/workflows/deploy.yml` pela aba **Actions**, escolhendo o momento. Este
guia monta a infraestrutura do zero, configura o GitHub e faz o primeiro deploy.

> **Custos:** os recursos abaixo podem ser cobrados fora do nível gratuito da
> sua conta AWS (principalmente RDS, EC2 e Elastic IP). Confira o Free Tier da
> sua conta antes de criar e use a seção [Remover tudo](#remover-tudo) quando
> não precisar mais.

## Índice

- [Arquitetura](#arquitetura)
- [Antes de começar](#antes-de-começar)
- [1. Repositório de imagens (ECR)](#1-repositório-de-imagens-ecr)
- [2. Banco PostgreSQL (RDS)](#2-banco-postgresql-rds)
- [3. Servidor da API (EC2)](#3-servidor-da-api-ec2)
- [4. HTTPS para a API (CloudFront)](#4-https-para-a-api-cloudfront)
- [5. Front (S3 + CloudFront)](#5-front-s3--cloudfront)
- [6. Permissão de deploy para o GitHub (IAM + OIDC)](#6-permissão-de-deploy-para-o-github-iam--oidc)
- [7. Environments e secrets no GitHub](#7-environments-e-secrets-no-github)
- [8. Primeiro deploy](#8-primeiro-deploy)
- [Atualizar e voltar versão](#atualizar-e-voltar-versão)
- [Problemas comuns](#problemas-comuns)
- [Segurança](#segurança)
- [Remover tudo](#remover-tudo)

## Arquitetura

```
Navegador
 ├─ https://<front>.cloudfront.net ─► CloudFront ─► S3 (build do Vite, bucket privado)
 └─ https://<api>.cloudfront.net   ─► CloudFront ─► EC2 :3333 (container da API) ─► RDS PostgreSQL

GitHub Actions (disparo manual)
 ├─ build da imagem da API ─► ECR ─► EC2 (via SSH: docker pull + run)
 └─ build do front ─► S3 ─► invalidação do cache do CloudFront
```

**Por que um CloudFront na frente da API?** O front é servido em HTTPS. Se ele
chamar a API em `http://`, o navegador bloqueia (_mixed content_). O CloudFront
dá HTTPS para a API com o domínio `*.cloudfront.net`, sem você precisar ter um
domínio próprio nem gerenciar certificado.

## Antes de começar

- Uma conta AWS com acesso de administrador.
- Acesso de administrador ao repositório no GitHub.
- Escolha **uma região** e use a mesma em tudo (os exemplos usam `us-east-1`).
- Os passos valem para **um ambiente**. Para ter `dev` e `prod` separados,
  repita os passos 2 a 5 para cada um (com nomes diferentes, ex.:
  `supermarket-dev` e `supermarket-prod`). Dá para começar só com `dev`.

Ao longo do guia, anote os valores marcados com 📝 — eles viram os secrets do
GitHub no passo 7.

## 1. Repositório de imagens (ECR)

1. Console AWS → **Elastic Container Registry** → **Create repository**.
2. Visibilidade **Private**, nome `supermarket-api` → **Create**.
3. 📝 `ECR_REPOSITORY` = `supermarket-api`
4. (Opcional) Em **Lifecycle policy**, crie uma regra para manter só as últimas
   10 imagens e não acumular custo de armazenamento.

## 2. Banco PostgreSQL (RDS)

1. **RDS** → **Create database** → **Standard create** → **PostgreSQL**.
2. Template: **Free tier** (se aparecer para sua conta) ou **Dev/Test**.
3. **DB instance identifier**: `supermarket-dev`.
4. **Master username**: `supermarket`. Defina uma senha forte.
   - Evite na senha os caracteres `@ : / ? # % &` — eles quebram a URL de
     conexão (ou codifique-os em URL, ex.: `@` → `%40`).
5. Instância pequena (ex.: `db.t4g.micro`) e 20 GB de armazenamento.
6. **Connectivity**:
   - **Public access: No** (o banco não fica exposto na internet).
   - VPC: a padrão.
   - Security group: **Create new** → `supermarket-db-sg`.
7. **Additional configuration** → **Initial database name**: `supermarket`.
8. **Create database** e aguarde ficar _Available_. Copie o **Endpoint**.
9. 📝 `DATABASE_URL` =
   `postgres://supermarket:<SENHA>@<ENDPOINT>:5432/supermarket?sslmode=require`

O `sslmode=require` faz a conexão usar TLS **com verificação do certificado**. O
workflow baixa as CAs oficiais do RDS e configura o Node para confiar nelas
(`NODE_EXTRA_CA_CERTS`), então nada de desligar a verificação.

> A regra que libera a EC2 a acessar o banco é feita no passo 3.

## 3. Servidor da API (EC2)

### 3.1 Par de chaves SSH

1. **EC2** → **Key pairs** → **Create key pair**.
2. Nome `supermarket-deploy`, tipo **ED25519**, formato **.pem** → **Create**.
   O arquivo `.pem` é baixado — guarde-o bem.
3. 📝 `EC2_SSH_KEY` = o **conteúdo inteiro** do `.pem` (incluindo as linhas
   `-----BEGIN ...` e `-----END ...`).

### 3.2 Permissão para a EC2 baixar imagens do ECR

1. **IAM** → **Roles** → **Create role** → **AWS service** → **EC2**.
2. Anexe a política gerenciada **AmazonEC2ContainerRegistryReadOnly**.
3. Nome `supermarket-ec2-role` → **Create role**.

### 3.3 Criar a instância

1. **EC2** → **Launch instance**.
2. Nome `supermarket-api-dev`, imagem **Amazon Linux 2023**, tipo `t3.micro`
   (ou o elegível ao Free Tier da sua conta).
3. **Key pair**: `supermarket-deploy`.
4. **Network settings** → **Create security group** → `supermarket-api-sg`,
   com a regra **SSH (22)** de `0.0.0.0/0`.
   - Por que aberto? O deploy entra por SSH a partir dos servidores do GitHub
     Actions, que usam IPs variáveis. O acesso é só por chave (sem senha).
5. **Advanced details** → **IAM instance profile**: `supermarket-ec2-role`.
6. **Launch instance**.

### 3.4 IP fixo (Elastic IP)

Sem isso, o endereço muda quando a instância reinicia.

1. **EC2** → **Elastic IPs** → **Allocate** → selecione o IP → **Associate** →
   escolha a instância.
2. Abra a instância e copie o **Public IPv4 DNS** (algo como
   `ec2-1-2-3-4.compute-1.amazonaws.com`).
3. 📝 `EC2_HOST` = esse DNS público
4. 📝 `EC2_USER` = `ec2-user`

### 3.5 Instalar o Docker na instância

Conecte pelo console (**Connect** → **EC2 Instance Connect**) ou pelo terminal:

```bash
ssh -i supermarket-deploy.pem ec2-user@<EC2_HOST>
```

E rode:

```bash
sudo dnf install -y docker
sudo systemctl enable --now docker
sudo usermod -aG docker ec2-user
exit
```

Conecte de novo e confira com `docker ps` (deve funcionar sem `sudo`). O AWS
CLI e o `curl` já vêm no Amazon Linux 2023.

### 3.6 Liberar o banco para a EC2

1. **EC2** → **Security groups** → `supermarket-db-sg` → **Edit inbound rules**.
2. Adicione: **PostgreSQL (5432)**, origem = security group `supermarket-api-sg`.

## 4. HTTPS para a API (CloudFront)

1. **CloudFront** → **Create distribution**.
2. **Origem**:
   - **Origin domain**: o DNS público da EC2 (o `EC2_HOST` — precisa ser o
     nome, não o IP).
   - **Protocol**: **HTTP only**, **HTTP port**: `3333`.
3. **Comportamento padrão (default behavior)**:
   - **Viewer protocol policy**: Redirect HTTP to HTTPS.
   - **Allowed HTTP methods**: GET, HEAD, OPTIONS, PUT, POST, PATCH, DELETE.
   - **Cache policy**: `CachingDisabled` (a API não pode ser cacheada).
   - **Origin request policy**: `AllViewerExceptHostHeader` (repassa o
     cabeçalho `Authorization` com o JWT).
4. Crie a distribuição e copie o **Distribution domain name**
   (`dxxxxxxxx.cloudfront.net`).
5. 📝 `API_URL` = `https://dxxxxxxxx.cloudfront.net` (sem `/` no final)

Agora feche a porta da API para todo mundo **exceto o CloudFront**:

1. **Security groups** → `supermarket-api-sg` → **Edit inbound rules**.
2. Adicione **Custom TCP 3333** com origem = _prefix list_
   **`com.amazonaws.global.cloudfront.origin-facing`**.

## 5. Front (S3 + CloudFront)

### 5.1 Bucket

1. **S3** → **Create bucket** → nome único, ex.: `supermarket-front-dev-<algo>`.
2. Mantenha **Block all public access** ligado → **Create bucket**.
3. 📝 `S3_BUCKET` = nome do bucket

### 5.2 Distribuição

1. **CloudFront** → **Create distribution**.
2. **Origin domain**: o bucket. Em **Origin access**, escolha **Origin access
   control (OAC)** e crie um novo controle.
3. **Viewer protocol policy**: Redirect HTTP to HTTPS. Cache policy:
   `CachingOptimized`.
4. **Default root object**: `index.html`.
5. Crie a distribuição. O console mostra uma **política de bucket** para
   copiar: cole-a em **S3** → bucket → **Permissions** → **Bucket policy**. É
   ela que deixa só o CloudFront ler o bucket.
6. **Rotas da SPA**: na distribuição → **Error pages** → **Create custom error
   response**, duas vezes:
   - **403** → página `/index.html`, código de resposta **200**
   - **404** → página `/index.html`, código de resposta **200**

   Sem isso, abrir ou recarregar `/app/catalogo` dá erro.

7. 📝 `CLOUDFRONT_DIST_ID` = o **ID** da distribuição (ex.: `E2ABCDEF123`)
8. 📝 `FRONT_URL` = `https://dyyyyyyyy.cloudfront.net` (sem `/` no final)

O `FRONT_URL` também restringe o **CORS** da API: só o seu front pode chamá-la
pelo navegador.

## 6. Permissão de deploy para o GitHub (IAM + OIDC)

O GitHub Actions entra na AWS por **OIDC**: nenhuma chave de acesso fica
guardada no GitHub, e a permissão vale só para este repositório.

### 6.1 Provedor de identidade (uma vez por conta)

1. **IAM** → **Identity providers** → **Add provider** → **OpenID Connect**.
2. **Provider URL**: `https://token.actions.githubusercontent.com`
3. **Audience**: `sts.amazonaws.com` → **Add provider**.

(Se já existir, pule.)

### 6.2 Role de deploy

1. **IAM** → **Roles** → **Create role** → **Custom trust policy** e cole
   (troque `<ID_DA_CONTA>` pelo número da sua conta, no canto superior direito
   do console):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Federated": "arn:aws:iam::<ID_DA_CONTA>:oidc-provider/token.actions.githubusercontent.com"
      },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": {
          "token.actions.githubusercontent.com:aud": "sts.amazonaws.com"
        },
        "StringLike": {
          "token.actions.githubusercontent.com:sub": [
            "repo:lucasrennok/Supermarket:environment:dev",
            "repo:lucasrennok/Supermarket:environment:prod"
          ]
        }
      }
    }
  ]
}
```

2. Avance sem anexar políticas, dê o nome `supermarket-github-deploy` e crie.
3. Abra a role → **Add permissions** → **Create inline policy** → **JSON** e
   cole (troque `<REGIAO>`, `<ID_DA_CONTA>`, `<BUCKET>` e `<DIST_ID>`; se tiver
   `dev` e `prod`, liste os dois buckets e as duas distribuições):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "EcrLogin",
      "Effect": "Allow",
      "Action": "ecr:GetAuthorizationToken",
      "Resource": "*"
    },
    {
      "Sid": "EcrPush",
      "Effect": "Allow",
      "Action": [
        "ecr:BatchCheckLayerAvailability",
        "ecr:InitiateLayerUpload",
        "ecr:UploadLayerPart",
        "ecr:CompleteLayerUpload",
        "ecr:PutImage",
        "ecr:BatchGetImage",
        "ecr:GetDownloadUrlForLayer"
      ],
      "Resource": "arn:aws:ecr:<REGIAO>:<ID_DA_CONTA>:repository/supermarket-api"
    },
    {
      "Sid": "FrontBucket",
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": "arn:aws:s3:::<BUCKET>"
    },
    {
      "Sid": "FrontObjects",
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:DeleteObject", "s3:GetObject"],
      "Resource": "arn:aws:s3:::<BUCKET>/*"
    },
    {
      "Sid": "InvalidateFront",
      "Effect": "Allow",
      "Action": "cloudfront:CreateInvalidation",
      "Resource": "arn:aws:cloudfront::<ID_DA_CONTA>:distribution/<DIST_ID>"
    }
  ]
}
```

4. 📝 `AWS_DEPLOY_ROLE_ARN` = o **ARN** da role
   (`arn:aws:iam::<ID_DA_CONTA>:role/supermarket-github-deploy`)
5. 📝 `AWS_REGION` = a região usada (ex.: `us-east-1`)

## 7. Environments e secrets no GitHub

1. Repositório → **Settings** → **Environments** → **New environment** → `dev`.
   Repita para `prod` quando for configurar produção.
2. No `prod`, em **Deployment branches and tags**, escolha **Selected branches**
   e adicione `master`. Opcional: ative **Required reviewers** e coloque você —
   assim todo deploy em produção pede aprovação antes de rodar.
3. Em cada environment, **Add environment secret** para cada item:

| Secret                | Valor                                            |
| --------------------- | ------------------------------------------------ |
| `AWS_REGION`          | região (passo 6)                                 |
| `AWS_DEPLOY_ROLE_ARN` | ARN da role (passo 6)                            |
| `ECR_REPOSITORY`      | `supermarket-api` (passo 1)                      |
| `EC2_HOST`            | DNS público da EC2 (passo 3.4)                   |
| `EC2_USER`            | `ec2-user`                                       |
| `EC2_SSH_KEY`         | conteúdo do `.pem` (passo 3.1)                   |
| `DATABASE_URL`        | URL do PostgreSQL (passo 2)                      |
| `JWT_SECRET`          | segredo longo e aleatório (veja abaixo)          |
| `DEV_USERNAME`        | usuário administrador inicial (ex.: `developer`) |
| `DEV_PASSWORD`        | senha forte desse usuário                        |
| `API_URL`             | `https://` do CloudFront da API (passo 4)        |
| `FRONT_URL`           | `https://` do CloudFront do front (passo 5)      |
| `S3_BUCKET`           | nome do bucket (passo 5)                         |
| `CLOUDFRONT_DIST_ID`  | ID da distribuição do **front** (passo 5)        |

Para gerar o `JWT_SECRET` (use um diferente por ambiente):

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

## 8. Primeiro deploy

1. Repositório → **Actions** → **Deploy (manual)** → **Run workflow**.
2. **Use workflow from**: `dev` · **Ambiente**: `dev` → **Run workflow**.
3. Acompanhe a execução. O primeiro passo confere a configuração: se faltar
   algum secret, ou se `API_URL`/`FRONT_URL` não forem `https://`, ele para e
   diz exatamente qual.
4. Quando terminar:
   - `https://<api>.cloudfront.net/health` deve responder `{"status":"ok"}`.
   - Abra o `FRONT_URL` e entre com `DEV_USERNAME` / `DEV_PASSWORD`.

**Produção:** o mesmo, com **Use workflow from** = `master` e **Ambiente** =
`prod`. O workflow recusa deploy em `prod` a partir de qualquer outra branch.

Na primeira subida, a API cria as tabelas (migrations) e o usuário
administrador inicial sozinha.

## Atualizar e voltar versão

- **Atualizar:** depois do merge na branch, rode o workflow de novo. Cada
  deploy publica o commit atual da branch escolhida (imagem com tag
  `<ambiente>-<commit>`).
- **Voltar versão:** em **Actions** → **Deploy (manual)**, abra uma execução
  anterior que deu certo e clique em **Re-run all jobs**. Ela publica de novo
  aquele commit.

> As migrations só avançam. Se uma versão nova alterar o banco, voltar o código
> não desfaz a alteração — planeje mudanças de schema compatíveis com a versão
> anterior.

## Problemas comuns

| Sintoma                                                       | Causa provável / solução                                                                                |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Passo "Conferir configuração" falha                           | Secret faltando ou URL sem `https://`. A mensagem diz qual.                                             |
| `Not authorized to perform sts:AssumeRoleWithWebIdentity`     | Trust policy da role: confira o `repo:<usuário>/<repo>:environment:<nome>` e se o provedor OIDC existe. |
| `Credentials could not be loaded`                             | Permissão `id-token: write` ausente no workflow, ou `AWS_DEPLOY_ROLE_ARN` errado.                       |
| SSH: `i/o timeout` / `connection refused`                     | Porta 22 fechada no `supermarket-api-sg`, `EC2_HOST` errado ou instância parada.                        |
| `permission denied ... docker.sock`                           | Faltou o `usermod -aG docker ec2-user` (passo 3.5); reconecte depois de rodar.                          |
| `no basic auth credentials` / `AccessDenied` no `docker pull` | A EC2 está sem a role `supermarket-ec2-role` (passo 3.2/3.3).                                           |
| "A API não respondeu" + `ETIMEDOUT` nos logs                  | O banco não aceita a EC2: regra do `supermarket-db-sg` (passo 3.6).                                     |
| "A API não respondeu" + `password authentication failed`      | Usuário/senha errados na `DATABASE_URL`, ou caractere especial sem codificar.                           |
| "A API não respondeu" + `certificate` nos logs                | `DATABASE_URL` sem `?sslmode=require`.                                                                  |
| `502`/`504` em `https://<api>.cloudfront.net`                 | Porta 3333 não liberada para a prefix list do CloudFront (passo 4) ou origem com o IP em vez do DNS.    |
| Front abre, mas o login falha (erro de CORS no console)       | `FRONT_URL` diferente da URL do front (atenção a `/` no final e a `http` × `https`).                    |
| Erro 403/404 ao recarregar `/app/...`                         | Faltaram as páginas de erro 403/404 → `/index.html` (passo 5.2).                                        |
| Mudança não aparece no front                                  | Cache do navegador: recarregue com Ctrl+F5 (o workflow já invalida o CloudFront).                       |

## Segurança

- **Sem chaves de acesso no GitHub:** o login na AWS é por OIDC, restrito a este
  repositório e aos environments `dev`/`prod`.
- **Permissões mínimas:** a role de deploy só envia imagens para um repositório
  ECR, escreve em um bucket e invalida uma distribuição. A EC2 só lê do ECR.
- **Secrets protegidos na EC2:** gravados em `~/supermarket/api.env` com
  permissão `600` — não aparecem no script nem na lista de processos.
- **Banco fechado:** sem acesso público; só a EC2 da API se conecta, com TLS
  verificado.
- **API atrás do CloudFront:** HTTPS para o usuário, porta 3333 aceita apenas o
  CloudFront, e o CORS aceita apenas o seu front.
- **Produção protegida:** deploy em `prod` só a partir da `master`, com
  aprovação opcional.
- **Melhoria futura:** trocar o SSH (porta 22 aberta) pelo AWS Systems Manager
  (SSM), que dispensa porta de entrada.

## Remover tudo

Para não ter cobranças, apague nesta ordem:

1. **CloudFront**: desative as duas distribuições, espere e apague.
2. **S3**: esvazie e apague o bucket.
3. **EC2**: encerre a instância e **libere o Elastic IP** (IP parado é cobrado).
4. **RDS**: apague o banco (pode pedir um snapshot final — opcional).
5. **ECR**: apague o repositório `supermarket-api`.
6. **IAM**: apague as roles `supermarket-github-deploy` e `supermarket-ec2-role`
   e, se não usar mais, o provedor OIDC.
7. **Security groups** `supermarket-api-sg` e `supermarket-db-sg`.
