import { comJson, request } from "./api";

export function criarReserva(dados) {
  return request(
    "/reservas",
    comJson("POST", dados),
    "Não foi possível fazer a reserva.",
  );
}

export async function buscarPorMatricula(matricula) {
  try {
    return await request(
      `/reservas/matricula/${matricula}`,
      undefined,
      "Erro ao buscar a reserva.",
    );
  } catch (erro) {
    if (erro.status === 404) return null;
    throw erro;
  }
}

export function editarReserva(id, dados) {
  return request(
    `/reservas/${id}`,
    comJson("PUT", dados),
    "Não foi possível salvar as alterações.",
  );
}

export function cancelarReserva(id) {
  return request(
    `/reservas/${id}`,
    { method: "DELETE" },
    "Não foi possível cancelar a reserva.",
  );
}
