from typing import Literal

from fastapi import APIRouter

from app.schemas.armario import Armario
from app.services import armario as armario_service

router = APIRouter(prefix="/armarios", tags=["Armarios"])


@router.get("", response_model=list[Armario])
def listar_armarios(status: Literal["disponivel", "reservado"] | None = None):
    return armario_service.listar_armarios(status)
