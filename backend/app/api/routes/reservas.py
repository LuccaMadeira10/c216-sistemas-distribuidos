from fastapi import APIRouter, HTTPException

from app.schemas.reserva import Reserva, ReservaCreate, ReservaUpdate
from app.services import reserva as reserva_service
from app.services.reserva import ConflitoReserva

router = APIRouter(prefix="/reservas", tags=["Reservas"])


@router.get("", response_model=list[Reserva])
def listar_reservas():
    return reserva_service.listar_reservas()


@router.get("/matricula/{matricula}", response_model=Reserva)
def buscar_por_matricula(matricula: int):
    reserva = reserva_service.buscar_por_matricula(matricula)
    if reserva is None:
        raise HTTPException(status_code=404, detail="Matricula sem reserva")
    return reserva


@router.get("/{reserva_id}", response_model=Reserva)
def buscar_reserva(reserva_id: int):
    reserva = reserva_service.buscar_reserva(reserva_id)
    if reserva is None:
        raise HTTPException(status_code=404, detail="Reserva nao encontrada")
    return reserva


@router.post("", response_model=Reserva, status_code=201)
def criar_reserva(reserva: ReservaCreate):
    try:
        return reserva_service.criar_reserva(reserva)
    except ConflitoReserva as erro:
        raise HTTPException(status_code=409, detail=str(erro)) from erro


@router.put("/{reserva_id}", response_model=Reserva)
def substituir_reserva(reserva_id: int, reserva: ReservaCreate):
    try:
        reserva_atualizada = reserva_service.substituir_reserva(reserva_id, reserva)
    except ConflitoReserva as erro:
        raise HTTPException(status_code=409, detail=str(erro)) from erro

    if reserva_atualizada is None:
        raise HTTPException(status_code=404, detail="Reserva nao encontrada")
    return reserva_atualizada


@router.patch("/{reserva_id}", response_model=Reserva)
def atualizar_reserva(reserva_id: int, reserva: ReservaUpdate):
    try:
        reserva_atualizada = reserva_service.atualizar_reserva(reserva_id, reserva)
    except ConflitoReserva as erro:
        raise HTTPException(status_code=409, detail=str(erro)) from erro

    if reserva_atualizada is None:
        raise HTTPException(status_code=404, detail="Reserva nao encontrada")
    return reserva_atualizada


@router.delete("/{reserva_id}", status_code=204)
def cancelar_reserva(reserva_id: int):
    reserva_cancelada = reserva_service.cancelar_reserva(reserva_id)
    if reserva_cancelada is None:
        raise HTTPException(status_code=404, detail="Reserva nao encontrada")
