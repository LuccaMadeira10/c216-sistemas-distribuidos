import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import App from "../../src/App";

function resposta(status, corpo) {
  return { ok: status < 400, status, json: async () => corpo };
}

function criarApiFalsa(reservasIniciais = []) {
  const reservas = [...reservasIniciais];
  let proximoId = reservas.length + 1;

  return vi.fn(async (url, opcoes = {}) => {
    const caminho = new URL(url).pathname;
    const metodo = opcoes.method ?? "GET";
    const corpo = opcoes.body ? JSON.parse(opcoes.body) : null;

    if (caminho === "/armarios") {
      const ocupados = reservas.map((reserva) => reserva.numero_armario);
      return resposta(
        200,
        Array.from({ length: 100 }, (_, i) => ({
          numero: i + 1,
          reservado: ocupados.includes(i + 1),
        })),
      );
    }

    if (caminho === "/reservas" && metodo === "POST") {
      if (reservas.some((reserva) => reserva.matricula === corpo.matricula)) {
        return resposta(409, { detail: "Essa matrícula já tem uma reserva" });
      }
      const nova = {
        ...corpo,
        id: proximoId++,
        criada_em: "2026-11-28T13:00:00Z",
      };
      reservas.push(nova);
      return resposta(201, nova);
    }

    const matricula = caminho.match(/^\/reservas\/matricula\/(\d+)$/);
    if (matricula) {
      const achada = reservas.find(
        (reserva) => reserva.matricula === Number(matricula[1]),
      );
      return achada
        ? resposta(200, achada)
        : resposta(404, { detail: "Matrícula sem reserva" });
    }

    const id = Number(caminho.split("/").pop());
    const indice = reservas.findIndex((reserva) => reserva.id === id);
    if (metodo === "PUT") {
      reservas[indice] = { ...reservas[indice], ...corpo };
      return resposta(200, reservas[indice]);
    }
    if (metodo === "DELETE") {
      reservas.splice(indice, 1);
      return resposta(204);
    }

    return resposta(404, { detail: "Rota não encontrada" });
  });
}

const reservaDoBruno = {
  id: 1,
  numero_armario: 30,
  nome: "Bruno Lima",
  matricula: 4321,
  descricao: "Mochila",
  criada_em: "2026-11-28T12:00:00Z",
};

async function abrirArmarios(user) {
  await user.click(screen.getByRole("button", { name: "Ver armários" }));
  await screen.findByRole("button", { name: "Armário 1, disponível" });
}

async function reservar(user, numero, { nome, matricula, descricao }) {
  await user.click(
    screen.getByRole("button", { name: `Armário ${numero}, disponível` }),
  );
  const janela = screen.getByRole("dialog", { name: "Realizar reserva" });
  await user.type(within(janela).getByLabelText("Nome completo"), nome);
  await user.type(within(janela).getByLabelText("Matrícula"), matricula);
  await user.type(
    within(janela).getByLabelText("O que você vai guardar"),
    descricao,
  );
  await user.click(
    within(janela).getByRole("button", { name: "Confirmar reserva" }),
  );
}

beforeEach(() => {
  vi.stubGlobal("fetch", criarApiFalsa([reservaDoBruno]));
});

it("mostra os armários que vêm da API", async () => {
  const user = userEvent.setup();
  render(<App />);

  await abrirArmarios(user);

  expect(
    screen.getByRole("button", { name: "Armário 30, reservado" }),
  ).toBeDisabled();
  expect(
    screen.getByText("Reservados", { selector: "dt" }).nextSibling,
  ).toHaveTextContent("1");
});

it("reserva um armário e atualiza a grade com a resposta da API", async () => {
  const user = userEvent.setup();
  render(<App />);
  await abrirArmarios(user);

  await reservar(user, 12, {
    nome: "Matheus",
    matricula: "1234",
    descricao: "Notebook",
  });

  expect(
    await screen.findByRole("button", { name: "Armário 12, reservado" }),
  ).toBeDisabled();
  expect(screen.getByText("Armário 12 reservado.")).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledWith(
    expect.stringMatching(/\/reservas$/),
    expect.objectContaining({
      method: "POST",
      body: JSON.stringify({
        nome: "Matheus",
        matricula: 1234,
        descricao: "Notebook",
        numero_armario: 12,
      }),
    }),
  );
});

it("mostra o conflito da API e mantém o pop-up aberto", async () => {
  const user = userEvent.setup();
  render(<App />);
  await abrirArmarios(user);

  await reservar(user, 12, {
    nome: "Outra pessoa",
    matricula: "4321",
    descricao: "Livros",
  });

  const janela = screen.getByRole("dialog", { name: "Realizar reserva" });
  expect(await within(janela).findByRole("alert")).toHaveTextContent(
    "Essa matrícula já tem uma reserva",
  );
  expect(within(janela).getByLabelText("Nome completo")).toHaveValue(
    "Outra pessoa",
  );
});

it("avisa quando não consegue falar com a API", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockRejectedValue(new TypeError("Failed to fetch")),
  );
  const user = userEvent.setup();
  render(<App />);

  await user.click(screen.getByRole("button", { name: "Ver armários" }));

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Não foi possível conectar à API.",
  );
});

it("busca a reserva pela matrícula, troca o armário e cancela", async () => {
  const user = userEvent.setup();
  render(<App />);

  await user.click(screen.getByRole("button", { name: "Minha reserva" }));
  await user.type(screen.getByLabelText("Matrícula"), "4321");
  await user.click(screen.getByRole("button", { name: "Buscar" }));
  expect(
    await screen.findByRole("heading", { name: "Armário 30" }),
  ).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Editar" }));
  await user.selectOptions(screen.getByLabelText("Armário"), "45");
  await user.click(screen.getByRole("button", { name: "Salvar alterações" }));
  expect(
    await screen.findByRole("heading", { name: "Armário 45" }),
  ).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Cancelar reserva" }));
  await user.click(
    screen.getByRole("button", { name: "Confirmar cancelamento" }),
  );
  expect(
    await screen.findByText("Nenhuma reserva para essa matrícula."),
  ).toBeInTheDocument();
});

it("avisa quando a matrícula não tem reserva", async () => {
  const user = userEvent.setup();
  render(<App />);

  await user.click(screen.getByRole("button", { name: "Minha reserva" }));
  await user.type(screen.getByLabelText("Matrícula"), "1111");
  await user.click(screen.getByRole("button", { name: "Buscar" }));

  expect(
    await screen.findByText("Nenhuma reserva para essa matrícula."),
  ).toBeInTheDocument();
});
