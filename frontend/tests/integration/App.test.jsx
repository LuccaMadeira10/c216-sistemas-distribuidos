import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import App from "../../src/App";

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

it("reserva um armário e atualiza o resumo e a grade", async () => {
  const user = userEvent.setup();
  render(<App />);

  await user.click(screen.getByRole("button", { name: "Ver armários" }));
  await reservar(user, 12, {
    nome: "Matheus",
    matricula: "1234",
    descricao: "Notebook",
  });

  expect(screen.getByRole("status")).toHaveTextContent("Armário 12 reservado.");
  expect(
    screen.getByRole("button", { name: "Armário 12, reservado" }),
  ).toBeDisabled();
  expect(
    screen.getByText("Reservados", { selector: "dt" }).nextSibling,
  ).toHaveTextContent("1");
});

it("não deixa a mesma matrícula reservar dois armários", async () => {
  const user = userEvent.setup();
  render(<App />);

  await user.click(screen.getByRole("button", { name: "Ver armários" }));
  await reservar(user, 1, {
    nome: "Ana",
    matricula: "1234",
    descricao: "Livros",
  });
  await reservar(user, 2, {
    nome: "Ana",
    matricula: "1234",
    descricao: "Livros",
  });

  expect(screen.getByRole("alert")).toHaveTextContent(
    "Essa matrícula já tem uma reserva.",
  );
  expect(screen.getByRole("dialog")).toBeInTheDocument();
});

it("encontra a reserva pela matrícula, troca o armário e cancela", async () => {
  const user = userEvent.setup();
  render(<App />);

  await user.click(screen.getByRole("button", { name: "Ver armários" }));
  await reservar(user, 12, {
    nome: "Matheus",
    matricula: "1234",
    descricao: "Notebook",
  });

  await user.click(screen.getByRole("button", { name: "Minha reserva" }));
  await user.type(screen.getByLabelText("Matrícula"), "1234");
  await user.click(screen.getByRole("button", { name: "Buscar" }));
  expect(
    screen.getByRole("heading", { name: "Armário 12" }),
  ).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Editar" }));
  await user.selectOptions(screen.getByLabelText("Armário"), "30");
  await user.click(screen.getByRole("button", { name: "Salvar alterações" }));
  expect(
    screen.getByRole("heading", { name: "Armário 30" }),
  ).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Cancelar reserva" }));
  await user.click(
    screen.getByRole("button", { name: "Confirmar cancelamento" }),
  );
  expect(
    screen.getByText("Nenhuma reserva para essa matrícula."),
  ).toBeInTheDocument();
});
