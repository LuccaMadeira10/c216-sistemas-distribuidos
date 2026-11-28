from app.schemas.reserva import ReservaCreate
from app.services import armario as armario_service
from app.services import reserva as reserva_service


def test_sem_reservas_todos_os_armarios_estao_livres():
    armarios = armario_service.listar_armarios()

    assert len(armarios) == 100
    assert armarios[0] == {"numero": 1, "reservado": False}
    assert armarios[-1] == {"numero": 100, "reservado": False}
    assert not any(armario["reservado"] for armario in armarios)


def test_armario_com_reserva_aparece_como_reservado(dados_reserva):
    reserva_service.criar_reserva(ReservaCreate(**dados_reserva))

    armarios = armario_service.listar_armarios()

    assert armarios[11] == {"numero": 12, "reservado": True}


def test_filtros_de_disponivel_e_reservado(dados_reserva):
    reserva_service.criar_reserva(ReservaCreate(**dados_reserva))

    disponiveis = armario_service.listar_armarios("disponivel")
    reservados = armario_service.listar_armarios("reservado")

    assert len(disponiveis) == 99
    assert {"numero": 12, "reservado": False} not in disponiveis
    assert reservados == [{"numero": 12, "reservado": True}]
