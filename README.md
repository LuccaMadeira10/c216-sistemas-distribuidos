# GuardAqui-INATEL — Sistema de Reserva de Armários da Biblioteca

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

As reservas ficam salvas no PostgreSQL, então continuam lá mesmo depois de reiniciar a API ou os containers.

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

Com a API rodando, dá pra testar tudo em http://localhost:8001/docs.

O frontend já tem as telas de boas-vindas, armários e minha reserva, com os pop-ups de reservar, editar e cancelar. Por enquanto ele guarda as reservas só no navegador, e a ligação com a API entra na próxima etapa.

## Como executar

### Com Docker

Precisa ter o Docker e o Docker Compose instalados.

```
make docker-up
```

A API fica disponível em http://localhost:8001. Antes de subir, o backend aplica as migrations sozinho, então a tabela de reservas já é criada.

Se mudou alguma coisa no código, rode `make docker-build` antes do `make docker-up`.

Para parar os containers:

```
make docker-down
```

Também tem os comandos `make docker-build`, `make docker-logs`, `make docker-restart`, `make shell` (abre um terminal no container do backend) e `make docker-clean` (apaga também os dados do banco). O `make help` mostra a lista completa.

### Sem Docker

Precisa ter o Python 3.11 ou superior, o Poetry e o Make instalados. O banco continua rodando pelo Docker, na porta 5433.

```
make install
docker compose up -d db
make db-upgrade
make run
```

A API fica disponível em http://localhost:8001.

### Frontend

Precisa ter o Node.js instalado.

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

Os testes de integração usam um banco separado, o `armarios_test`, pra não mexer nas reservas de verdade. Na primeira vez, com os containers rodando, crie esse banco:

```
make db-test-create
```

Depois é só rodar:

```
make test
```

Os testes ficam separados em `unit` e `integration`, e dá pra rodar cada parte com `make test-unit` e `make test-integration`.

Para ver a cobertura dos testes, rode `make coverage` e abra o arquivo `backend/htmlcov/index.html` no navegador.

No frontend:

```
make frontend-test
make frontend-test-e2e
```

Na primeira vez, o Playwright precisa baixar o navegador: `cd frontend` e depois `npx playwright install chromium`.

O `make check-all` confere o backend e o frontend de uma vez.

O GitHub Actions tem um CI para o backend (Ruff e Pytest) e outro para o frontend (Biome, Vitest, build e Playwright). Cada um roda quando a sua pasta muda.
