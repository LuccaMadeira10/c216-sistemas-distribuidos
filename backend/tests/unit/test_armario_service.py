from unittest.mock import MagicMock

import pytest

from app.models.reserva import Reserva
from app.services import armario as armario_service


@pytest.fixture
def repository(monkeypatch):
    repository = MagicMock()
    repository.get_all.return_value = []
    monkeypatch.setattr(armario_service, "ReservaRepository", lambda db: repository)
    return repository


@pytest.fixture
def com_reserva_no_12(repository, dados_reserva):
    repository.get_all.return_value = [Reserva(id=1, **dados_reserva)]


def test_sem_reservas_todos_os_armarios_estao_livres(repository):
    armarios = armario_service.listar_armarios(None)

    assert len(armarios) == 100
    assert armarios[0] == {"numero": 1, "reservado": False}
    assert armarios[-1] == {"numero": 100, "reservado": False}
    assert not any(armario["reservado"] for armario in armarios)


def test_armario_com_reserva_aparece_como_reservado(com_reserva_no_12):
    armarios = armario_service.listar_armarios(None)

    assert armarios[11] == {"numero": 12, "reservado": True}


def test_filtros_de_disponivel_e_reservado(com_reserva_no_12):
    disponiveis = armario_service.listar_armarios(None, "disponivel")
    reservados = armario_service.listar_armarios(None, "reservado")

    assert len(disponiveis) == 99
    assert {"numero": 12, "reservado": False} not in disponiveis
    assert reservados == [{"numero": 12, "reservado": True}]
