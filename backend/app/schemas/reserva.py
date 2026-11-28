from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.schemas.armario import TOTAL_ARMARIOS


class ReservaCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    numero_armario: int = Field(ge=1, le=TOTAL_ARMARIOS)
    nome: str = Field(min_length=1, max_length=100)
    matricula: int = Field(ge=1, le=9999)
    descricao: str = Field(min_length=1, max_length=200)


class ReservaUpdate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    numero_armario: int | None = Field(default=None, ge=1, le=TOTAL_ARMARIOS)
    nome: str | None = Field(default=None, min_length=1, max_length=100)
    matricula: int | None = Field(default=None, ge=1, le=9999)
    descricao: str | None = Field(default=None, min_length=1, max_length=200)

    @field_validator("numero_armario", "nome", "matricula", "descricao")
    @classmethod
    def validar_nulo(cls, valor):
        # no PATCH da pra nao mandar o campo, mas mandar null nao pode
        if valor is None:
            raise ValueError("O campo nao pode ser nulo")
        return valor


class Reserva(ReservaCreate):
    model_config = ConfigDict(from_attributes=True)

    id: int
    criada_em: datetime
