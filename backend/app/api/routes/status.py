from fastapi import APIRouter

router = APIRouter(tags=["Status"])


@router.get("/")
def verificar_status():
    return {"status": "ok"}
