from app.models.reserva import Reserva
from app.repositories.reserva import ReservaRepository
from app.schemas.reserva import ReservaCreate, ReservaUpdate


class ConflitoReserva(Exception):
    pass


def verificar_conflitos(repository, numero_armario, matricula, reserva_id=None):
    # a propria reserva nao conta como conflito quando esta sendo editada
    dono_do_armario = repository.get_by_armario(numero_armario)
    if dono_do_armario is not None and dono_do_armario.id != reserva_id:
        raise ConflitoReserva("Esse armario ja esta reservado")

    reserva_da_matricula = repository.get_by_matricula(matricula)
    if reserva_da_matricula is not None and reserva_da_matricula.id != reserva_id:
        raise ConflitoReserva("Essa matricula ja tem uma reserva")


def listar_reservas(db):
    return ReservaRepository(db).get_all()


def buscar_reserva(db, reserva_id: int):
    return ReservaRepository(db).get_by_id(reserva_id)


def buscar_por_matricula(db, matricula: int):
    return ReservaRepository(db).get_by_matricula(matricula)


def criar_reserva(db, dados: ReservaCreate):
    repository = ReservaRepository(db)
    verificar_conflitos(repository, dados.numero_armario, dados.matricula)
    return repository.create(Reserva(**dados.model_dump()))


def substituir_reserva(db, reserva_id: int, dados: ReservaCreate):
    repository = ReservaRepository(db)
    reserva_atual = repository.get_by_id(reserva_id)
    if reserva_atual is None:
        return None

    verificar_conflitos(repository, dados.numero_armario, dados.matricula, reserva_id)
    return repository.update(reserva_atual, dados.model_dump())


def atualizar_reserva(db, reserva_id: int, dados: ReservaUpdate):
    repository = ReservaRepository(db)
    reserva_atual = repository.get_by_id(reserva_id)
    if reserva_atual is None:
        return None

    alteracoes = dados.model_dump(exclude_unset=True)
    numero_armario = alteracoes.get("numero_armario", reserva_atual.numero_armario)
    matricula = alteracoes.get("matricula", reserva_atual.matricula)
    verificar_conflitos(repository, numero_armario, matricula, reserva_id)

    return repository.update(reserva_atual, alteracoes)


def cancelar_reserva(db, reserva_id: int):
    repository = ReservaRepository(db)
    reserva = repository.get_by_id(reserva_id)
    if reserva is None:
        return None
    return repository.delete(reserva)
