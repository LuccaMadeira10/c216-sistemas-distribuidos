import { useState } from "react";

export function CancelarReserva({ reserva, onConfirmar, onVoltar }) {
  const [cancelando, setCancelando] = useState(false);
  const [erro, setErro] = useState(null);

  async function confirmar() {
    setCancelando(true);
    setErro(null);
    try {
      await onConfirmar();
    } catch (falha) {
      setErro(falha.message);
      setCancelando(false);
    }
  }

  return (
    <div className="space-y-5">
      <p className="text-stone-700">
        Tem certeza que quer cancelar a reserva do{" "}
        <strong>armário {reserva.numero_armario}</strong>? Ele vai ficar livre
        para outra pessoa.
      </p>
      {erro && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800"
        >
          {erro}
        </p>
      )}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onVoltar}
          className="rounded-xl border border-stone-300 px-4 py-2.5 font-medium text-stone-700 hover:bg-stone-50"
        >
          Voltar
        </button>
        <button
          type="button"
          onClick={confirmar}
          disabled={cancelando}
          className="rounded-xl bg-red-700 px-4 py-2.5 font-semibold text-white hover:bg-red-800 disabled:cursor-wait disabled:opacity-60"
        >
          {cancelando ? "Cancelando..." : "Confirmar cancelamento"}
        </button>
      </div>
    </div>
  );
}
