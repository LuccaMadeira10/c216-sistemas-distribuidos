from fastapi import FastAPI

app = FastAPI(title="Sistema de Reserva de Armários")


@app.get("/")
def verificar_status():
    return {"status": "ok"}
