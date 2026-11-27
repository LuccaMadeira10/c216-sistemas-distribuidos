# Comandos do Sistema de Reserva de Armários da Biblioteca

POETRY := poetry
BACKEND_DIR := backend
API_PORT := 8000
PYTEST := cd $(BACKEND_DIR) && $(POETRY) run pytest
UVICORN := cd $(BACKEND_DIR) && $(POETRY) run uvicorn
RUFF := cd $(BACKEND_DIR) && $(POETRY) run ruff

.DEFAULT_GOAL := help

.PHONY: help install check test lint format run clean

help:
	@echo "Sistema de Reserva de Armarios - comandos disponiveis:"
	@echo "  make install  - instala as dependencias do backend"
	@echo "  make check    - confere se o poetry.lock esta atualizado"
	@echo "  make test     - roda os testes do backend"
	@echo "  make lint     - procura problemas no codigo"
	@echo "  make format   - formata o codigo do backend"
	@echo "  make run      - sobe a API na porta $(API_PORT)"
	@echo "  make clean    - apaga os caches do Python, Pytest e Ruff"

install:
	cd $(BACKEND_DIR) && $(POETRY) install

check:
	cd $(BACKEND_DIR) && $(POETRY) check --lock

test:
	$(PYTEST)

lint:
	$(RUFF) check .

format:
	$(RUFF) format .

# O app/main.py da API ainda vai ser criado na proxima etapa,
# entao por enquanto o make run nao tem o que iniciar
run:
	$(UVICORN) app.main:app --reload --port $(API_PORT)

clean:
	@powershell -NoProfile -Command "Get-ChildItem -Path $(BACKEND_DIR) -Recurse -Directory -Force | Where-Object { $$_.Name -in '__pycache__', '.pytest_cache', '.ruff_cache' -and $$_.FullName -notlike '*\.venv\*' } | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue"
