# GuardAqui-INATEL — Sistema de Reserva de Armários da Biblioteca

**Aluno:** Lucca Marcondes Madeira — matrícula 420 — Engenharia de Software

## Tema

Sistema web destinado aos alunos do Inatel para a reserva e o gerenciamento dos armários da biblioteca da faculdade

## Objetivo

Facilitar a utilização dos armários da biblioteca, permitindo que os alunos consultem sua disponibilidade e realizem reservas de maneira rápida, prática e organizada, evitando conflitos na utilização dos armários.
Enxerguei isso como uma melhoria para não depender de funcionários e melhorar a eficiência das reservas dos armários.

## Tecnologias

O backend usa:

- Python 3.11 ou superior
- Poetry, para o gerenciamento das dependências
- FastAPI e Uvicorn, para a API
- Pytest, HTTPX e pytest-cov, para os testes
- Ruff, para lint e formatação
- Makefile, para centralizar os comandos
- Docker e Docker Compose, para rodar os serviços em containers
- PostgreSQL, como banco de dados
- SQLAlchemy e Alembic, para acessar o banco e versionar as tabelas
- GitHub Actions, para o CI

O frontend usa:

- React e Vite
- Tailwind CSS, para o visual
- Biome, para lint e formatação
- Vitest e Testing Library, para os testes
- Playwright, para o teste e2e

O site conversa com a API, e as reservas ficam salvas no PostgreSQL. Elas continuam lá mesmo depois de atualizar a página ou reiniciar os containers.

## Funcionalidades

A biblioteca tem 100 armários, numerados de 1 a 100.

- **Ver os armários:** lista todos e mostra quais estão livres e quais estão reservados, com filtro por disponibilidade.
- **Reservar um armário:** o aluno escolhe um armário livre e informa nome, matrícula e o que vai guardar.
- **Consultar a reserva:** o aluno encontra a própria reserva pela matrícula.
- **Editar a reserva:** dá pra corrigir os dados ou trocar de armário.
- **Cancelar a reserva:** apaga a reserva e o armário volta a ficar livre.

Um armário só pode ter uma reserva, e cada matrícula também.

Exemplo de reserva:

```json
{
  "numero_armario": 12,
  "nome": "Matheus",
  "matricula": 1234,
  "descricao": "Notebook e livros"
}
```

No site tem as telas de boas-vindas, armários e minha reserva, com os pop-ups de reservar, editar e cancelar. A documentação da API fica em http://localhost:8001/docs.

Endpoints da API:

| Método | Rota | O que faz |
| --- | --- | --- |
| `GET` | `/` | confere se a API está no ar |
| `GET` | `/armarios?status=disponivel` | lista os armários (o `status` é opcional: `disponivel` ou `reservado`) |
| `GET` | `/reservas` | lista as reservas |
| `GET` | `/reservas/{id}` | busca uma reserva pelo id |
| `GET` | `/reservas/matricula/{matricula}` | busca a reserva de uma matrícula |
| `POST` | `/reservas` | cria uma reserva |
| `PUT` | `/reservas/{id}` | troca todos os dados da reserva |
| `PATCH` | `/reservas/{id}` | muda só os campos enviados |
| `DELETE` | `/reservas/{id}` | cancela a reserva |

Quando o armário ou a matrícula já estão em uso, a API responde `409`, e quando a reserva não existe, `404`.

## Estrutura resumida

```
.
├── backend/
│   ├── app/
│   │   ├── api/routes/     # rotas de status, armários e reservas
│   │   ├── schemas/        # validação dos dados
│   │   ├── services/       # regras das reservas
│   │   ├── repositories/   # consultas ao banco
│   │   ├── models/         # tabela de reservas
│   │   └── main.py
│   ├── alembic/            # migrations
│   └── tests/              # unit e integration
├── frontend/
│   ├── src/
│   │   ├── pages/          # boas-vindas, armários e minha reserva
│   │   ├── components/     # grade, pop-ups e formulário
│   │   └── services/       # chamadas à API
│   └── tests/              # unit, integration e e2e
├── compose.yaml
├── .env.example
└── Makefile
```

## Pré-requisitos

- Docker, Docker Compose e Make, pra rodar o projeto inteiro
- Pra rodar sem Docker: Python 3.11 ou superior, Poetry, Make e Node.js 24

## Variáveis de ambiente

As configurações ficam no `.env.example`. Pra mudar alguma coisa, copie ele para `.env` e ajuste. Sem o `.env`, o Compose usa os mesmos valores do exemplo.

| Variável | Pra que serve | Padrão |
| --- | --- | --- |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | usuário, senha e nome do banco | `postgres`, `postgres`, `armarios_db` |
| `API_PORT` | porta da API no seu computador | `8001` |
| `DB_PORT` | porta do PostgreSQL no seu computador | `5433` |
| `FRONTEND_PORT` | porta do site | `5173` |
| `CORS_ORIGINS` | endereços do site que podem chamar a API | `http://localhost:5173,http://127.0.0.1:5173` |
| `VITE_API_URL` | endereço da API que o site usa | `http://localhost:8001` |

O `.env` não vai pro Git.

## Como executar

### Com Docker

Sobe o banco, a API e o site:

```
make docker-build
make docker-up
```

- Site: http://localhost:5173
- API: http://localhost:8001

Antes de subir, o backend aplica as migrations sozinho, então a tabela de reservas já é criada. Se mudar alguma coisa no código, rode o `make docker-build` de novo.

Para parar os containers:

```
make docker-down
```

Também tem os comandos `make docker-logs`, `make docker-restart`, `make shell` (abre um terminal no container do backend) e `make docker-clean` (apaga também os dados do banco). O `make help` mostra a lista completa.

### Sem Docker

O banco continua rodando pelo Docker, na porta 5433.

```
make install
docker compose up -d db
make db-upgrade
make run
```

A API fica disponível em http://localhost:8001.

### Frontend sem Docker

Precisa da API rodando.

```
make frontend-install
make frontend-dev
```

O site abre em http://localhost:5173.

## Migrations

- `make db-upgrade` aplica as migrations no banco
- `make db-current` mostra em qual migration o banco está
- `make db-migration msg="descricao"` gera uma migration nova depois de mudar um model

## Testes

Os testes de integração usam um banco separado, o `armarios_test`, pra não mexer nas reservas de verdade. Na primeira vez, depois do `make install` e com os containers rodando, crie esse banco:

```
make db-test-create
```

Depois é só rodar:

```
make test
```

Se o banco de testes estiver em outro endereço, dá pra trocar pela variável `TEST_DATABASE_URL`.

Os testes ficam separados em `unit` e `integration`, e dá pra rodar cada parte com `make test-unit` e `make test-integration`.

Para ver a cobertura dos testes, rode `make coverage` e abra o arquivo `backend/htmlcov/index.html` no navegador.

No frontend (precisa do `make frontend-install` antes):

```
make frontend-test
make e2e
```

O `make e2e` sobe uma cópia separada do projeto (banco, API e site, em outras portas), roda o Playwright passando pelas três partes e apaga tudo no final. Na primeira vez, o Playwright precisa baixar o navegador: `cd frontend` e depois `npx playwright install chromium`.

O `make check-all` confere o backend e o frontend de uma vez.

O GitHub Actions tem um CI para o backend (Ruff e Pytest) e outro para o frontend (Biome, Vitest, build e o e2e com o projeto inteiro).

## Vídeo

Link: https://drive.google.com/file/d/1x7v9CP2OkJUyfwo6VCSJJHYKNccb_ot7/view?usp=drivesdk
