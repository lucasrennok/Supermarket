# API

Base URL em desenvolvimento: `http://localhost:3333`

Todas as respostas são JSON e seguem o padrão de status lógico:

| Campo   | Significado                          |
| ------- | ------------------------------------ |
| `error` | `0` sucesso · `1` falha · `2` negado |

Requisições a rotas protegidas exigem o cabeçalho:

```
Authorization: Bearer <token>
```

## Autenticação

### `POST /login` _(pública)_

```json
// requisição
{ "user": "dev", "password": "dev12345" }

// resposta
{ "error": 0, "token": "<jwt>", "user": { "username": "dev", "type": "dev", ... } }
```

### `POST /register` _(pública; criar admin/dev exige token de dev)_

```json
{
  "name": "Fulano",
  "email": "fulano@exemplo.com",
  "username": "fulano",
  "password": "senha123",
  "phone": "19999999999",
  "type": "user",
  "image_url": "https://..."
}
```

Criar um usuário `admin` ou `dev` só é permitido quando a requisição é feita por
um usuário `dev` autenticado; caso contrário o tipo é rejeitado.

## Catálogo (leitura)

| Método | Rota              | Acesso          | Retorno              |
| ------ | ----------------- | --------------- | -------------------- |
| GET    | `/getallcategory` | pública         | nomes das categorias |
| GET    | `/getcategory`    | pública         | `{ categories }`     |
| GET    | `/getoffer`       | pública         | `{ offers }`         |
| GET    | `/getproduct`     | protegida       | `{ products }`       |
| GET    | `/getuser`        | protegida       | `{ users }`          |
| GET    | `/gethistory`     | protegida (dev) | `{ history }`        |

### Parâmetros de consulta (listagens)

As rotas de listagem aceitam filtros via query string:

| Parâmetro     | Descrição                         |
| ------------- | --------------------------------- |
| `columnOrder` | coluna usada para ordenar         |
| `order`       | `asc` ou `desc`                   |
| `textSearch`  | termo de busca                    |
| `filter`      | coluna onde buscar (ou `all`)     |
| `exact`       | `true` para correspondência exata |

As colunas aceitas em `columnOrder`/`filter` passam por uma _whitelist_; valores
fora dela são rejeitados (proteção contra SQL injection).

## Escrita

Cada recurso tem rotas de criação, alteração e exclusão (todas protegidas):

| Recurso   | Criar                  | Alterar               | Excluir                           |
| --------- | ---------------------- | --------------------- | --------------------------------- |
| Categoria | `POST /createcategory` | `POST /altercategory` | `DELETE /deletecategory?pktodel=` |
| Produto   | `POST /createproduct`  | `POST /alterproduct`  | `DELETE /deleteproduct?pktodel=`  |
| Oferta    | `POST /createoffer`    | `POST /alteroffer`    | `DELETE /deleteoffer?pktodel=`    |
| Usuário   | `POST /register`       | `POST /alteruser`     | `DELETE /deleteuser?pktodel=`     |

### Corpos de criação

```json
// createcategory
{ "name": "Hortifruti", "description": "Frutas e verduras" }

// createproduct
{ "name": "Maçã", "description": "...", "image_url": "https://...", "category": "Hortifruti" }

// createoffer
{ "price": 8.99, "quantity": 1, "productId": 1, "quantityType": "kg", "status": "ativa" }
```

### Alteração (um campo por chamada)

```json
// alter{category,product,offer,user}
{ "valuePk": "<chave>", "change": "<coluna>", "valueChange": "<novo valor>" }
```

O campo `change` também passa por _whitelist_ de colunas. Alterar o `type` de um
usuário só é permitido para `dev`. Ofertas só podem ser alteradas/excluídas pelo
próprio dono (ou por `admin`/`dev`).

## Permissões por papel

| Ação                             | user | admin | dev |
| -------------------------------- | :--: | :---: | :-: |
| Navegar o catálogo               |  ✅  |  ✅   | ✅  |
| Criar/gerir **próprias** ofertas |  ✅  |  ✅   | ✅  |
| Gerir produtos e categorias      |  ❌  |  ✅   | ✅  |
| Gerir usuários                   |  ❌  |  ✅   | ✅  |
| Criar admin/dev                  |  ❌  |  ❌   | ✅  |
| Ver histórico                    |  ❌  |  ❌   | ✅  |
