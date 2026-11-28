# Comandos do Sistema de Reserva de Armários da Biblioteca

POETRY := poetry
BACKEND_DIR := backend
API_PORT := 8001
PYTEST := cd $(BACKEND_DIR) && $(POETRY) run python -m pytest tests
COVERAGE := cd $(BACKEND_DIR) && $(POETRY) run python -m pytest --cov=app --cov-report=term-missing --cov-report=html tests
UVICORN := cd $(BACKEND_DIR) && $(POETRY) run uvicorn
RUFF := cd $(BACKEND_DIR) && $(POETRY) run ruff
COMPOSE := docker compose

.DEFAULT_GOAL := help

.PHONY: help install check test test-unit test-integration coverage lint format run clean shell docker-build docker-up docker-down docker-logs docker-restart docker-clean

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
	@echo "  make docker-up      - sobe o backend e o banco em segundo plano"
	@echo "  make docker-down    - para e remove os containers"
	@echo "  make docker-logs    - mostra os logs dos containers"
	@echo "  make docker-restart - reinicia os containers"
	@echo "  make docker-clean   - remove os containers e o volume do banco (apaga os dados)"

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

# o -v apaga o volume junto, ou seja, todas as reservas salvas no banco
docker-clean:
	$(COMPOSE) down -v
