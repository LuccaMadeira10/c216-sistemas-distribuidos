import { useState } from "react";
import { CancelarReserva } from "../components/CancelarReserva";
import { Modal } from "../components/Modal";
import { ReservaForm } from "../components/ReservaForm";
import { buscarPorMatricula } from "../services/reservas";
import { validarMatricula } from "../validation";

function formatarData(data) {
  return new Date(data).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

export function MinhaReserva({ armarios, onEditar, onCancelar }) {
  const [busca, setBusca] = useState("");
  const [erroBusca, setErroBusca] = useState(null);
  const [buscando, setBuscando] = useState(false);
  const [buscou, setBuscou] = useState(false);
  const [reserva, setReserva] = useState(null);
  const [janela, setJanela] = useState(null);

  async function buscar(evento) {
    evento.preventDefault();
    const resultado = validarMatricula(busca);
    setErroBusca(resultado.erro);
    if (resultado.erro) return;

    setBuscando(true);
    try {
      setReserva(await buscarPorMatricula(resultado.valor));
      setBuscou(true);
    } catch (erro) {
      setErroBusca(erro.message);
    } finally {
      setBuscando(false);
    }
  }

  async function salvarEdicao(dados) {
    const atualizada = await onEditar(reserva.id, dados);
    setReserva(atualizada);
    setBusca(String(atualizada.matricula));
    setJanela(null);
  }

  async function confirmarCancelamento() {
    await onCancelar(reserva.id);
    setReserva(null);
    setJanela(null);
  }

  const opcoesArmario = reserva
    ? armarios
        .filter(
          (armario) =>
            !armario.reservado || armario.numero === reserva.numero_armario,
        )
        .map((armario) => armario.numero)
    : [];

  return (
    <section className="mx-auto max-w-xl space-y-6 py-8">
      <div>
        <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">
          Minha reserva
        </h1>
        <p className="mt-1 text-stone-600">
          Digite a sua matrícula para ver, editar ou cancelar a reserva.
        </p>
      </div>

      <form onSubmit={buscar} noValidate className="flex gap-2">
        <div className="flex-1">
          <label htmlFor="busca-matricula" className="sr-only">
            Matrícula
          </label>
          <input
            id="busca-matricula"
            inputMode="numeric"
            value={busca}
            onChange={(evento) => setBusca(evento.target.value)}
            aria-invalid={erroBusca ? "true" : "false"}
            aria-describedby={erroBusca ? "erro-busca" : undefined}
            placeholder="Sua matrícula"
            className="w-full rounded-xl border border-stone-300 px-3 py-2.5 outline-none focus:border-emerald-700 focus:ring-4 focus:ring-emerald-100 aria-invalid:border-red-400"
          />
        </div>
        <button
          type="submit"
          disabled={buscando}
          className="rounded-xl bg-emerald-800 px-5 py-2.5 font-semibold text-white hover:bg-emerald-900 disabled:cursor-wait disabled:opacity-60"
        >
          {buscando ? "Buscando..." : "Buscar"}
        </button>
      </form>
      {erroBusca && (
        <p id="erro-busca" className="-mt-4 text-sm text-red-700">
          {erroBusca}
        </p>
      )}

      {buscou && !reserva && !erroBusca && (
        <p className="rounded-2xl border border-dashed border-stone-300 p-6 text-center text-stone-600">
          Nenhuma reserva para essa matrícula.
        </p>
      )}

      {reserva && (
        <article className="rounded-2xl border border-emerald-200 bg-white p-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-stone-900">
              Armário {reserva.numero_armario}
            </h2>
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
              Reservado
            </span>
          </div>
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-stone-500">Nome</dt>
              <dd className="font-medium text-stone-900">{reserva.nome}</dd>
            </div>
            <div>
              <dt className="text-stone-500">Matrícula</dt>
              <dd className="font-medium text-stone-900">
                {reserva.matricula}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-stone-500">O que está guardado</dt>
              <dd className="font-medium text-stone-900">
                {reserva.descricao}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-stone-500">Reservado em</dt>
              <dd className="font-medium text-stone-900">
                {formatarData(reserva.criada_em)}
              </dd>
            </div>
          </dl>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => setJanela("editar")}
              className="flex-1 rounded-xl bg-emerald-800 px-4 py-2.5 font-semibold text-white hover:bg-emerald-900"
            >
              Editar
            </button>
            <button
              type="button"
              onClick={() => setJanela("cancelar")}
              className="flex-1 rounded-xl border border-red-300 px-4 py-2.5 font-semibold text-red-700 hover:bg-red-50"
            >
              Cancelar reserva
            </button>
          </div>
        </article>
      )}

      {reserva && janela === "editar" && (
        <Modal titulo="Editar reserva" onFechar={() => setJanela(null)}>
          <ReservaForm
            inicial={reserva}
            opcoesArmario={opcoesArmario}
            textoSalvar="Salvar alterações"
            onSalvar={salvarEdicao}
            onCancelar={() => setJanela(null)}
          />
        </Modal>
      )}

      {reserva && janela === "cancelar" && (
        <Modal titulo="Cancelar reserva" onFechar={() => setJanela(null)}>
          <CancelarReserva
            reserva={reserva}
            onConfirmar={confirmarCancelamento}
            onVoltar={() => setJanela(null)}
          />
        </Modal>
      )}
    </section>
  );
}
