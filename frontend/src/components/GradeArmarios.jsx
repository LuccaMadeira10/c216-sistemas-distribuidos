function Cadeado({ aberto }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4"
    >
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path
        d={aberto ? "M8 11V7a4 4 0 0 1 7.5-2" : "M8 11V7a4 4 0 0 1 8 0v4"}
      />
    </svg>
  );
}

export function GradeArmarios({ armarios, onSelecionar }) {
  if (armarios.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-stone-300 p-8 text-center text-stone-500">
        Nenhum armário nesse filtro.
      </p>
    );
  }

  return (
    <ul className="grid grid-cols-4 gap-2 sm:grid-cols-5 sm:gap-3 lg:grid-cols-10">
      {armarios.map((armario) => (
        <li key={armario.numero}>
          <button
            type="button"
            disabled={armario.reservado}
            onClick={() => onSelecionar(armario.numero)}
            aria-label={`Armário ${armario.numero}, ${armario.reservado ? "reservado" : "disponível"}`}
            className={
              armario.reservado
                ? "flex w-full cursor-not-allowed flex-col items-center gap-1 rounded-xl bg-stone-200 py-3 text-sm font-semibold text-stone-500"
                : "flex w-full flex-col items-center gap-1 rounded-xl border border-emerald-300 bg-emerald-50 py-3 text-sm font-semibold text-emerald-900 transition hover:-translate-y-0.5 hover:border-emerald-600 hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            }
          >
            <Cadeado aberto={!armario.reservado} />
            {armario.numero}
          </button>
        </li>
      ))}
    </ul>
  );
}
