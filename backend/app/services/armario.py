from app.schemas.armario import TOTAL_ARMARIOS
from app.services import reserva as reserva_service


def listar_armarios(status: str | None = None):
    reservas = reserva_service.listar_reservas()
    ocupados = {reserva["numero_armario"] for reserva in reservas}

    armarios = [
        {"numero": numero, "reservado": numero in ocupados}
        for numero in range(1, TOTAL_ARMARIOS + 1)
    ]

    if status == "disponivel":
        return [armario for armario in armarios if not armario["reservado"]]
    if status == "reservado":
        return [armario for armario in armarios if armario["reservado"]]
    return armarios
