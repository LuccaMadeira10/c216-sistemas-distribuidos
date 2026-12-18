import { request } from "./api";

export function listarArmarios() {
  return request("/armarios", undefined, "Erro ao carregar os armários.");
}
