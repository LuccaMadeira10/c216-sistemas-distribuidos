const PASSOS = [
  { titulo: "Escolha", texto: "Veja os armários livres e clique em um deles." },
  { titulo: "Reserve", texto: "Informe nome, matrícula e o que vai guardar." },
  {
    titulo: "Gerencie",
    texto: "Consulte, edite ou cancele pela sua matrícula.",
  },
];

export function BoasVindas({ onComecar }) {
  return (
    <section className="py-10 text-center sm:py-16">
      <p className="text-base font-medium tracking-wide text-emerald-700 uppercase">
        Biblioteca do Inatel
      </p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-stone-900 sm:text-5xl">
        Bem-vindo ao GuardAqui-INATEL
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-base text-stone-600 sm:text-lg">
        Reserve o seu armário da biblioteca de um jeito rápido, sem fila e sem
        papel.
      </p>
      <button
        type="button"
        onClick={onComecar}
        className="mt-8 rounded-xl bg-emerald-800 px-6 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
      >
        Ver armários
      </button>

      <ol className="mx-auto mt-14 grid max-w-4xl gap-4 text-left sm:grid-cols-3">
        {PASSOS.map((passo, indice) => (
          <li
            key={passo.titulo}
            className="rounded-2xl border border-emerald-100 bg-white p-5"
          >
            <span className="flex size-8 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-800">
              {indice + 1}
            </span>
            <h2 className="mt-3 font-semibold text-stone-900">
              {passo.titulo}
            </h2>
            <p className="mt-1 text-sm text-stone-600">{passo.texto}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
