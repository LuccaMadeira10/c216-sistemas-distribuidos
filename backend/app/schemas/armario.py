from pydantic import BaseModel

TOTAL_ARMARIOS = 100


class Armario(BaseModel):
    numero: int
    reservado: bool
