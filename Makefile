# Comandos do Sistema de Reserva de Armários da Biblioteca

POETRY := poetry
BACKEND_DIR := backend
API_PORT := 8001
PYTEST := cd $(BACKEND_DIR) && $(POETRY) run python -m pytest tests
COVERAGE := cd $(BACKEND_DIR) && $(POETRY) run python -m pytest --cov=app --cov-report=term-missing --cov-report=html tests
UVICORN := cd $(BACKEND_DIR) && $(POETRY) run uvicorn
RUFF := cd $(BACKEND_DIR) && $(POETRY) run ruff
COMPOSE := docker compose
NPM := npm --prefix frontend

.DEFAULT_GOAL := help

.PHONY: help install check test test-unit test-integration coverage lint format run clean shell docker-build docker-up docker-down docker-logs docker-restart docker-clean logs-api db-upgrade db-migration db-current db-test-create
.PHONY: frontend-install frontend-dev frontend-lint frontend-format frontend-check frontend-test frontend-test-e2e frontend-build check-all e2e

help:
	@echo "Sistema de Reserva de Armarios - comandos disponiveis:"
	@echo "  make install        - instala as dependencias do backend"
	@echo "  make check          - confere se o poetry.lock esta atualizado"
	@echo "  make test           - roda os testes do backend"
	@echo "  make test-unit      - roda so os testes unitarios"
	@echo "  make test-integration - roda so os testes de integracao"
	@echo "  make coverage       - roda os testes e gera o relatorio de cobertura"
	@echo "  make lint           - procura problemas no codigo"
	@echo "  make format         - formata o codigo do backend"
	@echo "  make run            - sobe a API na porta $(API_PORT)"
	@echo "  make clean          - apaga os caches do Python, Pytest e Ruff"
	@echo "  make shell          - abre um terminal no container do backend"
	@echo "  make docker-build   - gera as imagens dos containers"
	@echo "  make docker-up      - sobe o banco, o backend e o frontend em segundo plano"
	@echo "  make docker-down    - para e remove os containers"
	@echo "  make docker-logs    - mostra os logs dos containers"
	@echo "  make docker-restart - reinicia os containers"
	@echo "  make docker-clean   - remove os containers e o volume do banco (apaga os dados)"
	@echo "  make logs-api       - mostra so os logs da API"
	@echo "  make db-upgrade     - aplica as migrations no banco local"
	@echo "  make db-migration msg=nome - gera uma migration nova pra revisar"
	@echo "  make db-current     - mostra em qual migration o banco esta"
	@echo "  make db-test-create - cria o banco de testes (so na primeira vez)"
	@echo "  make frontend-install - instala as dependencias do frontend"
	@echo "  make frontend-dev   - sobe o frontend em http://localhost:5173"
	@echo "  make frontend-lint  - procura problemas no codigo do frontend"
	@echo "  make frontend-format - formata o codigo do frontend"
	@echo "  make frontend-check - confere lint e formatacao do frontend"
	@echo "  make frontend-test  - roda os testes do Vitest"
	@echo "  make frontend-test-e2e - roda o Playwright no site que ja esta no ar (localhost:5173)"
	@echo "  make e2e            - sobe uma stack separada, roda o Playwright e apaga tudo no final"
	@echo "  make frontend-build - gera o build do frontend"
	@echo "  make check-all      - confere backend e frontend de uma vez"

install:
	cd $(BACKEND_DIR) && $(POETRY) install

check:
	cd $(BACKEND_DIR) && $(POETRY) check --lock

test:
	$(PYTEST)

test-unit:
	$(PYTEST)/unit

test-integration:
	$(PYTEST)/integration

coverage:
	$(COVERAGE)

lint:
	$(RUFF) check .

format:
	$(RUFF) format .

run:
	$(UVICORN) app.main:app --reload --port $(API_PORT)

clean:
	@powershell -NoProfile -Command "Get-ChildItem -Path $(BACKEND_DIR) -Recurse -Directory -Force | Where-Object { $$_.Name -in '__pycache__', '.pytest_cache', '.ruff_cache' -and $$_.FullName -notlike '*\.venv\*' } | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue"

shell:
	$(COMPOSE) exec backend bash

docker-build:
	$(COMPOSE) build

docker-up:
	$(COMPOSE) up -d

docker-down:
	$(COMPOSE) down

docker-logs:
	$(COMPOSE) logs -f

docker-restart:
	$(COMPOSE) restart

logs-api:
	$(COMPOSE) logs -f backend

db-upgrade:
	cd $(BACKEND_DIR) && $(POETRY) run alembic upgrade head

db-migration:
	cd $(BACKEND_DIR) && $(POETRY) run alembic revision --autogenerate -m "$(msg)"

db-current:
	cd $(BACKEND_DIR) && $(POETRY) run alembic current

db-test-create:
	$(COMPOSE) exec db createdb -U postgres armarios_test

# o -v apaga o volume junto, ou seja, todas as reservas salvas no banco
docker-clean:
	$(COMPOSE) down -v

frontend-install:
	$(NPM) ci

frontend-dev:
	$(NPM) run dev

frontend-lint:
	$(NPM) run lint

frontend-format:
	$(NPM) run format

frontend-check:
	$(NPM) run check

frontend-test:
	$(NPM) run test

frontend-test-e2e:
	$(NPM) run test:e2e

frontend-build:
	$(NPM) run build

check-all:
	$(RUFF) format --check .
	$(MAKE) lint test frontend-check frontend-test frontend-build e2e

e2e:
	node frontend/scripts/e2e.mjs
