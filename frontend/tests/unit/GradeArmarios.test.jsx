import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { GradeArmarios } from "../../src/components/GradeArmarios";

const armarios = [
  { numero: 1, reservado: false },
  { numero: 2, reservado: true },
];

it("deixa clicar só no armário livre", async () => {
  const user = userEvent.setup();
  const onSelecionar = vi.fn();
  render(<GradeArmarios armarios={armarios} onSelecionar={onSelecionar} />);

  await user.click(
    screen.getByRole("button", { name: "Armário 1, disponível" }),
  );

  expect(onSelecionar).toHaveBeenCalledExactlyOnceWith(1);
  expect(
    screen.getByRole("button", { name: "Armário 2, reservado" }),
  ).toBeDisabled();
});

it("avisa quando o filtro não tem armários", () => {
  render(<GradeArmarios armarios={[]} onSelecionar={vi.fn()} />);

  expect(screen.getByText("Nenhum armário nesse filtro.")).toBeInTheDocument();
});
