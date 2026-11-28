import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { ReservaForm } from "../../src/components/ReservaForm";

function renderizar(props = {}) {
  const onSalvar = vi.fn(() => null);
  render(
    <ReservaForm
      inicial={{ numero_armario: 12 }}
      textoSalvar="Confirmar reserva"
      onSalvar={onSalvar}
      onCancelar={vi.fn()}
      {...props}
    />,
  );
  return onSalvar;
}

it("mostra os erros e não salva com o formulário vazio", async () => {
  const user = userEvent.setup();
  const onSalvar = renderizar();

  await user.click(screen.getByRole("button", { name: "Confirmar reserva" }));

  expect(screen.getByText("Informe o nome completo.")).toBeInTheDocument();
  expect(screen.getByLabelText("Matrícula")).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  expect(onSalvar).not.toHaveBeenCalled();
});

it("tira o erro do campo assim que ele é corrigido", async () => {
  const user = userEvent.setup();
  renderizar();

  await user.click(screen.getByRole("button", { name: "Confirmar reserva" }));
  await user.type(screen.getByLabelText("Nome completo"), "Matheus");

  expect(
    screen.queryByText("Informe o nome completo."),
  ).not.toBeInTheDocument();
  expect(screen.getByText("Informe a matrícula.")).toBeInTheDocument();
});

it("envia os dados com o número do armário", async () => {
  const user = userEvent.setup();
  const onSalvar = renderizar();

  await user.type(screen.getByLabelText("Nome completo"), "Matheus");
  await user.type(screen.getByLabelText("Matrícula"), "1234");
  await user.type(screen.getByLabelText("O que você vai guardar"), "Livros");
  await user.click(screen.getByRole("button", { name: "Confirmar reserva" }));

  expect(onSalvar).toHaveBeenCalledExactlyOnceWith({
    numero_armario: 12,
    nome: "Matheus",
    matricula: 1234,
    descricao: "Livros",
  });
});

it("mostra o erro devolvido ao salvar", async () => {
  const user = userEvent.setup();
  renderizar({
    inicial: {
      numero_armario: 12,
      nome: "Matheus",
      matricula: 1234,
      descricao: "Livros",
    },
    onSalvar: () => "Essa matrícula já tem uma reserva.",
  });

  await user.click(screen.getByRole("button", { name: "Confirmar reserva" }));

  expect(screen.getByRole("alert")).toHaveTextContent(
    "Essa matrícula já tem uma reserva.",
  );
});
