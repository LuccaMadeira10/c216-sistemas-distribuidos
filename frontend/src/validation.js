export const NOME_MAX = 100;
export const DESCRICAO_MAX = 200;

export function validarMatricula(valor) {
  const texto = String(valor).trim();
  const numero = Number(texto);

  if (!texto) {
    return { erro: "Informe a matrícula.", valor: null };
  }
  if (!/^\d+$/.test(texto) || numero < 1 || numero > 9999) {
    return { erro: "A matrícula deve ser um número de 1 a 9999.", valor: null };
  }
  return { erro: null, valor: numero };
}

export function validarReserva({ nome, matricula, descricao }) {
  const erros = {};
  const nomeLimpo = nome.trim();
  const descricaoLimpa = descricao.trim();
  const resultadoMatricula = validarMatricula(matricula);

  if (!nomeLimpo) {
    erros.nome = "Informe o nome completo.";
  } else if (nomeLimpo.length > NOME_MAX) {
    erros.nome = `O nome pode ter no máximo ${NOME_MAX} caracteres.`;
  }

  if (resultadoMatricula.erro) {
    erros.matricula = resultadoMatricula.erro;
  }

  if (!descricaoLimpa) {
    erros.descricao = "Conte o que você vai guardar no armário.";
  } else if (descricaoLimpa.length > DESCRICAO_MAX) {
    erros.descricao = `A descrição pode ter no máximo ${DESCRICAO_MAX} caracteres.`;
  }

  return {
    erros,
    valores: {
      nome: nomeLimpo,
      matricula: resultadoMatricula.valor,
      descricao: descricaoLimpa,
    },
  };
}
