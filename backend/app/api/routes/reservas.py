from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Path
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.schemas.reserva import Reserva, ReservaCreate, ReservaUpdate
from app.services import reserva as reserva_service
from app.services.reserva import ConflitoReserva

router = APIRouter(prefix="/reservas", tags=["Reservas"])

Banco = Annotated[Session, Depends(get_db)]
# maior numero que cabe numa coluna integer do postgres
ReservaId = Annotated[int, Path(ge=1, le=2_147_483_647)]
Matricula = Annotated[int, Path(ge=1, le=9999)]


@router.get("", response_model=list[Reserva])
def listar_reservas(db: Banco):
    return reserva_service.listar_reservas(db)


@router.get("/matricula/{matricula}", response_model=Reserva)
def buscar_por_matricula(matricula: Matricula, db: Banco):
    reserva = reserva_service.buscar_por_matricula(db, matricula)
    if reserva is None:
        raise HTTPException(status_code=404, detail="Matricula sem reserva")
    return reserva


@router.get("/{reserva_id}", response_model=Reserva)
def buscar_reserva(reserva_id: ReservaId, db: Banco):
    reserva = reserva_service.buscar_reserva(db, reserva_id)
    if reserva is None:
        raise HTTPException(status_code=404, detail="Reserva nao encontrada")
    return reserva


@router.post("", response_model=Reserva, status_code=201)
def criar_reserva(reserva: ReservaCreate, db: Banco):
    try:
        return reserva_service.criar_reserva(db, reserva)
    except ConflitoReserva as erro:
        raise HTTPException(status_code=409, detail=str(erro)) from erro


@router.put("/{reserva_id}", response_model=Reserva)
def substituir_reserva(reserva_id: ReservaId, reserva: ReservaCreate, db: Banco):
    try:
        reserva_atualizada = reserva_service.substituir_reserva(db, reserva_id, reserva)
    except ConflitoReserva as erro:
        raise HTTPException(status_code=409, detail=str(erro)) from erro

    if reserva_atualizada is None:
        raise HTTPException(status_code=404, detail="Reserva nao encontrada")
    return reserva_atualizada


@router.patch("/{reserva_id}", response_model=Reserva)
def atualizar_reserva(reserva_id: ReservaId, reserva: ReservaUpdate, db: Banco):
    try:
        reserva_atualizada = reserva_service.atualizar_reserva(db, reserva_id, reserva)
    except ConflitoReserva as erro:
        raise HTTPException(status_code=409, detail=str(erro)) from erro

    if reserva_atualizada is None:
        raise HTTPException(status_code=404, detail="Reserva nao encontrada")
    return reserva_atualizada


@router.delete("/{reserva_id}", status_code=204)
def cancelar_reserva(reserva_id: ReservaId, db: Banco):
    reserva_cancelada = reserva_service.cancelar_reserva(db, reserva_id)
    if reserva_cancelada is None:
        raise HTTPException(status_code=404, detail="Reserva nao encontrada")
