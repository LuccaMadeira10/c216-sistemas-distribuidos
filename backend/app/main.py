from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.armarios import router as armarios_router
from app.api.routes.reservas import router as reservas_router
from app.api.routes.status import router as status_router
from app.core.config import CORS_ORIGINS

app = FastAPI(title="Sistema de Reserva de Armários")

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Content-Type"],
)

app.include_router(status_router)
app.include_router(armarios_router)
app.include_router(reservas_router)
