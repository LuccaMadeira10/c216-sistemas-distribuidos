import { useState } from "react";
import { FiltroArmarios } from "../components/FiltroArmarios";
import { GradeArmarios } from "../components/GradeArmarios";
import { Modal } from "../components/Modal";
import { ReservaForm } from "../components/ReservaForm";
import { ResumoArmarios } from "../components/ResumoArmarios";

export function Armarios({ armarios, carregando, erro, onReservar }) {
  const [filtro, setFiltro] = useState("todos");
  const [selecionado, setSelecionado] = useState(null);

  const visiveis = armarios.filter((armario) => {
    if (filtro === "disponivel") return !armario.reservado;
    if (filtro === "reservado") return armario.reservado;
    return true;
  });

  async function salvar(dados) {
    await onReservar(dados);
    setSelecionado(null);
  }

  return (
    <section className="space-y-6 py-8">
      <div>
        <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">
          Armários
        </h1>
        <p className="mt-1 text-stone-600">
          Clique em um armário livre para fazer a sua reserva.
        </p>
      </div>

      {carregando && (
        <p role="status" className="py-10 text-center text-stone-600">
          Carregando armários...
        </p>
      )}

      {!carregando && erro && (
        <p
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-800"
        >
          {erro}
        </p>
      )}

      {!carregando && !erro && (
        <>
          <ResumoArmarios armarios={armarios} />

          <div className="space-y-4 rounded-2xl border border-stone-200 bg-white p-4 sm:p-6">
            <FiltroArmarios filtro={filtro} onChange={setFiltro} />
            <GradeArmarios armarios={visiveis} onSelecionar={setSelecionado} />
            <div className="flex flex-wrap gap-4 text-xs text-stone-600">
              <span className="flex items-center gap-1.5">
                <span className="size-3 rounded border border-emerald-400 bg-emerald-50" />
                Disponível
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-3 rounded bg-stone-200" />
                Reservado
              </span>
            </div>
          </div>
        </>
      )}

      {selecionado && (
        <Modal titulo="Realizar reserva" onFechar={() => setSelecionado(null)}>
          <ReservaForm
            inicial={{ numero_armario: selecionado }}
            textoSalvar="Confirmar reserva"
            onSalvar={salvar}
            onCancelar={() => setSelecionado(null)}
          />
        </Modal>
      )}
    </section>
  );
}
