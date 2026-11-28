import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.services import reserva as reserva_service


@pytest.fixture(autouse=True)
def limpar_reservas(monkeypatch):
    # cada teste comeca sem nenhuma reserva
    monkeypatch.setattr(reserva_service, "reservas", {})
    monkeypatch.setattr(reserva_service, "next_id", 1)


@pytest.fixture
def dados_reserva():
    return {
        "numero_armario": 12,
        "nome": "Ana Souza",
        "matricula": 1234,
        "descricao": "Notebook e livros",
    }


@pytest.fixture
def cliente():
    with TestClient(app) as cliente_api:
        yield cliente_api


@pytest.fixture
def reserva_criada(cliente, dados_reserva):
    resposta = cliente.post("/reservas", json=dados_reserva)
    assert resposta.status_code == 201
    return resposta.json()
