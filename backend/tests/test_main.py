import pytest

from app.api.routes.status import verificar_status


def test_verificar_status_retorna_ok():
    assert verificar_status() == {"status": "ok"}


def test_get_na_raiz_retorna_200(cliente):
    resposta = cliente.get("/")

    assert resposta.status_code == 200
    assert resposta.json() == {"status": "ok"}


def test_api_tem_o_titulo_do_sistema(cliente):
    resposta = cliente.get("/openapi.json")

    assert resposta.json()["info"]["title"] == "Sistema de Reserva de Armários"


@pytest.mark.parametrize("metodo", ["post", "put", "patch", "delete"])
def test_raiz_nao_aceita_outros_metodos(cliente, metodo):
    resposta = getattr(cliente, metodo)("/")

    assert resposta.status_code == 405


@pytest.mark.parametrize("caminho", ["/armario-inexistente", "/qualquer/coisa"])
def test_caminho_que_nao_existe_retorna_404(cliente, caminho):
    resposta = cliente.get(caminho)

    assert resposta.status_code == 404
