from app.api.routes.status import verificar_status


def test_verificar_status_retorna_ok():
    assert verificar_status() == {"status": "ok"}
