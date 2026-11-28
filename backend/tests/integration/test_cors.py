import pytest


def preflight(cliente, origem, metodo):
    return cliente.options(
        "/reservas/1",
        headers={
            "Origin": origem,
            "Access-Control-Request-Method": metodo,
            "Access-Control-Request-Headers": "Content-Type",
        },
    )


@pytest.mark.parametrize("origem", ["http://localhost:5173", "http://127.0.0.1:5173"])
@pytest.mark.parametrize("metodo", ["PUT", "DELETE"])
def test_frontend_pode_editar_e_cancelar(cliente, origem, metodo):
    resposta = preflight(cliente, origem, metodo)

    assert resposta.status_code == 200
    assert resposta.headers["access-control-allow-origin"] == origem
    assert metodo in resposta.headers["access-control-allow-methods"]


def test_site_desconhecido_e_bloqueado(cliente):
    resposta = preflight(cliente, "http://site-estranho.com", "DELETE")

    assert resposta.status_code == 400
    assert "access-control-allow-origin" not in resposta.headers


def test_resposta_normal_libera_a_origem_do_frontend(cliente):
    resposta = cliente.get("/armarios", headers={"Origin": "http://localhost:5173"})

    assert resposta.headers["access-control-allow-origin"] == "http://localhost:5173"
