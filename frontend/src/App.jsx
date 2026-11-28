import { useState } from "react";
import { Mensagem } from "./components/Mensagem";
import { Navbar } from "./components/Navbar";
import { Armarios } from "./pages/Armarios";
import { BoasVindas } from "./pages/BoasVindas";
import { MinhaReserva } from "./pages/MinhaReserva";
import { montarArmarios, procurarConflito } from "./reservas";

export default function App() {
  const [pagina, setPagina] = useState("inicio");
  const [reservas, setReservas] = useState([]);
  const [proximoId, setProximoId] = useState(1);
  const [mensagem, setMensagem] = useState(null);

  const armarios = montarArmarios(reservas);

  function navegar(destino) {
    setMensagem(null);
    setPagina(destino);
  }

  function reservar(dados) {
    const conflito = procurarConflito(reservas, dados);
    if (conflito) return conflito;

    setReservas([
      ...reservas,
      { ...dados, id: proximoId, criada_em: new Date().toISOString() },
    ]);
    setProximoId(proximoId + 1);
    setMensagem({
      tipo: "sucesso",
      texto: `Armário ${dados.numero_armario} reservado.`,
    });
    return null;
  }

  function editar(id, dados) {
    const conflito = procurarConflito(reservas, dados, id);
    if (conflito) return conflito;

    setReservas(
      reservas.map((reserva) =>
        reserva.id === id ? { ...reserva, ...dados } : reserva,
      ),
    );
    setMensagem({ tipo: "sucesso", texto: "Reserva atualizada." });
    return null;
  }

  function cancelar(id) {
    setReservas(reservas.filter((reserva) => reserva.id !== id));
    setMensagem({
      tipo: "sucesso",
      texto: "Reserva cancelada. O armário está livre.",
    });
  }

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <Navbar paginaAtual={pagina} onNavegar={navegar} />
      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        {pagina === "inicio" && (
          <BoasVindas onComecar={() => navegar("armarios")} />
        )}
        {pagina === "armarios" && (
          <Armarios armarios={armarios} onReservar={reservar} />
        )}
        {pagina === "minha-reserva" && (
          <MinhaReserva
            reservas={reservas}
            armarios={armarios}
            onEditar={editar}
            onCancelar={cancelar}
          />
        )}
      </main>
      {mensagem && (
        <div className="fixed inset-x-4 bottom-4 z-30 sm:left-auto sm:w-96">
          <Mensagem mensagem={mensagem} onFechar={() => setMensagem(null)} />
        </div>
      )}
    </div>
  );
}
