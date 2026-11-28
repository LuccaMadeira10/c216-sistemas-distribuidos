export const TOTAL_ARMARIOS = 100;

export function montarArmarios(reservas) {
  const ocupados = new Set(reservas.map((reserva) => reserva.numero_armario));

  return Array.from({ length: TOTAL_ARMARIOS }, (_, indice) => ({
    numero: indice + 1,
    reservado: ocupados.has(indice + 1),
  }));
}

export function procurarConflito(reservas, dados, reservaId = null) {
  const outras = reservas.filter((reserva) => reserva.id !== reservaId);

  if (
    outras.some((reserva) => reserva.numero_armario === dados.numero_armario)
  ) {
    return "Esse armário já está reservado.";
  }
  if (outras.some((reserva) => reserva.matricula === dados.matricula)) {
    return "Essa matrícula já tem uma reserva.";
  }
  return null;
}

export function formatarData(data) {
  return new Date(data).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}
