import os

import pytest
from alembic.config import Config
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text
from sqlalchemy.orm import Session

from alembic import command
from app.database.session import get_db
from app.main import app


@pytest.fixture(scope="session")
def banco_teste():
    url = os.getenv(
        "TEST_DATABASE_URL",
        "postgresql+psycopg://postgres:postgres@localhost:5433/armarios_test",
    )
    engine = create_engine(url)
    # trava pra nao apagar as reservas do banco de verdade sem querer
    if not engine.url.database.endswith("_test"):
        raise ValueError("O banco de testes precisa terminar com _test")

    config = Config("alembic.ini")
    config.set_main_option("sqlalchemy.url", url.replace("%", "%%"))
    command.upgrade(config, "head")
    yield engine
    engine.dispose()


@pytest.fixture
def db(banco_teste):
    # cada teste comeca sem nenhuma reserva
    with banco_teste.begin() as conexao:
        conexao.execute(text("TRUNCATE TABLE reservas RESTART IDENTITY"))
    with Session(banco_teste) as sessao:
        yield sessao


@pytest.fixture
def dados_reserva():
    return {
        "numero_armario": 12,
        "nome": "Ana Souza",
        "matricula": 1234,
        "descricao": "Notebook e livros",
    }


@pytest.fixture
def cliente(db):
    def get_db_teste():
        yield db

    app.dependency_overrides[get_db] = get_db_teste
    try:
        with TestClient(app) as cliente_api:
            yield cliente_api
    finally:
        app.dependency_overrides.clear()


@pytest.fixture
def reserva_criada(cliente, dados_reserva):
    resposta = cliente.post("/reservas", json=dados_reserva)
    assert resposta.status_code == 201
    return resposta.json()
