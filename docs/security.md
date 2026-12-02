# Segurança

Resumo das medidas de segurança adotadas e das correções feitas no código legado.

## Autenticação e sessão

- **JWT** assinado com `JWT_SECRET` (variável de ambiente, nunca no código),
  com expiração. O tipo do usuário é recarregado do banco a cada requisição, de
  modo que mudanças de papel têm efeito imediato.
- **Senhas** armazenadas apenas como hash **bcrypt**; nunca em texto puro.
- **Middleware de autenticação** rejeita (401) qualquer acesso sem token válido
  às rotas protegidas.

## Controle de acesso (RBAC)

- Três papéis: `user`, `admin`, `dev`.
- Operações sensíveis checam o papel no servidor — o front apenas esconde o que
  o usuário não pode fazer; a decisão final é sempre do backend.
- **Ofertas** verificam propriedade: um `user` só altera/exclui as próprias.

## Correções de vulnerabilidades

| Problema                                          | Correção                                                                                          |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| **Senha trafegando na URL** (CWE-598)             | Login passou a receber credenciais no corpo da requisição.                                        |
| **SQL injection via nome de coluna**              | _Whitelist_ de colunas (`columnOrder`, `filter`, `change`); valores fora da lista são rejeitados. |
| **Escalonamento de privilégio** (mass-assignment) | Alteração de campos sensíveis (ex.: `type`) restrita a `dev` e limitada por _whitelist_.          |
| **Credenciais hardcoded** (CWE-798)               | Removidas; segredos e seed via variáveis de ambiente.                                             |

## Robustez e compatibilidade entre bancos

| Problema                                              | Correção                                                                                                               |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **Busca derrubava a API no PostgreSQL** (DoS anônimo) | Busca portável `LOWER(CAST(coluna AS TEXT)) LIKE ?` — funciona em SQLite e PostgreSQL, inclusive em colunas numéricas. |
| **Erro assíncrono derrubava o processo**              | Todas as rotas encaminham erros para um tratador global, que responde 500 genérico (sem vazar SQL ou stack trace).     |
| **Ids não numéricos geravam erro de banco**           | Validação de ids (`400 Id inválido`) antes de consultar o banco.                                                       |

## Supply chain

- O `server/.npmrc` usa `ignore-scripts=true`: scripts de instalação de
  dependências (`postinstall` etc.) não são executados. Bloqueia uma classe
  comum de ataque via pacotes maliciosos — e o `better-sqlite3` v13 já traz os
  binários pré-compilados, então nada precisa ser compilado.
- Imagens Docker com usuário sem privilégio (`node` na API,
  `nginx-unprivileged` no front) e cabeçalhos de segurança no nginx.

## Boas práticas no pipeline

- **SAST** — Semgrep com regras customizadas (`.semgrep.yml`): proíbe `eval`,
  execução de comando com concatenação e segredo de JWT hardcoded.
- **DAST** — OWASP ZAP contra a aplicação em execução no CI.
- **`npm audit`** e checagem de tipos (`tsc`) no CI.
- **Husky + lint-staged** rodam lint/format antes de cada commit e os testes
  antes do push.

## Recomendações para produção

- Definir um `JWT_SECRET` forte e único por ambiente.
- Servir sempre sob HTTPS.
- Definir `CORS_ORIGIN` com a URL do front (o deploy já faz isso a partir do
  secret `FRONT_URL`), para que só ele possa chamar a API pelo navegador.
- Rotacionar segredos e credenciais do banco periodicamente.
