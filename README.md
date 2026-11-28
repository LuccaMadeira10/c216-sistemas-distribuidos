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

Por enquanto as reservas ficam em memória, então somem quando a API reinicia. O Docker Compose já sobe o backend junto com o PostgreSQL, mas o backend ainda não se conecta ao banco.

## API

A biblioteca tem 100 armários, numerados de 1 a 100.

| Método | Caminho | O que faz |
| --- | --- | --- |
| GET | `/` | mostra se a API está funcionando |
| GET | `/armarios` | lista os armários (dá pra filtrar com `?status=disponivel` ou `?status=reservado`) |
| GET | `/reservas` | lista as reservas |
| GET | `/reservas/{reserva_id}` | busca uma reserva |
| GET | `/reservas/matricula/{matricula}` | busca a reserva de um aluno pela matrícula |
| POST | `/reservas` | faz uma reserva |
| PUT | `/reservas/{reserva_id}` | edita todos os dados da reserva |
| PATCH | `/reservas/{reserva_id}` | edita só os campos enviados, por exemplo para trocar de armário |
| DELETE | `/reservas/{reserva_id}` | cancela a reserva e libera o armário |

Exemplo de reserva:

```json
{
  "numero_armario": 12,
  "nome": "Ana Souza",
  "matricula": 1234,
  "descricao": "Notebook e livros"
}
```

Todos os campos são obrigatórios e a matrícula vai de 1 a 9999. Um armário só pode ter uma reserva, e cada matrícula também só pode ter uma reserva. Se tentar reservar um armário ocupado ou usar uma matrícula que já tem reserva, a API responde `409`.

Com a API rodando, dá pra testar tudo em http://localhost:8001/docs.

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

Os testes ficam separados em `unit` e `integration`, e dá pra rodar cada parte com `make test-unit` e `make test-integration`.

Para ver a cobertura dos testes, rode `make coverage` e abra o arquivo `backend/htmlcov/index.html` no navegador.

O GitHub Actions roda o Ruff e o Pytest em todo push e pull request.
