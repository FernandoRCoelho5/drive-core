# DriveCore — Vehicle Management Software

API REST de gerenciamento de veículos de uma montadora (**Node.js + Express + Knex + PostgreSQL/Neon**) e painel web em **Next.js** que consome essa API.

**Etapa 2 (autenticação e proteção de rotas):** a API agora tem cadastro de usuários com senha criptografada (**bcrypt**), login com emissão de token (**JWT**) e um middleware que exige o token nas rotas que alteram dados (`POST`, `PUT` e `DELETE` de `/veiculos`). As consultas (`GET`) continuam públicas.

> Trabalho individual da disciplina **Programação cliente/servidor** — FAETERJ.
>
> Desenvolvido por **Fernando Ramos Coelho**.

**Deploys:**

| Projeto | URL |
|---|---|
| Backend (API) | [drive-core-gamma.vercel.app](https://drive-core-gamma.vercel.app/) |
| Frontend (painel) | [drive-core-zcld.vercel.app](https://drive-core-zcld.vercel.app/) |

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
9. [Autenticação (Etapa 2)](#autenticação-etapa-2)
10. [Validações e tratamento de erros](#validações-e-tratamento-de-erros)
11. [Documentação dos testes](#documentação-dos-testes)
12. [Frontend](#frontend)
13. [Deploy na Vercel](#deploy-na-vercel)
14. [Segurança](#segurança)

---

## Tecnologias

| Camada | Tecnologia | Finalidade |
|---|---|---|
| Backend | Node.js (≥ 18, CommonJS) | Ambiente de execução |
| Backend | Express 5 | Servidor HTTP e rotas |
| Backend | Knex + pg | Query builder e driver PostgreSQL |
| Backend | bcrypt | Hash da senha no cadastro e comparação no login |
| Backend | jsonwebtoken | Geração do token no login (`sign`) e validação nas rotas protegidas (`verify`) |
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

- **Backend em camadas:** `routes.js` → `middlewares/auth.js` (só nas rotas protegidas) → `controllers/` (HTTP e status) → `validators/` (regras de negócio) → `repositories/` (todas as queries Knex) → `database/db.js` (instância única do Knex).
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

Edite `backend/.env` e preencha a `DATABASE_URL` com a connection string do Neon e um `JWT_SECRET` próprio:

```env
DATABASE_URL='postgresql://USUARIO:SENHA@HOST-pooler.REGIAO.aws.neon.tech/banco?sslmode=require&channel_binding=require'
JWT_SECRET=<texto longo e difícil de adivinhar>
JWT_EXPIRES_IN=1h
PORT=3000
```

Para gerar um segredo aleatório:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Crie a tabela `usuarios` (só cria se ainda não existir) e confira a conexão e a estrutura do banco:

```bash
npm run db:usuarios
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
| `npm run db:inspect` | backend | Mostra os valores dos enums e as colunas das tabelas `veiculos` e `usuarios` (somente leitura) |
| `npm run db:usuarios` | backend | Cria a tabela `usuarios` se ela não existir (seguro para o banco do professor) |
| `npm run db:setup` | backend | **Opcional**: cria tipos e tabelas se não existirem, para um banco novo (ver [Banco de dados](#banco-de-dados)) |
| `npm run dev` | frontend | Next.js em desenvolvimento na porta 3001 |
| `npm run build` / `npm start` | frontend | Build de produção / servidor de produção na 3001 |
| `npm run lint` | frontend | ESLint |

## Estrutura de pastas

```
.
├── backend/
│   ├── api/index.js                  # entrada serverless da Vercel (exporta o app)
│   ├── scripts/
│   │   ├── create-usuarios.js        # npm run db:usuarios
│   │   ├── inspect-db.js             # npm run db:inspect
│   │   └── setup-db.js               # npm run db:setup (opcional)
│   ├── src/
│   │   ├── app.js                    # cria e configura o Express (sem listen)
│   │   ├── routes.js                 # rotas (públicas e protegidas)
│   │   ├── controllers/
│   │   │   ├── controllerVeiculos.js # CRUD de veículos
│   │   │   └── controllerUsuarios.js # createUser (cadastro) e authUser (login)
│   │   ├── database/db.js            # instância do Knex
│   │   ├── repositories/
│   │   │   ├── veiculosRepository.js # queries Knex de veículos
│   │   │   └── usuariosRepository.js # queries Knex de usuários
│   │   ├── validators/
│   │   │   ├── veiculoValidator.js
│   │   │   └── usuarioValidator.js
│   │   ├── middlewares/
│   │   │   ├── auth.js               # valida o JWT (Etapa 2)
│   │   │   └── errorHandler.js       # 404 e erros globais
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
│   ├── requests.http
│   └── usuarios.sql                  # script da tabela usuarios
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

Tabela `usuarios` (Etapa 2), no mesmo banco:

| Coluna | Tipo | Restrições |
|---|---|---|
| id | SERIAL | PRIMARY KEY |
| nome | VARCHAR(100) | NOT NULL |
| email | VARCHAR(150) | NOT NULL, UNIQUE |
| senha | VARCHAR(100) | NOT NULL; guarda **somente o hash do bcrypt** (60 caracteres), nunca a senha original |
| level | INT | NOT NULL, DEFAULT 1 (1 = usuário comum, 2 = administrador) |

Ela é criada por `npm run db:usuarios` (script idempotente com `CREATE TABLE IF NOT EXISTS`, que não altera uma tabela já existente). Se preferir, o mesmo SQL está em [`docs/usuarios.sql`](docs/usuarios.sql) para rodar no SQL Editor do Neon.

> ⚠️ **`npm run db:setup` é opcional e serve apenas para um banco NOVO** (ex.: seu próprio projeto no Neon). Ele é idempotente: cria os tipos (`combustao`, `hibrido`, `eletrico` / `em_producao`, `descontinuado`, `planejado`) e a tabela só se ainda não existirem. **Não execute no banco do professor**, que já está pronto.

**Conexão:** `knexfile.js` lê `DATABASE_URL` do `.env`, usa `client: 'pg'` e SSL habilitado com verificação de certificado. Como o pg já trata `sslmode=require` como `verify-full`, o `knexfile` explicita `verify-full` para não emitir aviso. O pool é pequeno (`min: 0, max: 2`), próprio para ambiente serverless com o *pooler* do Neon. Os valores `DECIMAL`, que o driver devolve como string, são convertidos para `number` em `db.js`.

## Rotas da API

Base local: `http://localhost:3000`

As rotas **protegidas** exigem o cabeçalho `Authorization: Bearer <token>`, com o token obtido em `POST /login`. Sem ele, ou com token inválido, a resposta é **401** antes de qualquer validação do corpo.

| Método | Rota | Acesso | Sucesso | Erros |
|---|---|---|---|---|
| POST | `/usuarios` | Público | **201** `{ id, nome, email, level }` (sem senha) | 400 validação, 409 e-mail já cadastrado |
| POST | `/login` | Público | **200** `{ token, mensagem }` | 400 falta email ou senha, 401 credenciais inválidas |
| GET | `/veiculos` | Público | **200** array (vazio se não houver), ordenado por id | 500 |
| GET | `/veiculos/:id` | Público | **200** objeto | 400 id inválido, 404 inexistente |
| POST | `/veiculos` | 🔒 Protegido | **201** veículo criado (com id) | 401 token, 400 validação / JSON malformado |
| PUT | `/veiculos/:id` | 🔒 Protegido | **200** veículo atualizado | 401 token, 400 validação / nenhum campo / id inválido, 404 inexistente |
| DELETE | `/veiculos/:id` | 🔒 Protegido | **204** sem conteúdo | 401 token, 400 id inválido, 404 inexistente |
| GET | `/veiculos/meta/enums` | Público | **200** `{ tipo_propulsao: [...], status_producao: [...] }` | 500 |
| GET | `/api/health` | Público | **200** `{ "status": "ok" }` | — |

### Exemplos

**POST /usuarios**

```http
POST /usuarios
Content-Type: application/json

{ "nome": "Maria Silva", "email": "maria@email.com", "senha": "123456" }
```

Resposta `201 Created` (o campo `level` é opcional no cadastro e vale 1 por padrão):

```json
{ "id": 1, "nome": "Maria Silva", "email": "maria@email.com", "level": 1 }
```

**POST /login**

```http
POST /login
Content-Type: application/json

{ "email": "maria@email.com", "senha": "123456" }
```

Resposta `200 OK`:

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "mensagem": "Autenticação realizada com sucesso"
}
```

**POST /veiculos** (com o token do login)

```http
POST /veiculos
Content-Type: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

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

## Autenticação (Etapa 2)

**Cadastro (`createUser`, em `controllerUsuarios.js`)**

1. Valida `nome`, `email` e `senha` (obrigatórios; senha com ao menos 6 caracteres). Falhou: **400** com `detalhes` por campo.
2. O e-mail é gravado sem espaços nas pontas e em minúsculas, então `Maria@Email.com` e `maria@email.com` são o mesmo usuário.
3. Se o e-mail já existe: **409** `{ "erro": "E-mail já cadastrado." }`. O `UNIQUE` da coluna também barra dois cadastros simultâneos com o mesmo e-mail (o erro `23505` do PostgreSQL vira 409).
4. Gera o hash com `bcrypt.hash(senha, 10)` e grava só o hash.
5. Responde **201** com `id`, `nome`, `email` e `level`. A senha e o hash nunca saem na resposta: o `INSERT` usa `returning(['id', 'nome', 'email', 'level'])`.

**Login (`authUser`, em `controllerUsuarios.js`)**

1. Sem `email` ou `senha`: **400** `{ "erro": "Informe email e senha." }`.
2. Busca o usuário pelo e-mail e compara a senha com `bcrypt.compare`.
3. E-mail inexistente e senha incorreta devolvem **a mesma resposta**: **401** `{ "erro": "Credenciais inválidas" }`. Quando o e-mail não existe, a senha é comparada com um hash fictício, para que as duas situações levem o mesmo tempo e não revelem se o e-mail está cadastrado.
4. Sucesso: **200** com o token gerado por `jwt.sign({ id, nome, level }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })`.

**Middleware (`src/middlewares/auth.js`)**

1. Lê o cabeçalho `Authorization` no formato `Bearer <token>`.
2. Sem cabeçalho ou fora do formato: **401** `{ "erro": "Token não informado" }`.
3. Valida com `jwt.verify(token, process.env.JWT_SECRET)`, aceitando só o algoritmo `HS256`.
4. Token inválido, adulterado, assinado com outro segredo ou expirado: **401** `{ "erro": "Token inválido ou expirado" }`.
5. Token válido: guarda o payload decodificado em `req.usuario` e chama `next()`.

O middleware é passado como **segundo argumento** apenas das rotas que alteram veículos:

```js
router.post('/veiculos', auth, controllerVeiculos.criar);
router.put('/veiculos/:id', auth, controllerVeiculos.atualizar);
router.delete('/veiculos/:id', auth, controllerVeiculos.remover);
```

**Variáveis de ambiente**

| Variável | Uso |
|---|---|
| `DATABASE_URL` | Conexão com o Neon (a mesma da Etapa 1) |
| `JWT_SECRET` | Segredo que assina e valida os tokens. Fica só no `.env` e na Vercel, nunca no código |
| `JWT_EXPIRES_IN` | Validade do token (ex.: `1h`, `15m`, `7d`) |
| `PORT` | Porta local (padrão 3000) |

Se o `JWT_SECRET` não estiver definido, a API avisa no console ao iniciar.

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

**Usuários**

| Campo | Regra |
|---|---|
| `nome` | texto obrigatório, até 100 caracteres (espaços nas pontas são removidos) |
| `email` | obrigatório, formato `nome@dominio.ext`, até 150 caracteres, único (comparado em minúsculas) |
| `senha` | obrigatória, de 6 caracteres até 72 bytes (limite do bcrypt, que ignoraria o restante) |
| `level` | opcional; `1` (usuário comum, padrão) ou `2` (administrador) |

- **PUT** é parcial: valida só os campos enviados, ignora campos desconhecidos (inclusive `id`, que nunca é alterado) e retorna **400** se nenhum campo válido for enviado.
- Todas as respostas de erro seguem o formato `{ "erro": "...", "detalhes": [...] }` (`detalhes` é opcional).
- O middleware global devolve **400** para JSON malformado e para dados rejeitados pelo banco, **404** para rotas inexistentes e **500** genérico para falhas inesperadas, sem stack trace nem credenciais.
- Todas as consultas usam Knex com parâmetros (`select`, `insert`, `update`, `del` com `.returning('*')`); nenhum valor é concatenado em SQL.

## Documentação dos testes

Os testes foram feitos com **Postman** (coleção em [`docs/veiculos.postman_collection.json`](docs/veiculos.postman_collection.json)) e com a extensão **REST Client** do VS Code ([`docs/requests.http`](docs/requests.http)). A coleção traz testes automáticos (`pm.test`) para status e corpo. Para rodá-la:

1. Postman → **Import** → selecione o arquivo da coleção.
2. Ajuste a variável de coleção `baseUrl` (`http://localhost:3000` ou a URL do deploy).
3. Rode a coleção inteira (**Run collection**) **na ordem**. O POST de sucesso salva o id criado em `{{veiculoId}}`, que as requisições seguintes usam, e o DELETE final remove o registro de teste.

Também é possível rodar pela linha de comando: `npx newman run docs/veiculos.postman_collection.json`.

**Etapa 2:** a coleção ganhou as pastas **Usuários e login** e **Rotas protegidas sem token válido**. O cadastro gera um e-mail único a cada execução (variável `{{email}}`), o login salva o JWT em `{{token}}`, e todas as requisições `POST`, `PUT` e `DELETE` de veículos enviam `Authorization: Bearer {{token}}`. No `requests.http`, o token do login é reaproveitado com `{{login.response.body.token}}`. Total: **31 requisições**.

### POST /usuarios

| # | Cenário | Requisição | Status esperado | Resposta esperada | Print |
|---|---|---|---|---|---|
| U1 | Sucesso | `{ "nome": "Maria Silva", "email": "maria@email.com", "senha": "123456" }` | 201 | `{ id, nome, email, level: 1 }`, sem senha | `docs/prints/u01-usuario-201.png` |
| U2 | E-mail já cadastrado | mesmo e-mail do U1 | 409 | `{ "erro": "E-mail já cadastrado." }` | `docs/prints/u02-usuario-409.png` |
| U3 | Campos ausentes | `{ "nome": "Sem email e senha" }` | 400 | `detalhes` com email e senha | `docs/prints/u03-usuario-400.png` |
| U4 | Senha curta | `"senha": "123"` | 400 | `detalhes`: "deve ter ao menos 6 caracteres" | `docs/prints/u04-senha-curta.png` |

### POST /login

| # | Cenário | Requisição | Status esperado | Resposta esperada | Print |
|---|---|---|---|---|---|
| U5 | Falta a senha | `{ "email": "maria@email.com" }` | 400 | `{ "erro": "Informe email e senha." }` | `docs/prints/u05-login-400.png` |
| U6 | E-mail inexistente | `nao.existe@email.com` | 401 | `{ "erro": "Credenciais inválidas" }` | `docs/prints/u06-login-email.png` |
| U7 | Senha incorreta | e-mail certo, senha errada | 401 | `{ "erro": "Credenciais inválidas" }` (igual ao U6) | `docs/prints/u07-login-senha.png` |
| U8 | Sucesso | e-mail e senha corretos | 200 | `{ "token": "eyJ...", "mensagem": "Autenticação realizada com sucesso" }`; payload com `id`, `nome`, `level`, `iat` e `exp` | `docs/prints/u08-login-200.png` |

### Rotas protegidas sem token válido

| # | Cenário | Requisição | Status esperado | Resposta esperada | Print |
|---|---|---|---|---|---|
| A1 | Sem token | `POST /veiculos` sem `Authorization` | 401 | `{ "erro": "Token não informado" }` | `docs/prints/a01-sem-token.png` |
| A2 | Fora do formato | `Authorization: <token>` (sem `Bearer`) | 401 | `{ "erro": "Token não informado" }` | `docs/prints/a02-formato.png` |
| A3 | Token adulterado | `Authorization: Bearer <token>adulterado` | 401 | `{ "erro": "Token inválido ou expirado" }` | `docs/prints/a03-adulterado.png` |
| A4 | PUT sem token | `PUT /veiculos/{id}` | 401 | `{ "erro": "Token não informado" }` | `docs/prints/a04-put-sem-token.png` |
| A5 | DELETE sem token | `DELETE /veiculos/{id}` | 401 | `{ "erro": "Token não informado" }` | `docs/prints/a05-delete-sem-token.png` |
| A6 | Token expirado | rode a API com `JWT_EXPIRES_IN=10s`, faça login e espere 10 segundos antes do `DELETE` | 401 | `{ "erro": "Token inválido ou expirado" }` | `docs/prints/a06-expirado.png` |
| A7 | GET continua público | `GET /veiculos/{id}` sem token | 200 | Objeto do veículo | `docs/prints/a07-get-publico.png` |

Os cenários das tabelas abaixo (Etapa 1) continuam valendo; os de `POST`, `PUT` e `DELETE` agora são feitos **com** o token.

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
| 17 | Sem login, clicar em **Novo Veículo** | Abre o modal "Entrar no DriveCore" |
| 18 | Entrar com senha errada | Mensagem "Credenciais inválidas" no modal |
| 19 | **Criar conta** com senha de 3 caracteres | Erro no campo senha (mínimo de 6) |
| 20 | Criar conta com dados válidos | Login automático, iniciais do usuário na topbar e o formulário de Novo Veículo abre |
| 21 | Cadastrar, editar e excluir um veículo logado | Funcionam normalmente (token enviado) |
| 22 | Clicar em **Sair** e tentar excluir | Modal de login abre antes da confirmação |
| 23 | Com o token vencido (ou alterado no `localStorage`), tentar excluir | Aviso de sessão expirada, modal de login; após entrar, a confirmação reabre |

## Frontend

Painel **DriveCore**: tema escuro por padrão (claro opcional, salvo no `localStorage`), sidebar recolhível, topbar com busca global e botão **Novo Veículo**, dashboard com cartões de resumo, listagem com busca, filtros, ordenação, seleção e paginação, cards no mobile, página de detalhes, modal de cadastro/edição validado com zod e confirmação de exclusão.

- **Server Components** fazem a busca inicial (lista e enums) direto na API, sem cache. **Client Components** fazem as mutações via `src/lib/api.ts` e depois chamam `router.refresh()`.
- `src/lib/api.ts` centraliza os `fetch`, tipa as respostas, converte erros `{ erro, detalhes }` em `ApiError` e trata respostas 204.
- Os erros de validação devolvidos pela API (`detalhes`) aparecem nos campos do formulário.
- As cores dos badges vêm de palavras-chave do valor do enum (ex.: "eletrico" → azul, "hibrido" → verde, "em_producao" → âmbar, "descontinuado" → vermelho), com cor neutra para valores desconhecidos.
- **Login (Etapa 2):** sem sessão, a topbar mostra o botão **Entrar**. Ao clicar em **Novo Veículo**, **Editar** ou **Excluir** sem estar logado, abre o modal de login (com a opção **Criar conta**, que cadastra em `POST /usuarios` e já entra em seguida). Depois do login, a ação que foi pedida continua sozinha.
- O token do `POST /login` fica no `localStorage` (`src/lib/auth.ts`) e é enviado como `Authorization: Bearer <token>` apenas nas requisições `POST`, `PUT` e `DELETE` de veículos. A topbar mostra as iniciais do usuário (lidas do payload do JWT) e o botão **Sair**.
- Se a API responder **401** numa ação protegida (token expirado ou inválido), a sessão local é descartada e o modal de login abre por cima do formulário, que mantém os dados digitados. Na exclusão, a confirmação reabre depois do login.
- Logo recriado em SVG (`src/components/Logo.tsx`, variantes `icon`, `compact` e `full`) e também em `public/brand/`; o favicon é `src/app/icon.svg`.

**Proxy para a API (`next.config.ts`):**

| Caminho no navegador | Destino |
|---|---|
| `/api/veiculos` | `${API_URL}/veiculos` |
| `/api/veiculos/:path*` | `${API_URL}/veiculos/:path*` |
| `/api/health` | `${API_URL}/api/health` |
| `/api/login` | `${API_URL}/login` |
| `/api/usuarios` | `${API_URL}/usuarios` |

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
4. **Environment Variables:** `DATABASE_URL` = connection string do Neon (URL *pooler*), `JWT_SECRET` = segredo próprio (diferente do usado localmente) e `JWT_EXPIRES_IN` = `1h`.
5. **Deploy**. O `vercel.json` envia todas as rotas para a função `api/index.js`, que exporta o app Express.
6. Teste: `https://drive-core-gamma.vercel.app/api/health` → `{"status":"ok"}` e `https://drive-core-gamma.vercel.app/veiculos`.

### 3. Projeto do frontend

1. **Add New… → Project** → importe o **mesmo** repositório.
2. **Root Directory:** `frontend`. **Framework Preset:** `Next.js`.
3. **Environment Variables:** `API_URL` = URL do backend **sem barra no final** (ex.: `https://drive-core-gamma.vercel.app`).
4. **Deploy** e teste `https://drive-core-zcld.vercel.app`.

> Se alterar `API_URL` depois, faça um **Redeploy**: os rewrites são gerados no build.

Em *Project Settings → Environment Variables*, defina as variáveis ao menos para o ambiente **Production** (e **Preview**, se usar).

## Segurança

- `.env` e `.env*.local` estão no `.gitignore`; só os `.env.example` (com placeholders) são versionados.
- A `DATABASE_URL` existe apenas no backend e nunca é registrada em log. Erros 500 não expõem detalhes internos.
- Consultas sempre parametrizadas via Knex.
- Senhas guardadas só como hash do bcrypt (custo 10); a resposta da API nunca inclui a senha nem o hash.
- O `JWT_SECRET` fica apenas em variável de ambiente. O login não revela se um e-mail está cadastrado (mesma mensagem e mesmo tempo de resposta).
- O middleware aceita apenas tokens `HS256`, o que impede tokens forjados com `alg: none` ou outro algoritmo.
- Pelo enunciado, o cadastro é público e aceita `level` opcional. Isso permite que qualquer pessoa se cadastre como administrador (`level: 2`); como o `level` ainda não restringe nenhuma rota, não há impacto nesta etapa, mas em uma API real o cadastro de administradores deveria exigir um administrador autenticado.
- ⚠️ A senha do banco aparece no enunciado do trabalho (PDF), então deve ser considerada **exposta**. Se o professor permitir, **rotacione a senha** no console do Neon (*Roles → Reset password*) e atualize o `.env` e a variável na Vercel.
- O banco do professor provavelmente é **compartilhado** com a turma: os testes criam e removem apenas os próprios registros.
