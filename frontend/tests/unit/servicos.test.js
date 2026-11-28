import { beforeEach, expect, it, vi } from "vitest";
import { API_URL } from "../../src/services/api";
import { listarArmarios } from "../../src/services/armarios";
import {
  buscarPorMatricula,
  cancelarReserva,
  criarReserva,
} from "../../src/services/reservas";

function resposta(status, corpo) {
  return {
    ok: status < 400,
    status,
    json: async () => {
      if (corpo === undefined) throw new SyntaxError("sem corpo");
      return corpo;
    },
  };
}

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn());
});

it("busca os armários na API", async () => {
  const armarios = [{ numero: 1, reservado: false }];
  fetch.mockResolvedValue(resposta(200, armarios));

  await expect(listarArmarios()).resolves.toEqual(armarios);
  expect(fetch).toHaveBeenCalledWith(`${API_URL}/armarios`, undefined);
});

it("envia a reserva como JSON", async () => {
  const dados = {
    numero_armario: 12,
    nome: "Matheus",
    matricula: 1234,
    descricao: "Livros",
  };
  fetch.mockResolvedValue(resposta(201, { id: 1, ...dados }));

  await criarReserva(dados);

  expect(fetch).toHaveBeenCalledWith(`${API_URL}/reservas`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados),
  });
});

it("repassa a mensagem de conflito que vem da API", async () => {
  fetch.mockResolvedValue(
    resposta(409, { detail: "Essa matrícula já tem uma reserva" }),
  );

  await expect(criarReserva({})).rejects.toThrow(
    "Essa matrícula já tem uma reserva",
  );
});

it("usa a mensagem padrão quando o erro não vem em texto", async () => {
  fetch.mockResolvedValue(resposta(422, { detail: [{ msg: "invalido" }] }));

  await expect(criarReserva({})).rejects.toThrow(
    "Não foi possível fazer a reserva.",
  );
});

it("avisa quando a API está fora do ar", async () => {
  fetch.mockRejectedValue(new TypeError("Failed to fetch"));

  await expect(listarArmarios()).rejects.toThrow(
    "Não foi possível conectar à API.",
  );
});

it("devolve null quando a matrícula não tem reserva", async () => {
  fetch.mockResolvedValue(resposta(404, { detail: "Matrícula sem reserva" }));

  await expect(buscarPorMatricula(1234)).resolves.toBeNull();
});

it("cancela a reserva sem esperar corpo na resposta", async () => {
  fetch.mockResolvedValue(resposta(204));

  await expect(cancelarReserva(3)).resolves.toBeNull();
  expect(fetch).toHaveBeenCalledWith(`${API_URL}/reservas/3`, {
    method: "DELETE",
  });
});
