import { describe, expect, it } from "vitest";
import { validarMatricula, validarReserva } from "../../src/validation";

const dadosValidos = {
  nome: "Matheus",
  matricula: "1234",
  descricao: "Notebook e livros",
};

describe("validarReserva", () => {
  it("aceita dados válidos e tira os espaços das pontas", () => {
    const { erros, valores } = validarReserva({
      nome: "  Matheus  ",
      matricula: " 1234 ",
      descricao: "  Notebook  ",
    });

    expect(erros).toEqual({});
    expect(valores).toEqual({
      nome: "Matheus",
      matricula: 1234,
      descricao: "Notebook",
    });
  });

  it("exige nome, matrícula e descrição", () => {
    const { erros } = validarReserva({
      nome: " ",
      matricula: "",
      descricao: "",
    });

    expect(erros.nome).toBe("Informe o nome completo.");
    expect(erros.matricula).toBe("Informe a matrícula.");
    expect(erros.descricao).toBe("Conte o que você vai guardar no armário.");
  });

  it("limita o tamanho do nome e da descrição", () => {
    const { erros } = validarReserva({
      ...dadosValidos,
      nome: "a".repeat(101),
      descricao: "a".repeat(201),
    });

    expect(erros.nome).toBe("O nome pode ter no máximo 100 caracteres.");
    expect(erros.descricao).toBe(
      "A descrição pode ter no máximo 200 caracteres.",
    );
  });
});

describe("validarMatricula", () => {
  it.each(["0", "10000", "12a", "-5", "1.5"])("recusa %j", (valor) => {
    expect(validarMatricula(valor).erro).toBe(
      "A matrícula deve ser um número de 1 a 9999.",
    );
  });

  it.each([
    ["1", 1],
    ["9999", 9999],
  ])("aceita %j", (valor, esperado) => {
    expect(validarMatricula(valor)).toEqual({ erro: null, valor: esperado });
  });
});
