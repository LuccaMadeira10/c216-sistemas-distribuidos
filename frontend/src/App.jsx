import { useCallback, useEffect, useState } from "react";
import { Mensagem } from "./components/Mensagem";
import { Navbar } from "./components/Navbar";
import { Armarios } from "./pages/Armarios";
import { BoasVindas } from "./pages/BoasVindas";
import { MinhaReserva } from "./pages/MinhaReserva";
import { listarArmarios } from "./services/armarios";
import {
  cancelarReserva,
  criarReserva,
  editarReserva,
} from "./services/reservas";

export default function App() {
  const [pagina, setPagina] = useState("inicio");
  const [armarios, setArmarios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erroCarga, setErroCarga] = useState(null);
  const [mensagem, setMensagem] = useState(null);

  const carregarArmarios = useCallback(async () => {
    try {
      setArmarios(await listarArmarios());
      setErroCarga(null);
    } catch (erro) {
      setErroCarga(erro.message);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregarArmarios();
  }, [carregarArmarios]);

  function navegar(destino) {
    setMensagem(null);
    setPagina(destino);
  }

  async function reservar(dados) {
    await criarReserva(dados);
    setMensagem({
      tipo: "sucesso",
      texto: `Armário ${dados.numero_armario} reservado.`,
    });
    await carregarArmarios();
  }

  async function editar(id, dados) {
    const reserva = await editarReserva(id, dados);
    setMensagem({ tipo: "sucesso", texto: "Reserva atualizada." });
    await carregarArmarios();
    return reserva;
  }

  async function cancelar(id) {
    await cancelarReserva(id);
    setMensagem({
      tipo: "sucesso",
      texto: "Reserva cancelada. O armário está livre.",
    });
    await carregarArmarios();
  }

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <Navbar paginaAtual={pagina} onNavegar={navegar} />
      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        {pagina === "inicio" && (
          <BoasVindas onComecar={() => navegar("armarios")} />
        )}
        {pagina === "armarios" && (
          <Armarios
            armarios={armarios}
            carregando={carregando}
            erro={erroCarga}
            onReservar={reservar}
          />
        )}
        {pagina === "minha-reserva" && (
          <MinhaReserva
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
