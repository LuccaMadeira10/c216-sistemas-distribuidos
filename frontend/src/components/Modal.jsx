import { useEffect, useId } from "react";

export function Modal({ titulo, onFechar, children }) {
  const tituloId = useId();

  useEffect(() => {
    function fecharComEsc(evento) {
      if (evento.key === "Escape") onFechar();
    }
    document.addEventListener("keydown", fecharComEsc);
    return () => document.removeEventListener("keydown", fecharComEsc);
  }, [onFechar]);

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-stone-950/50 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={tituloId}
        className="max-h-full w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
      >
        <h2 id={tituloId} className="text-xl font-bold text-stone-900">
          {titulo}
        </h2>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}
