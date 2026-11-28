from typing import Annotated, Literal

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.schemas.armario import Armario
from app.services import armario as armario_service

router = APIRouter(prefix="/armarios", tags=["Armarios"])


@router.get("", response_model=list[Armario])
def listar_armarios(
    db: Annotated[Session, Depends(get_db)],
    status: Literal["disponivel", "reservado"] | None = None,
):
    return armario_service.listar_armarios(db, status)
