const OPCOES = [
  { valor: "todos", texto: "Todos" },
  { valor: "disponivel", texto: "Disponíveis" },
  { valor: "reservado", texto: "Reservados" },
];

export function FiltroArmarios({ filtro, onChange }) {
  return (
    <fieldset className="flex flex-wrap gap-2">
      <legend className="sr-only">Filtrar armários</legend>
      {OPCOES.map((opcao) => (
        <button
          key={opcao.valor}
          type="button"
          onClick={() => onChange(opcao.valor)}
          aria-pressed={filtro === opcao.valor}
          className="rounded-full border border-stone-300 px-4 py-1.5 text-sm text-stone-700 transition-colors hover:border-emerald-700 hover:text-emerald-800 aria-pressed:border-emerald-800 aria-pressed:bg-emerald-800 aria-pressed:text-white"
        >
          {opcao.texto}
        </button>
      ))}
    </fieldset>
  );
}
