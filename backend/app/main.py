from fastapi import FastAPI

from app.api.routes.armarios import router as armarios_router
from app.api.routes.reservas import router as reservas_router
from app.api.routes.status import router as status_router

app = FastAPI(title="Sistema de Reserva de Armários")

app.include_router(status_router)
app.include_router(armarios_router)
app.include_router(reservas_router)
