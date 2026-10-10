# DriveCore — Vehicle Management Software

API REST de gerenciamento de veículos de uma montadora (**Node.js + Express + Knex + PostgreSQL/Neon**) e painel web em **Next.js** que consome essa API.

> Trabalho individual da disciplina **Programação cliente/servidor** — FAETERJ.
>
> Desenvolvido por **Fernando Ramos Coelho**.

**Deploys:**

| Projeto | URL |
|---|---|
| Backend (API) | [drive-core-api.vercel.app](https://drive-core-api.vercel.app/) |
| Frontend (painel) | [drive-core-five.vercel.app](https://drive-core-five.vercel.app/) |

---

## Sumário

1. [Tecnologias](#tecnologias)
2. [Arquitetura](#arquitetura)
3. [Pré-requisitos](#pré-requisitos)
4. [Instalação e configuração](#instalação-e-configuração)
5. [Executando localmente](#executando-localmente)
6. [Estrutura de pastas](#estrutura-de-pastas)
7. [Banco de dados](#banco-de-dados)
8. [Rotas da API](#rotas-da-api)
9. [Validações e tratamento de erros](#validações-e-tratamento-de-erros)
10. [Documentação dos testes](#documentação-dos-testes)
11. [Frontend](#frontend)
12. [Deploy na Vercel](#deploy-na-vercel)
13. [Segurança](#segurança)

---

## Tecnologias

| Camada | Tecnologia | Finalidade |
|---|---|---|
| Backend | Node.js (≥ 18, CommonJS) | Ambiente de execução |
| Backend | Express 5 | Servidor HTTP e rotas |
| Backend | Knex + pg | Query builder e driver PostgreSQL |
| Backend | dotenv, cors, nodemon | Variáveis de ambiente, CORS, recarga em desenvolvimento |
| Banco | PostgreSQL (Neon) | Banco relacional na nuvem |
| Frontend | Next.js 16 (App Router), React 19, TypeScript | Interface web |
| Frontend | Tailwind CSS 4, lucide-react, zod | Estilo, ícones e validação de formulários |
| Deploy | Vercel | Hospedagem dos dois projetos |

## Arquitetura

```
┌───────────┐  /api/veiculos/...   ┌───────────────────────┐  /veiculos/...  ┌──────────────────────┐   SQL    ┌──────────┐
│ Navegador │ ───────────────────▶ │ Next.js (frontend)    │ ──────────────▶ │ API Express (backend)│ ───────▶ │  Neon    │
│           │ ◀─────────────────── │ rewrite → API_URL     │ ◀────────────── │ rotas → controller → │ ◀─────── │ Postgres │
└───────────┘     JSON / HTML      │ Server Components     │      JSON       │ repository (Knex)    │          └──────────┘
                                   └───────────────────────┘                 └──────────────────────┘
```

- **Backend em camadas:** `routes.js` → `controllers/` (HTTP e status) → `validators/` (regras de negócio) → `repositories/` (todas as queries Knex) → `database/db.js` (instância única do Knex).
- O **navegador nunca fala direto com o backend**: chama caminhos relativos `/api/veiculos/...`, que o Next.js reescreve (proxy) para a API. Assim não há problema de CORS nem URL do backend exposta no cliente.
- Os **Server Components** do Next buscam os dados direto na API (`API_URL`) a cada requisição.
- Só o backend conhece a `DATABASE_URL`.

## Pré-requisitos

- Node.js **20.9 ou superior** (o backend sozinho roda em Node 18+; o Next.js 16 exige 20.9+)
- npm
- Acesso a um banco PostgreSQL no Neon (a connection string é fornecida pelo professor)

## Instalação e configuração

```bash
git clone https://github.com/SEU-USUARIO/drive-core.git
cd drive-core
```

### Backend

```bash
cd backend
npm install
cp .env.example .env        # no Windows (PowerShell): Copy-Item .env.example .env
```

Edite `backend/.env` e preencha a `DATABASE_URL` com a connection string do Neon:

```env
DATABASE_URL='postgresql://USUARIO:SENHA@HOST-pooler.REGIAO.aws.neon.tech/banco?sslmode=require&channel_binding=require'
PORT=3000
```

Confira a conexão e a estrutura do banco:

```bash
npm run db:inspect
```

### Frontend

```bash
cd ../frontend
npm install
cp .env.example .env.local  # no Windows (PowerShell): Copy-Item .env.example .env.local
```

`frontend/.env.local`:

```env
API_URL=http://localhost:3000
```

## Executando localmente

Use dois terminais:

```bash
# Terminal 1 — API em http://localhost:3000
cd backend
npm run dev        # ou: npm start

# Terminal 2 — painel em http://localhost:3001
cd frontend
npm run dev
```

O frontend roda na porta **3001** (`next dev -p 3001`) porque a 3000 é da API.

| Script | Pasta | O que faz |
|---|---|---|
| `npm start` | backend | `node server.js` |
| `npm run dev` | backend | `nodemon server.js` (recarrega ao salvar) |
| `npm run db:inspect` | backend | Mostra os valores dos enums e as colunas da tabela (somente leitura) |
| `npm run db:setup` | backend | **Opcional**: cria tipos e tabela se não existirem (ver [Banco de dados](#banco-de-dados)) |
| `npm run dev` | frontend | Next.js em desenvolvimento na porta 3001 |
| `npm run build` / `npm start` | frontend | Build de produção / servidor de produção na 3001 |
| `npm run lint` | frontend | ESLint |

## Estrutura de pastas

```
.
├── backend/
│   ├── api/index.js                  # entrada serverless da Vercel (exporta o app)
│   ├── scripts/
│   │   ├── inspect-db.js             # npm run db:inspect
│   │   └── setup-db.js               # npm run db:setup (opcional)
│   ├── src/
│   │   ├── app.js                    # cria e configura o Express (sem listen)
│   │   ├── routes.js                 # rotas
│   │   ├── controllers/controllerProd.js
│   │   ├── database/db.js            # instância do Knex
│   │   ├── repositories/veiculosRepository.js  # todas as queries Knex
│   │   ├── validators/veiculoValidator.js
│   │   ├── middlewares/errorHandler.js         # 404 e erros globais
│   │   └── utils/httpError.js
│   ├── .env.example
│   ├── knexfile.js
│   ├── server.js                     # listen (uso local)
│   ├── vercel.json
│   └── package.json
├── frontend/
│   ├── public/brand/                 # logos em SVG
│   ├── src/
│   │   ├── app/                      # rotas (App Router)
│   │   │   ├── layout.tsx, page.tsx (Dashboard), loading.tsx, error.tsx, not-found.tsx
│   │   │   ├── icon.svg              # favicon
│   │   │   └── veiculos/page.tsx, veiculos/[id]/page.tsx
│   │   ├── components/               # AppShell, Sidebar, Topbar, VeiculosPanel, VeiculoForm, Modal...
│   │   ├── lib/                      # api.ts, schemas.ts (zod), format.ts, filtros.ts, theme.ts
│   │   └── types/veiculo.ts
│   ├── .env.example
│   ├── next.config.ts                # rewrites para o backend
│   └── package.json
├── docs/
│   ├── veiculos.postman_collection.json
│   └── requests.http
├── .gitignore
└── README.md
```

## Banco de dados

Tabela `veiculos` (banco `banco`):

| Coluna | Tipo | Restrições |
|---|---|---|
| id | SERIAL | PRIMARY KEY |
| modelo | VARCHAR(100) | NOT NULL |
| tipo_propulsao | tipo_propulsao_enum | NOT NULL |
| ano_modelo | SMALLINT | NOT NULL |
| autonomia_km | INT | opcional |
| capacidade_bateria_kwh | DECIMAL(6,2) | opcional |
| preco_base | DECIMAL(10,2) | NOT NULL |
| status_producao | status_producao_enum | NOT NULL, DEFAULT `'em_producao'` |

**Enums descobertos no banco, sem valores fixos no código.** A API consulta o catálogo do PostgreSQL (`pg_type` + `pg_enum`) via Knex para saber quais valores são aceitos. Os valores são usados para validar as requisições e para preencher os `<select>` do painel. A rota `GET /veiculos/meta/enums` os expõe. No banco fornecido, em 10/10/2026, os valores eram:

- `tipo_propulsao_enum`: `hibrido`, `eletrico`
- `status_producao_enum`: `em_producao`, `descontinuado`

> ⚠️ **`npm run db:setup` é opcional e serve apenas para um banco NOVO** (ex.: seu próprio projeto no Neon). Ele é idempotente: cria os tipos (`combustao`, `hibrido`, `eletrico` / `em_producao`, `descontinuado`, `planejado`) e a tabela só se ainda não existirem. **Não execute no banco do professor**, que já está pronto.

**Conexão:** `knexfile.js` lê `DATABASE_URL` do `.env`, usa `client: 'pg'` e SSL habilitado com verificação de certificado. Como o pg já trata `sslmode=require` como `verify-full`, o `knexfile` explicita `verify-full` para não emitir aviso. O pool é pequeno (`min: 0, max: 2`), próprio para ambiente serverless com o *pooler* do Neon. Os valores `DECIMAL`, que o driver devolve como string, são convertidos para `number` em `db.js`.

## Rotas da API

Base local: `http://localhost:3000`

| Método | Rota | Sucesso | Erros |
|---|---|---|---|
| GET | `/veiculos` | **200** array (vazio se não houver), ordenado por id | 500 |
| GET | `/veiculos/:id` | **200** objeto | 400 id inválido, 404 inexistente |
| POST | `/veiculos` | **201** veículo criado (com id) | 400 validação / JSON malformado |
| PUT | `/veiculos/:id` | **200** veículo atualizado | 400 validação / nenhum campo / id inválido, 404 inexistente |
| DELETE | `/veiculos/:id` | **204** sem conteúdo | 400 id inválido, 404 inexistente |
| GET | `/veiculos/meta/enums` | **200** `{ tipo_propulsao: [...], status_producao: [...] }` | 500 |
| GET | `/api/health` | **200** `{ "status": "ok" }` | — |

### Exemplos

**POST /veiculos**

```http
POST /veiculos
Content-Type: application/json

{
  "modelo": "DriveCore Volt GT",
  "tipo_propulsao": "eletrico",
  "ano_modelo": 2026,
  "autonomia_km": 450,
  "capacidade_bateria_kwh": 75.50,
  "preco_base": 189900.00
}
```

Resposta `201 Created` (sem `status_producao` no corpo, prevalece o padrão do banco):

```json
{
  "id": 1,
  "modelo": "DriveCore Volt GT",
  "tipo_propulsao": "eletrico",
  "ano_modelo": 2026,
  "autonomia_km": 450,
  "capacidade_bateria_kwh": 75.5,
  "preco_base": 189900,
  "status_producao": "em_producao"
}
```

**PUT /veiculos/1** (atualização parcial: só os campos enviados são alterados)

```json
{ "preco_base": 199900.90, "status_producao": "descontinuado" }
```

Resposta `200 OK` com o registro completo atualizado.

**Erro de validação** — `400 Bad Request`

```json
{
  "erro": "Dados inválidos.",
  "detalhes": [
    { "campo": "modelo", "mensagem": "deve ser um texto não vazio" },
    { "campo": "tipo_propulsao", "mensagem": "valor inválido. Valores aceitos: hibrido, eletrico" },
    { "campo": "ano_modelo", "mensagem": "deve ser um ano inteiro entre 1900 e 2028" },
    { "campo": "preco_base", "mensagem": "deve ser um número maior que 0 e até 99999999.99, com até 2 casas decimais" }
  ]
}
```

**Não encontrado** — `404 Not Found`

```json
{ "erro": "Veículo com id 999999 não encontrado." }
```

## Validações e tratamento de erros

| Campo | Regra |
|---|---|
| `modelo` | texto obrigatório, não vazio, até 100 caracteres (espaços nas pontas são removidos) |
| `tipo_propulsao` | obrigatório; deve existir em `tipo_propulsao_enum` |
| `ano_modelo` | inteiro obrigatório entre 1900 e (ano atual + 2) |
| `autonomia_km` | inteiro ≥ 0, ou `null`/ausente |
| `capacidade_bateria_kwh` | número entre 0 e 9999,99, até 2 casas, ou `null`/ausente |
| `preco_base` | número obrigatório > 0 e ≤ 99.999.999,99, até 2 casas |
| `status_producao` | opcional no POST (padrão `em_producao`); se enviado, deve existir em `status_producao_enum` |
| `:id` | inteiro positivo, senão **400** |

- **PUT** é parcial: valida só os campos enviados, ignora campos desconhecidos (inclusive `id`, que nunca é alterado) e retorna **400** se nenhum campo válido for enviado.
- Todas as respostas de erro seguem o formato `{ "erro": "...", "detalhes": [...] }` (`detalhes` é opcional).
- O middleware global devolve **400** para JSON malformado e para dados rejeitados pelo banco, **404** para rotas inexistentes e **500** genérico para falhas inesperadas, sem stack trace nem credenciais.
- Todas as consultas usam Knex com parâmetros (`select`, `insert`, `update`, `del` com `.returning('*')`); nenhum valor é concatenado em SQL.

## Documentação dos testes

Os testes foram feitos com **Postman** (coleção em [`docs/veiculos.postman_collection.json`](docs/veiculos.postman_collection.json)) e com a extensão **REST Client** do VS Code ([`docs/requests.http`](docs/requests.http)). A coleção traz testes automáticos (`pm.test`) para status e corpo. Para rodá-la:

1. Postman → **Import** → selecione o arquivo da coleção.
2. Ajuste a variável de coleção `baseUrl` (`http://localhost:3000` ou a URL do deploy).
3. Rode a coleção inteira (**Run collection**) **na ordem**. O POST de sucesso salva o id criado em `{{veiculoId}}`, que as requisições seguintes usam, e o DELETE final remove o registro de teste.

Também é possível rodar pela linha de comando: `npx newman run docs/veiculos.postman_collection.json`. Resultado local: **17 requisições, 35 asserções, 0 falhas**.

### GET /veiculos

| # | Cenário | Requisição | Status esperado | Resposta esperada | Print |
|---|---|---|---|---|---|
| 1 | Sucesso | `GET /veiculos` | 200 | Array JSON (vazio se não houver registros) | `docs/prints/01-get-todos.png` |

### GET /veiculos/:id

| # | Cenário | Requisição | Status esperado | Resposta esperada | Print |
|---|---|---|---|---|---|
| 2 | Sucesso | `GET /veiculos/{id criado}` | 200 | Objeto do veículo | `docs/prints/02-get-id.png` |
| 3 | Id inexistente | `GET /veiculos/999999` | 404 | `{ "erro": "Veículo com id 999999 não encontrado." }` | `docs/prints/03-get-404.png` |
| 4 | Id inválido | `GET /veiculos/abc` | 400 | `{ "erro": "O id deve ser um número inteiro positivo." }` | `docs/prints/04-get-400.png` |

### POST /veiculos

| # | Cenário | Requisição | Status esperado | Resposta esperada | Print |
|---|---|---|---|---|---|
| 5 | Sucesso sem `status_producao` | corpo válido (exemplo acima) | 201 | Veículo com `id` gerado e `status_producao: "em_producao"` | `docs/prints/05-post-201.png` |
| 6 | Dados inválidos | `modelo: ""`, `tipo_propulsao: "diesel"`, `ano_modelo: 1800`, `preco_base: 0` | 400 | `erro` + `detalhes` com um item por campo inválido | `docs/prints/06-post-400.png` |
| 7 | Obrigatórios ausentes | `{}` | 400 | `detalhes` com "campo obrigatório" para modelo, tipo, ano e preço | `docs/prints/07-post-vazio.png` |
| 8 | JSON malformado | `{ "modelo": "Sem fechar"` | 400 | `{ "erro": "JSON malformado no corpo da requisição." }` | `docs/prints/08-post-json.png` |

### PUT /veiculos/:id

| # | Cenário | Requisição | Status esperado | Resposta esperada | Print |
|---|---|---|---|---|---|
| 9 | Sucesso (parcial) | `{ "preco_base": 199900.90, "status_producao": "descontinuado" }` | 200 | Registro completo com os campos atualizados | `docs/prints/09-put-200.png` |
| 10 | Valor inválido | `{ "capacidade_bateria_kwh": 75.555 }` | 400 | `detalhes` indicando até 2 casas decimais | `docs/prints/10-put-400.png` |
| 11 | Nenhum campo válido | `{ "campo_que_nao_existe": 1 }` | 400 | `{ "erro": "Nenhum campo válido foi enviado para atualização." }` | `docs/prints/11-put-vazio.png` |
| 12 | Id inexistente | `PUT /veiculos/999999` | 404 | `{ "erro": "Veículo com id 999999 não encontrado." }` | `docs/prints/12-put-404.png` |

### DELETE /veiculos/:id

| # | Cenário | Requisição | Status esperado | Resposta esperada | Print |
|---|---|---|---|---|---|
| 13 | Sucesso | `DELETE /veiculos/{id criado}` | 204 | Sem conteúdo | `docs/prints/13-delete-204.png` |
| 14 | Id inexistente / já removido | `DELETE /veiculos/{mesmo id}` | 404 | `{ "erro": "Veículo com id N não encontrado." }` | `docs/prints/14-delete-404.png` |

### Outros

| # | Cenário | Requisição | Status esperado | Resposta esperada | Print |
|---|---|---|---|---|---|
| 15 | Rota desconhecida | `GET /rota-inexistente` | 404 | `{ "erro": "Rota GET /rota-inexistente não encontrada." }` | `docs/prints/15-rota-404.png` |
| 16 | Enums do banco | `GET /veiculos/meta/enums` | 200 | `{ "tipo_propulsao": [...], "status_producao": [...] }` | `docs/prints/16-enums.png` |
| 17 | Saúde | `GET /api/health` | 200 | `{ "status": "ok" }` | `docs/prints/17-health.png` |

> 📸 Salve os prints do Postman/Insomnia/Thunder Client em `docs/prints/` com os nomes indicados na coluna "Print" (e, se quiser, troque o nome por `![](docs/prints/arquivo.png)` para exibir a imagem aqui).

### Roteiro de testes manuais do frontend

| # | Passo | Resultado esperado |
|---|---|---|
| 1 | Abrir `http://localhost:3001` com a API rodando | Dashboard com 3 cartões de resumo e tabela de veículos recentes (ou "Nenhum veículo cadastrado") |
| 2 | Clicar em **Novo Veículo** e enviar o formulário vazio | Erros exibidos em cada campo obrigatório, foco no primeiro campo com erro |
| 3 | Preencher dados válidos e salvar | Toast de sucesso, modal fecha, veículo aparece na lista e os cartões são atualizados |
| 4 | Em **Veículos**, buscar por parte do modelo e filtrar por tipo/status | Lista filtrada; URL reflete os filtros (`?q=...&tipo=...`) e pode ser compartilhada |
| 5 | Clicar nos cabeçalhos da tabela | Ordenação asc/desc pela coluna; nulos sempre ao final |
| 6 | Alterar "Itens" para 20/50 e navegar entre páginas | Paginação correta |
| 7 | Menu **⋮ → Editar**, alterar o preço e salvar | Toast de sucesso, valor atualizado na lista |
| 8 | Menu **⋮ → Excluir** e confirmar | Diálogo de confirmação; após confirmar, o veículo some da lista |
| 9 | Selecionar várias linhas e **Excluir selecionados** | Todos os selecionados são removidos |
| 10 | Abrir o ícone 👁 (detalhes) de um veículo | Página `/veiculos/:id` com todos os dados, botões Editar/Excluir |
| 11 | Acessar `/veiculos/999999` | Página "Página não encontrada" |
| 12 | Clicar em **Produção** na sidebar | Lista filtrada por `status=em_producao` |
| 13 | Alternar o tema (ícone sol/lua) e recarregar a página | Tema claro mantido, sem "piscar" o tema escuro |
| 14 | Parar o backend e recarregar | Tela de erro com o botão **Tentar novamente** |
| 15 | Abrir em largura de celular | Sidebar vira menu lateral (☰) e a tabela vira cards |
| 16 | Navegar só com teclado (Tab/Enter/Esc) | Foco visível; modais prendem o foco e fecham com Esc |

## Frontend

Painel **DriveCore**: tema escuro por padrão (claro opcional, salvo no `localStorage`), sidebar recolhível, topbar com busca global e botão **Novo Veículo**, dashboard com cartões de resumo, listagem com busca, filtros, ordenação, seleção e paginação, cards no mobile, página de detalhes, modal de cadastro/edição validado com zod e confirmação de exclusão.

- **Server Components** fazem a busca inicial (lista e enums) direto na API, sem cache. **Client Components** fazem as mutações via `src/lib/api.ts` e depois chamam `router.refresh()`.
- `src/lib/api.ts` centraliza os `fetch`, tipa as respostas, converte erros `{ erro, detalhes }` em `ApiError` e trata respostas 204.
- Os erros de validação devolvidos pela API (`detalhes`) aparecem nos campos do formulário.
- As cores dos badges vêm de palavras-chave do valor do enum (ex.: "eletrico" → azul, "hibrido" → verde, "em_producao" → âmbar, "descontinuado" → vermelho), com cor neutra para valores desconhecidos.
- Logo recriado em SVG (`src/components/Logo.tsx`, variantes `icon`, `compact` e `full`) e também em `public/brand/`; o favicon é `src/app/icon.svg`.

**Proxy para a API (`next.config.ts`):**

| Caminho no navegador | Destino |
|---|---|
| `/api/veiculos` | `${API_URL}/veiculos` |
| `/api/veiculos/:path*` | `${API_URL}/veiculos/:path*` |
| `/api/health` | `${API_URL}/api/health` |

> O prefixo é `/api/veiculos`, e não `/veiculos`, porque `/veiculos` e `/veiculos/[id]` são páginas do painel. Um rewrite direto em `/veiculos/*` faria a navegação para `/veiculos/5` devolver o JSON da API em vez da página. A API continua respondendo em `/veiculos`, como pede o enunciado.

## Deploy na Vercel

São **dois projetos** na Vercel apontando para o **mesmo repositório**. Faça o deploy **primeiro do backend** e depois do frontend, que precisa da URL do backend.

### 1. Enviar para o GitHub

```bash
git add .
git commit -m "DriveCore: API de veículos + painel Next.js"
git remote add origin https://github.com/SEU-USUARIO/drive-core.git
git push -u origin main
```

Confira no GitHub que **nenhum `.env`** foi enviado (só os `.env.example`).

### 2. Projeto do backend

1. Na Vercel: **Add New… → Project** → importe o repositório.
2. **Root Directory:** `backend`.
3. **Framework Preset:** `Other`. Não é preciso comando de build.
4. **Environment Variables:** `DATABASE_URL` = connection string do Neon (URL *pooler*).
5. **Deploy**. O `vercel.json` envia todas as rotas para a função `api/index.js`, que exporta o app Express.
6. Teste: `https://drive-core-api.vercel.app/api/health` → `{"status":"ok"}` e `https://drive-core-api.vercel.app/veiculos`.

### 3. Projeto do frontend

1. **Add New… → Project** → importe o **mesmo** repositório.
2. **Root Directory:** `frontend`. **Framework Preset:** `Next.js`.
3. **Environment Variables:** `API_URL` = URL do backend **sem barra no final** (ex.: `https://drive-core-api.vercel.app`).
4. **Deploy** e teste `https://drive-core-five.vercel.app`.

> Se alterar `API_URL` depois, faça um **Redeploy**: os rewrites são gerados no build.

Em *Project Settings → Environment Variables*, defina as variáveis ao menos para o ambiente **Production** (e **Preview**, se usar).

## Segurança

- `.env` e `.env*.local` estão no `.gitignore`; só os `.env.example` (com placeholders) são versionados.
- A `DATABASE_URL` existe apenas no backend e nunca é registrada em log. Erros 500 não expõem detalhes internos.
- Consultas sempre parametrizadas via Knex.
- ⚠️ A senha do banco aparece no enunciado do trabalho (PDF), então deve ser considerada **exposta**. Se o professor permitir, **rotacione a senha** no console do Neon (*Roles → Reset password*) e atualize o `.env` e a variável na Vercel.
- O banco do professor provavelmente é **compartilhado** com a turma: os testes criam e removem apenas os próprios registros.
