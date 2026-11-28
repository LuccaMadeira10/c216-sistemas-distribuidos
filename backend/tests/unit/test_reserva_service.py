from unittest.mock import MagicMock

import pytest

from app.models.reserva import Reserva
from app.schemas.reserva import ReservaCreate, ReservaUpdate
from app.services import reserva as reserva_service
from app.services.reserva import ConflitoReserva


@pytest.fixture
def repository(monkeypatch):
    repository = MagicMock()
    repository.get_by_armario.return_value = None
    repository.get_by_matricula.return_value = None
    monkeypatch.setattr(reserva_service, "ReservaRepository", lambda db: repository)
    return repository


@pytest.fixture
def reserva_salva(dados_reserva):
    return Reserva(id=1, **dados_reserva)


@pytest.fixture
def outra_reserva():
    return Reserva(
        id=2, numero_armario=30, nome="Bruno Lima", matricula=4321, descricao="Mochila"
    )


def test_listar_reservas_consulta_o_repository(repository, reserva_salva):
    repository.get_all.return_value = [reserva_salva]

    assert reserva_service.listar_reservas(None) == [reserva_salva]


def test_buscar_por_matricula(repository, reserva_salva):
    repository.get_by_matricula.return_value = reserva_salva

    assert reserva_service.buscar_por_matricula(None, 1234) is reserva_salva
    repository.get_by_matricula.assert_called_once_with(1234)


def test_criar_reserva_envia_o_modelo_pro_repository(repository, dados_reserva):
    reserva_service.criar_reserva(None, ReservaCreate(**dados_reserva))

    reserva = repository.create.call_args.args[0]
    assert isinstance(reserva, Reserva)
    assert reserva.numero_armario == 12
    assert reserva.matricula == 1234


def test_nao_reserva_armario_ocupado(repository, dados_reserva, outra_reserva):
    repository.get_by_armario.return_value = outra_reserva

    with pytest.raises(ConflitoReserva):
        reserva_service.criar_reserva(None, ReservaCreate(**dados_reserva))

    repository.create.assert_not_called()


def test_matricula_nao_pode_ter_duas_reservas(repository, dados_reserva, outra_reserva):
    repository.get_by_matricula.return_value = outra_reserva

    with pytest.raises(ConflitoReserva):
        reserva_service.criar_reserva(None, ReservaCreate(**dados_reserva))

    repository.create.assert_not_called()


def test_substituir_envia_todos_os_campos(repository, reserva_salva, dados_reserva):
    repository.get_by_id.return_value = reserva_salva
    novos_dados = {**dados_reserva, "nome": "Ana Souza Lima"}

    reserva_service.substituir_reserva(None, 1, ReservaCreate(**novos_dados))

    repository.update.assert_called_once_with(reserva_salva, novos_dados)


def test_atualizar_envia_so_os_campos_alterados(repository, reserva_salva):
    repository.get_by_id.return_value = reserva_salva

    reserva_service.atualizar_reserva(None, 1, ReservaUpdate(descricao="Livros"))

    repository.update.assert_called_once_with(reserva_salva, {"descricao": "Livros"})


def test_editar_mantendo_o_proprio_armario_nao_da_conflito(repository, reserva_salva):
    repository.get_by_id.return_value = reserva_salva
    repository.get_by_armario.return_value = reserva_salva
    repository.get_by_matricula.return_value = reserva_salva

    reserva_service.atualizar_reserva(None, 1, ReservaUpdate(numero_armario=12))

    repository.update.assert_called_once()


def test_trocar_para_armario_de_outra_pessoa_da_conflito(
    repository, reserva_salva, outra_reserva
):
    repository.get_by_id.return_value = reserva_salva
    repository.get_by_armario.return_value = outra_reserva

    with pytest.raises(ConflitoReserva):
        reserva_service.atualizar_reserva(None, 1, ReservaUpdate(numero_armario=30))

    repository.update.assert_not_called()


def test_cancelar_reserva_remove_pelo_repository(repository, reserva_salva):
    repository.get_by_id.return_value = reserva_salva

    reserva_service.cancelar_reserva(None, 1)

    repository.delete.assert_called_once_with(reserva_salva)


def test_reserva_inexistente_retorna_none(repository, dados_reserva):
    repository.get_by_id.return_value = None

    assert (
        reserva_service.substituir_reserva(None, 999, ReservaCreate(**dados_reserva))
        is None
    )
    assert (
        reserva_service.atualizar_reserva(None, 999, ReservaUpdate(nome="Ana")) is None
    )
    assert reserva_service.cancelar_reserva(None, 999) is None
    repository.update.assert_not_called()
    repository.delete.assert_not_called()
