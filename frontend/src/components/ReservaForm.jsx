import { useState } from "react";
import { validarReserva } from "../validation";

const CAMPO =
  "w-full rounded-xl border border-stone-300 px-3 py-2.5 text-stone-900 outline-none transition-colors placeholder:text-stone-400 focus:border-emerald-700 focus:ring-4 focus:ring-emerald-100 aria-invalid:border-red-400 aria-invalid:bg-red-50/40";

function Erro({ id, texto }) {
  if (!texto) return null;
  return (
    <p id={id} className="mt-1 text-sm text-red-700">
      {texto}
    </p>
  );
}

export function ReservaForm({
  inicial,
  opcoesArmario,
  textoSalvar,
  onSalvar,
  onCancelar,
}) {
  const [numeroArmario, setNumeroArmario] = useState(inicial.numero_armario);
  const [nome, setNome] = useState(inicial.nome ?? "");
  const [matricula, setMatricula] = useState(String(inicial.matricula ?? ""));
  const [descricao, setDescricao] = useState(inicial.descricao ?? "");
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState(null);
  const [salvando, setSalvando] = useState(false);

  function alterar(campo, setValor) {
    return (evento) => {
      setValor(evento.target.value);
      setErros((atuais) => ({ ...atuais, [campo]: undefined }));
    };
  }

  async function enviar(evento) {
    evento.preventDefault();
    if (salvando) return;
    setErroGeral(null);
    const resultado = validarReserva({ nome, matricula, descricao });
    setErros(resultado.erros);
    if (Object.keys(resultado.erros).length > 0) return;

    setSalvando(true);
    try {
      await onSalvar({
        ...resultado.valores,
        numero_armario: Number(numeroArmario),
      });
    } catch (erro) {
      setErroGeral(erro.message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <form onSubmit={enviar} noValidate className="space-y-4">
      {opcoesArmario ? (
        <div>
          <label htmlFor="reserva-armario" className="text-sm font-medium">
            Armário
          </label>
          <select
            id="reserva-armario"
            value={numeroArmario}
            onChange={(evento) => setNumeroArmario(evento.target.value)}
            className={`${CAMPO} mt-1`}
          >
            {opcoesArmario.map((numero) => (
              <option key={numero} value={numero}>
                Armário {numero}
              </option>
            ))}
          </select>
        </div>
      ) : (
        <p className="rounded-xl bg-emerald-50 px-3 py-2 text-emerald-900">
          Armário <strong>{numeroArmario}</strong>
        </p>
      )}

      <div>
        <label htmlFor="reserva-nome" className="text-sm font-medium">
          Nome completo
        </label>
        <input
          id="reserva-nome"
          value={nome}
          onChange={alterar("nome", setNome)}
          aria-invalid={erros.nome ? "true" : "false"}
          aria-describedby={erros.nome ? "erro-nome" : undefined}
          placeholder="Seu nome completo"
          className={`${CAMPO} mt-1`}
        />
        <Erro id="erro-nome" texto={erros.nome} />
      </div>

      <div>
        <label htmlFor="reserva-matricula" className="text-sm font-medium">
          Matrícula
        </label>
        <input
          id="reserva-matricula"
          inputMode="numeric"
          value={matricula}
          onChange={alterar("matricula", setMatricula)}
          aria-invalid={erros.matricula ? "true" : "false"}
          aria-describedby={erros.matricula ? "erro-matricula" : undefined}
          placeholder="XXXX"
          className={`${CAMPO} mt-1`}
        />
        <Erro id="erro-matricula" texto={erros.matricula} />
      </div>

      <div>
        <label htmlFor="reserva-descricao" className="text-sm font-medium">
          O que você vai guardar
        </label>
        <textarea
          id="reserva-descricao"
          rows={3}
          value={descricao}
          onChange={alterar("descricao", setDescricao)}
          aria-invalid={erros.descricao ? "true" : "false"}
          aria-describedby={erros.descricao ? "erro-descricao" : undefined}
          placeholder="Descrição do que você vai guardar"
          className={`${CAMPO} mt-1 resize-none`}
        />
        <Erro id="erro-descricao" texto={erros.descricao} />
      </div>

      {erroGeral && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800"
        >
          {erroGeral}
        </p>
      )}

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancelar}
          className="rounded-xl border border-stone-300 px-4 py-2.5 font-medium text-stone-700 hover:bg-stone-50"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={salvando}
          className="rounded-xl bg-emerald-800 px-4 py-2.5 font-semibold text-white hover:bg-emerald-900 disabled:cursor-wait disabled:opacity-60"
        >
          {salvando ? "Salvando..." : textoSalvar}
        </button>
      </div>
    </form>
  );
}
