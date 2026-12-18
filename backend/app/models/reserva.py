from datetime import datetime

from sqlalchemy import DateTime, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base


class Reserva(Base):
    __tablename__ = "reservas"

    id: Mapped[int] = mapped_column(primary_key=True)
    numero_armario: Mapped[int] = mapped_column(unique=True)
    nome: Mapped[str] = mapped_column(String(100))
    matricula: Mapped[int] = mapped_column(unique=True)
    descricao: Mapped[str] = mapped_column(String(200))
    criada_em: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
