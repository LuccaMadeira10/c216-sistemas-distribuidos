import { useState } from "react";
import { Navbar } from "./components/Navbar";
import { BoasVindas } from "./pages/BoasVindas";

export default function App() {
  const [pagina, setPagina] = useState("inicio");

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <Navbar paginaAtual={pagina} onNavegar={setPagina} />
      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        {pagina === "inicio" && (
          <BoasVindas onComecar={() => setPagina("armarios")} />
        )}
      </main>
    </div>
  );
}
