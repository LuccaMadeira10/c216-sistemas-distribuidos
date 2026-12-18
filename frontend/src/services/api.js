export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8001";

export async function request(caminho, opcoes, mensagemPadrao) {
  let resposta;
  try {
    resposta = await fetch(`${API_URL}${caminho}`, opcoes);
  } catch {
    throw new Error("Não foi possível conectar à API.");
  }

  if (!resposta.ok) {
    const dados = await resposta.json().catch(() => null);
    const erro = new Error(
      typeof dados?.detail === "string" ? dados.detail : mensagemPadrao,
    );
    erro.status = resposta.status;
    throw erro;
  }

  if (resposta.status === 204) return null;
  return resposta.json();
}

export function comJson(metodo, dados) {
  return {
    method: metodo,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados),
  };
}
