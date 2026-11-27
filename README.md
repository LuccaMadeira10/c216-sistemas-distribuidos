# Sistema de Reserva de Armários da Biblioteca — Inatel

## Tema

Sistema web destinado aos alunos do Inatel para a reserva e o gerenciamento dos armários da biblioteca da faculdade

## Objetivo

Facilitar a utilização dos armários da biblioteca, permitindo que os alunos consultem sua disponibilidade e realizem reservas de maneira rápida, prática e organizada, evitando conflitos na utilização dos armários.
Enxerguei isso como uma melhoria para não depender de funcionários e melhorar a eficiência das reservas dos armários.

## Tecnologias

Nesta etapa inicial, o backend já está configurado com:

- Python 3.11 ou superior
- Poetry, para o gerenciamento das dependências
- FastAPI e Uvicorn, para a API
- Pytest, HTTPX e pytest-cov, para os testes
- Ruff, para lint e formatação
- Makefile, para centralizar os comandos
- Docker e Docker Compose, para rodar os serviços em containers
- PostgreSQL, como banco de dados
- GitHub Actions, para o CI

Por enquanto a API tem apenas a rota `GET /`, que mostra se ela está funcionando. O Docker Compose já sobe o backend junto com o PostgreSQL, mas o backend ainda não se conecta ao banco.

## Como executar

### Com Docker

Precisa ter o Docker e o Docker Compose instalados.

```
make docker-up
```

A API fica disponível em http://localhost:8001.

Para parar os containers:

```
make docker-down
```

Também tem os comandos `make docker-build`, `make docker-logs`, `make docker-restart`, `make shell` (abre um terminal no container do backend) e `make docker-clean` (apaga também os dados do banco). O `make help` mostra a lista completa.

### Sem Docker

Precisa ter o Python 3.11 ou superior, o Poetry e o Make instalados.

```
make install
make run
```

A API fica disponível em http://localhost:8001.

## Testes

```
make test
```

Para ver a cobertura dos testes, rode `make coverage` e abra o arquivo `backend/htmlcov/index.html` no navegador.

O GitHub Actions roda o Ruff e o Pytest sempre que algo no backend muda.
