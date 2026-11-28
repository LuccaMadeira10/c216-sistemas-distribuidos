export function Mensagem({ mensagem, onFechar }) {
  if (!mensagem) return null;

  const sucesso = mensagem.tipo === "sucesso";

  return (
    <div
      role={sucesso ? "status" : "alert"}
      className={`flex items-start justify-between gap-4 rounded-xl border px-4 py-3 text-sm shadow-lg ${
        sucesso
          ? "border-emerald-200 bg-emerald-50 text-emerald-900"
          : "border-red-200 bg-red-50 text-red-800"
      }`}
    >
      <p>{mensagem.texto}</p>
      <button
        type="button"
        onClick={onFechar}
        aria-label="Fechar mensagem"
        className="font-bold opacity-60 hover:opacity-100"
      >
        ×
      </button>
    </div>
  );
}
