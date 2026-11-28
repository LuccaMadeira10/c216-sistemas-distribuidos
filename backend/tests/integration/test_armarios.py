def test_lista_os_100_armarios(cliente):
    resposta = cliente.get("/armarios")

    assert resposta.status_code == 200
    assert len(resposta.json()) == 100


def test_filtro_mostra_armario_reservado(cliente, reserva_criada):
    reservados = cliente.get("/armarios", params={"status": "reservado"}).json()
    disponiveis = cliente.get("/armarios", params={"status": "disponivel"}).json()

    assert reservados == [{"numero": 12, "reservado": True}]
    assert len(disponiveis) == 99


def test_filtro_invalido_retorna_422(cliente):
    resposta = cliente.get("/armarios", params={"status": "quebrado"})

    assert resposta.status_code == 422
