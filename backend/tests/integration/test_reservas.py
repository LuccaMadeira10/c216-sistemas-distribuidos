from datetime import datetime

import pytest
from sqlalchemy.orm import Session

from app.models.reserva import Reserva


@pytest.fixture
def dados_outra_reserva():
    return {
        "numero_armario": 30,
        "nome": "Bruno Lima",
        "matricula": 4321,
        "descricao": "Mochila",
    }


def test_reserva_fica_salva_no_banco(cliente, banco_teste, dados_reserva):
    resposta = cliente.post("/reservas", json=dados_reserva)
    assert resposta.status_code == 201

    with Session(banco_teste) as outra_sessao:
        reserva = outra_sessao.get(Reserva, resposta.json()["id"])
        assert reserva.nome == "Ana Souza"
        assert reserva.numero_armario == 12
        assert reserva.criada_em is not None


def test_id_nao_e_reaproveitado_depois_de_cancelar(
    cliente, reserva_criada, dados_reserva
):
    cliente.delete(f"/reservas/{reserva_criada['id']}")

    nova_reserva = cliente.post("/reservas", json=dados_reserva).json()

    assert nova_reserva["id"] > reserva_criada["id"]
    assert cliente.get(f"/reservas/{reserva_criada['id']}").status_code == 404


def test_criada_em_vem_com_fuso_horario(reserva_criada):
    criada_em = datetime.fromisoformat(reserva_criada["criada_em"])

    assert criada_em.tzinfo is not None


def test_criar_reserva_retorna_201(cliente, dados_reserva):
    resposta = cliente.post("/reservas", json=dados_reserva)

    assert resposta.status_code == 201
    corpo = resposta.json()
    assert corpo["id"] == 1
    assert "criada_em" in corpo
    assert {campo: corpo[campo] for campo in dados_reserva} == dados_reserva


def test_listar_e_buscar_reserva(cliente, reserva_criada):
    assert cliente.get("/reservas").json() == [reserva_criada]
    assert cliente.get("/reservas/1").json() == reserva_criada


def test_buscar_reserva_pela_matricula(cliente, reserva_criada):
    resposta = cliente.get("/reservas/matricula/1234")

    assert resposta.status_code == 200
    assert resposta.json() == reserva_criada


def test_matricula_sem_reserva_retorna_404(cliente):
    resposta = cliente.get("/reservas/matricula/1234")

    assert resposta.status_code == 404


def test_armario_ocupado_retorna_409(cliente, reserva_criada, dados_outra_reserva):
    dados_outra_reserva["numero_armario"] = 12

    resposta = cliente.post("/reservas", json=dados_outra_reserva)

    assert resposta.status_code == 409
    assert resposta.json() == {"detail": "Esse armario ja esta reservado"}


def test_matricula_com_reserva_retorna_409(cliente, reserva_criada, dados_reserva):
    resposta = cliente.post("/reservas", json={**dados_reserva, "numero_armario": 30})

    assert resposta.status_code == 409
    assert resposta.json() == {"detail": "Essa matricula ja tem uma reserva"}


@pytest.mark.parametrize(
    "campo, valor",
    [
        ("nome", ""),
        ("nome", "   "),
        ("descricao", ""),
        ("matricula", 0),
        ("matricula", 10000),
        ("numero_armario", 0),
        ("numero_armario", 101),
    ],
)
def test_dados_invalidos_retornam_422(cliente, dados_reserva, campo, valor):
    resposta = cliente.post("/reservas", json={**dados_reserva, campo: valor})

    assert resposta.status_code == 422
    assert cliente.get("/reservas").json() == []


@pytest.mark.parametrize("campo", ["numero_armario", "nome", "matricula", "descricao"])
def test_campo_obrigatorio_faltando_retorna_422(cliente, dados_reserva, campo):
    dados_reserva.pop(campo)

    resposta = cliente.post("/reservas", json=dados_reserva)

    assert resposta.status_code == 422


def test_put_corrige_tudo_e_mantem_a_data(cliente, reserva_criada):
    novos_dados = {
        "numero_armario": 40,
        "nome": "Ana Souza Lima",
        "matricula": 1235,
        "descricao": "Livros",
    }

    resposta = cliente.put("/reservas/1", json=novos_dados)

    assert resposta.status_code == 200
    assert resposta.json() == {
        "id": 1,
        **novos_dados,
        "criada_em": reserva_criada["criada_em"],
    }


def test_patch_corrige_so_o_nome(cliente, reserva_criada):
    resposta = cliente.patch("/reservas/1", json={"nome": "Ana Souza Lima"})

    assert resposta.status_code == 200
    assert resposta.json() == {**reserva_criada, "nome": "Ana Souza Lima"}


def test_patch_troca_de_armario_e_libera_o_antigo(cliente, reserva_criada):
    resposta = cliente.patch("/reservas/1", json={"numero_armario": 30})

    assert resposta.status_code == 200
    reservados = cliente.get("/armarios", params={"status": "reservado"}).json()
    assert reservados == [{"numero": 30, "reservado": True}]


def test_patch_com_campo_nulo_retorna_422(cliente, reserva_criada):
    resposta = cliente.patch("/reservas/1", json={"descricao": None})

    assert resposta.status_code == 422
    assert cliente.get("/reservas/1").json() == reserva_criada


@pytest.mark.parametrize("metodo", ["PUT", "PATCH"])
def test_editar_para_armario_de_outra_pessoa_retorna_409(
    cliente, reserva_criada, dados_reserva, dados_outra_reserva, metodo
):
    cliente.post("/reservas", json=dados_outra_reserva)

    resposta = cliente.request(
        metodo, "/reservas/1", json={**dados_reserva, "numero_armario": 30}
    )

    assert resposta.status_code == 409
    assert cliente.get("/reservas/1").json() == reserva_criada


def test_cancelar_libera_armario_e_matricula(cliente, reserva_criada, dados_reserva):
    resposta = cliente.delete("/reservas/1")

    assert resposta.status_code == 204
    assert resposta.content == b""
    assert cliente.get("/armarios", params={"status": "reservado"}).json() == []
    assert cliente.post("/reservas", json=dados_reserva).status_code == 201


@pytest.mark.parametrize("metodo", ["GET", "PUT", "PATCH", "DELETE"])
def test_reserva_inexistente_retorna_404(cliente, dados_reserva, metodo):
    resposta = cliente.request(metodo, "/reservas/999", json=dados_reserva)

    assert resposta.status_code == 404
    assert resposta.json() == {"detail": "Reserva nao encontrada"}


@pytest.mark.parametrize("metodo", ["GET", "PUT", "PATCH", "DELETE"])
@pytest.mark.parametrize("reserva_id", [0, 99999999999])
def test_id_fora_do_limite_retorna_422(cliente, dados_reserva, metodo, reserva_id):
    resposta = cliente.request(metodo, f"/reservas/{reserva_id}", json=dados_reserva)

    assert resposta.status_code == 422


@pytest.mark.parametrize("matricula", [0, 10000, 99999999999])
def test_buscar_matricula_fora_do_limite_retorna_422(cliente, matricula):
    resposta = cliente.get(f"/reservas/matricula/{matricula}")

    assert resposta.status_code == 422
