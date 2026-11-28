import pytest

from app.schemas.reserva import ReservaCreate, ReservaUpdate
from app.services import reserva as reserva_service
from app.services.reserva import ConflitoReserva


@pytest.fixture
def reserva_salva(dados_reserva):
    return reserva_service.criar_reserva(ReservaCreate(**dados_reserva))


@pytest.fixture
def outra_reserva():
    return ReservaCreate(
        numero_armario=30, nome="Bruno Lima", matricula=4321, descricao="Mochila"
    )


def test_criar_reserva_salva_dados_com_id_e_data(dados_reserva):
    reserva = reserva_service.criar_reserva(ReservaCreate(**dados_reserva))

    assert reserva["id"] == 1
    assert reserva["criada_em"] is not None
    assert reserva_service.buscar_reserva(1) == reserva
    assert reserva_service.listar_reservas() == [reserva]


def test_nao_reserva_armario_ocupado(reserva_salva, outra_reserva):
    outra_reserva.numero_armario = 12

    with pytest.raises(ConflitoReserva):
        reserva_service.criar_reserva(outra_reserva)


def test_matricula_nao_pode_ter_duas_reservas(reserva_salva, outra_reserva):
    outra_reserva.matricula = 1234

    with pytest.raises(ConflitoReserva):
        reserva_service.criar_reserva(outra_reserva)


def test_buscar_por_matricula(reserva_salva):
    assert reserva_service.buscar_por_matricula(1234) == reserva_salva
    assert reserva_service.buscar_por_matricula(9999) is None


def test_substituir_mantem_id_e_data_da_reserva(reserva_salva, dados_reserva):
    data_original = reserva_salva["criada_em"]
    novos_dados = {**dados_reserva, "nome": "Ana Souza Lima", "numero_armario": 50}

    reserva = reserva_service.substituir_reserva(1, ReservaCreate(**novos_dados))

    assert reserva["id"] == 1
    assert reserva["nome"] == "Ana Souza Lima"
    assert reserva["numero_armario"] == 50
    assert reserva["criada_em"] == data_original


def test_atualizar_so_a_descricao(reserva_salva):
    dados = ReservaUpdate(descricao="Notebook e carregador")

    reserva = reserva_service.atualizar_reserva(1, dados)

    assert reserva["descricao"] == "Notebook e carregador"
    assert reserva["nome"] == "Ana Souza"
    assert reserva["numero_armario"] == 12


def test_atualizar_mantendo_o_proprio_armario_nao_da_conflito(reserva_salva):
    dados = ReservaUpdate(numero_armario=12, matricula=1234)

    reserva = reserva_service.atualizar_reserva(1, dados)

    assert reserva["numero_armario"] == 12


def test_trocar_para_armario_de_outra_pessoa_da_conflito(reserva_salva, outra_reserva):
    reserva_service.criar_reserva(outra_reserva)

    with pytest.raises(ConflitoReserva):
        reserva_service.atualizar_reserva(1, ReservaUpdate(numero_armario=30))

    assert reserva_service.buscar_reserva(1)["numero_armario"] == 12


def test_cancelar_reserva_remove_ela(reserva_salva):
    assert reserva_service.cancelar_reserva(1) == reserva_salva
    assert reserva_service.listar_reservas() == []


def test_reserva_inexistente_retorna_none(dados_reserva):
    dados = ReservaCreate(**dados_reserva)

    assert reserva_service.buscar_reserva(999) is None
    assert reserva_service.substituir_reserva(999, dados) is None
    assert reserva_service.atualizar_reserva(999, ReservaUpdate(nome="Ana")) is None
    assert reserva_service.cancelar_reserva(999) is None
    assert reserva_service.listar_reservas() == []
