from datetime import datetime

from app.schemas.reserva import ReservaCreate, ReservaUpdate

# por enquanto as reservas ficam em memoria e somem quando a API reinicia
reservas = {}
next_id = 1


class ConflitoReserva(Exception):
    pass


def verificar_conflitos(numero_armario: int, matricula: int, reserva_id=None):
    for reserva in reservas.values():
        if reserva["id"] == reserva_id:
            continue
        if reserva["numero_armario"] == numero_armario:
            raise ConflitoReserva("Esse armario ja esta reservado")
        if reserva["matricula"] == matricula:
            raise ConflitoReserva("Essa matricula ja tem uma reserva")


def listar_reservas():
    return list(reservas.values())


def buscar_reserva(reserva_id: int):
    return reservas.get(reserva_id)


def buscar_por_matricula(matricula: int):
    for reserva in reservas.values():
        if reserva["matricula"] == matricula:
            return reserva
    return None


def criar_reserva(dados: ReservaCreate):
    global next_id

    verificar_conflitos(dados.numero_armario, dados.matricula)

    nova_reserva = {"id": next_id, **dados.model_dump(), "criada_em": datetime.now()}
    reservas[next_id] = nova_reserva
    next_id += 1
    return nova_reserva


def substituir_reserva(reserva_id: int, dados: ReservaCreate):
    reserva_atual = buscar_reserva(reserva_id)
    if reserva_atual is None:
        return None

    verificar_conflitos(dados.numero_armario, dados.matricula, reserva_id)

    reservas[reserva_id] = {
        "id": reserva_id,
        **dados.model_dump(),
        "criada_em": reserva_atual["criada_em"],
    }
    return reservas[reserva_id]


def atualizar_reserva(reserva_id: int, dados: ReservaUpdate):
    reserva_atual = buscar_reserva(reserva_id)
    if reserva_atual is None:
        return None

    alteracoes = dados.model_dump(exclude_unset=True)
    numero_armario = alteracoes.get("numero_armario", reserva_atual["numero_armario"])
    matricula = alteracoes.get("matricula", reserva_atual["matricula"])
    verificar_conflitos(numero_armario, matricula, reserva_id)

    reserva_atual.update(alteracoes)
    return reserva_atual


def cancelar_reserva(reserva_id: int):
    return reservas.pop(reserva_id, None)
