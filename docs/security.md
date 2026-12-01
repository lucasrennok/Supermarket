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
- Restringir o CORS às origens conhecidas do frontend.
- Rotacionar segredos e credenciais do banco periodicamente.
