const LINKS = [
  { pagina: "inicio", texto: "Início" },
  { pagina: "armarios", texto: "Armários" },
  { pagina: "minha-reserva", texto: "Minha reserva" },
];

export function Navbar({ paginaAtual, onNavegar }) {
  return (
    <header className="bg-emerald-950 text-emerald-50">
      <nav
        aria-label="Navegação principal"
        className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6"
      >
        <button
          type="button"
          onClick={() => onNavegar("inicio")}
          className="flex items-center gap-2 text-lg font-semibold tracking-tight"
        >
          <span
            aria-hidden="true"
            className="flex size-9 items-center justify-center rounded-lg bg-emerald-700"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-5"
            >
              <rect x="5" y="11" width="14" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
          </span>
          <span>
            GuardAqui<span className="text-emerald-300">-INATEL</span>
          </span>
        </button>
        <ul className="flex gap-1 text-sm">
          {LINKS.map((link) => (
            <li key={link.pagina}>
              <button
                type="button"
                onClick={() => onNavegar(link.pagina)}
                aria-current={paginaAtual === link.pagina ? "page" : undefined}
                className="rounded-lg px-3 py-2 text-emerald-200 transition-colors hover:bg-emerald-900 hover:text-white aria-[current=page]:bg-emerald-700 aria-[current=page]:text-white"
              >
                {link.texto}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
