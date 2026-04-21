"use client";
import { useState, useMemo, useRef } from "react";

export default function DirectoresClient({ datosIniciales, permisos }: any) {
  const [directores, setDirectores] = useState(datosIniciales);
  const [busqueda, setBusqueda] = useState("");
  const [paginaActual, setPaginaActual] = useState(1);
  const registrosPorPagina = 5;

  const [modalOpen, setModalOpen] = useState(false);
  const [editando, setEditando] = useState({ id: 0, nombreCompleto: "", nacionalidad: "" });
  const [procesando, setProcesando] = useState(false);

  // Notificaciones
  const notificadorRef = useRef<HTMLDivElement>(null);

  const mostrarNotificacion = (mensaje: string, tipo: "success" | "error") => {
    const el = notificadorRef.current;
    if (el) {
      el.innerText = mensaje;
      el.className = `fixed top-20 right-5 z-[100] p-4 rounded-lg shadow-2xl text-white font-bold transition-opacity duration-500 backdrop-blur-sm ${
        tipo === "success" ? "bg-green-600/90 border border-green-500/50" : "bg-red-600/90 border border-red-500/50"
      }`;
      el.style.opacity = "1";
      setTimeout(() => { el.style.opacity = "0"; }, 3000);
    }
  };

  const filtrados = useMemo(() => {
    if (!busqueda.trim()) return directores;
    return directores.filter((d: any) => 
      d.NombreCompleto?.toLowerCase().includes(busqueda.toLowerCase())
    );
  }, [busqueda, directores]);

  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / registrosPorPagina));
  const paginados = filtrados.slice((paginaActual - 1) * registrosPorPagina, paginaActual * registrosPorPagina);

  // Refrescar los directores desde la API
  const refreshDirectores = async () => {
    try {
      const response = await fetch("/api/directores");
      if (response.ok) {
        const datos = await response.json();
        setDirectores(datos);
      }
    } catch (error) {
      console.error("Error refrescando directores:", error);
    }
  };

  const handleSave = async () => {
    // Validaciones locales
    if (!editando.nombreCompleto.trim()) {
      mostrarNotificacion("El nombre del director es obligatorio.", "error");
      return;
    }
    if (editando.nombreCompleto.length < 3) {
      mostrarNotificacion("El nombre debe tener al menos 3 caracteres.", "error");
      return;
    }
    if (editando.nombreCompleto.length > 100) {
      mostrarNotificacion("El nombre no puede exceder los 100 caracteres.", "error");
      return;
    }
    if (editando.nacionalidad && editando.nacionalidad.length > 50) {
      mostrarNotificacion("La nacionalidad no puede exceder los 50 caracteres.", "error");
      return;
    }

    setProcesando(true);
    try {
      const response = await fetch("/api/directores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editando),
      });

      const result = await response.json();

      if (result.success) {
        mostrarNotificacion(
          editando.id === 0 ? "Director creado con éxito." : "Director actualizado con éxito.", 
          "success"
        );
        await refreshDirectores();
        setModalOpen(false);
        setEditando({ id: 0, nombreCompleto: "", nacionalidad: "" });
      } else {
        mostrarNotificacion(result.error || "Error al guardar el director.", "error");
      }
    } catch (error) {
      mostrarNotificacion("Error de red al conectar con el servidor.", "error");
    } finally {
      setProcesando(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("¿Deseas eliminar este director? Esta acción no se puede deshacer.")) return;
    
    setProcesando(true);
    try {
      const response = await fetch(`/api/directores?id=${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (result.success) {
        mostrarNotificacion("Director eliminado con éxito.", "success");
        await refreshDirectores();
      } else {
        mostrarNotificacion(result.error || "Error al eliminar el director.", "error");
      }
    } catch (error) {
      mostrarNotificacion("Error de red al conectar con el servidor.", "error");
    } finally {
      setProcesando(false);
    }
  };

  return (
    <div className="space-y-6 relative">
      {/* Notificador */}
      <div ref={notificadorRef} style={{ opacity: 0 }} className="pointer-events-none"></div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-700 pb-4 mb-6">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-100 to-gray-300 bg-clip-text text-transparent">
          🎬 Catálogo de Directores
        </h2>
        {permisos.bitAgregar && (
          <button 
            onClick={() => { 
              setEditando({ id: 0, nombreCompleto: "", nacionalidad: "" }); 
              setModalOpen(true); 
            }}
            className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 border border-gray-600"
          >
            + Nuevo Director
          </button>
        )}
      </div>

      <input 
        type="text" 
        placeholder="Buscar por nombre..." 
        className="w-full md:w-1/2 p-3 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent outline-none transition-all text-white placeholder-gray-400 mb-4"
        value={busqueda}
        onChange={(e) => { setBusqueda(e.target.value); setPaginaActual(1); }}
      />

      <div className="bg-gray-800 rounded-xl shadow-2xl overflow-hidden border border-gray-700">
        <table className="w-full text-left">
          <thead className="bg-gray-900 text-gray-100">
            <tr>
              <th className="p-4">Nombre Completo</th>
              <th className="p-4">Nacionalidad</th>
              <th className="p-4 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {paginados.length === 0 ? (
              <tr>
                <td colSpan={3} className="text-center py-10 text-gray-400">
                  No se encontraron resultados.
                </td>
              </tr>
            ) : (
              paginados.map((d: any) => (
                <tr key={d.Id} className="border-b border-gray-700 hover:bg-gray-700/50 transition-colors duration-200">
                  <td className="p-4 font-bold text-gray-200">{d.NombreCompleto}</td>
                  <td className="p-4 text-gray-300">{d.Nacionalidad || 'N/A'}</td>
                  <td className="p-4 text-center space-x-2">
                    {permisos.bitEditar && (
                      <button 
                        onClick={() => { 
                          setEditando({ 
                            id: d.Id, 
                            nombreCompleto: d.NombreCompleto, 
                            nacionalidad: d.Nacionalidad || "" 
                          }); 
                          setModalOpen(true); 
                        }}
                        className="text-blue-400 hover:text-blue-300 font-bold px-3 py-1 bg-blue-950/50 rounded-lg transition-all duration-200 border border-blue-500/30"
                      >
                        Editar
                      </button>
                    )}
                    {permisos.bitEliminar && (
                      <button 
                        onClick={() => handleDelete(d.Id)}
                        className="text-red-400 hover:text-red-300 font-bold px-3 py-1 bg-red-950/50 rounded-lg transition-all duration-200 border border-red-500/30"
                      >
                        Eliminar
                      </button>
                    )}
                    {!permisos.bitEditar && !permisos.bitEliminar && (
                      <span className="text-gray-500 text-xs italic">Solo Lectura</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Paginación */}
      <div className="flex justify-between items-center mt-4 text-sm text-gray-400">
        <span>Página <strong className="text-white">{paginaActual}</strong> de <strong className="text-white">{totalPaginas}</strong></span>
        <div className="space-x-2">
          <button 
            onClick={() => setPaginaActual(p => Math.max(1, p - 1))} 
            disabled={paginaActual === 1} 
            className="px-3 py-1 bg-gray-800 border border-gray-700 rounded-lg shadow-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-700 transition-all duration-200 text-gray-300"
          >
            &laquo; Anterior
          </button>
          <button 
            onClick={() => setPaginaActual(p => Math.min(totalPaginas, p + 1))} 
            disabled={paginaActual === totalPaginas} 
            className="px-3 py-1 bg-gray-800 border border-gray-700 rounded-lg shadow-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-700 transition-all duration-200 text-gray-300"
          >
            Siguiente &raquo;
          </button>
        </div>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 backdrop-blur-md z-50">
          <div className="bg-gray-800 p-6 rounded-2xl w-full max-w-md shadow-2xl border border-gray-700 animate-in fade-in zoom-in duration-200">
            <h2 className="text-2xl font-bold mb-4 bg-gradient-to-r from-gray-100 to-gray-300 bg-clip-text text-transparent">
              {editando.id === 0 ? "🎬 Nuevo Director" : "✏️ Editar Director"}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold uppercase text-gray-400 tracking-wide">Nombre Completo</label>
                <input 
                  value={editando.nombreCompleto} 
                  onChange={e => setEditando({...editando, nombreCompleto: e.target.value})} 
                  className="w-full p-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent outline-none transition-all text-white" 
                  autoFocus 
                  placeholder="Ej: Christopher Nolan"
                />
                <p className="text-xs text-gray-500 mt-1">Mínimo 3 caracteres</p>
              </div>
              <div>
                <label className="text-xs font-bold uppercase text-gray-400 tracking-wide">Nacionalidad</label>
                <input 
                  value={editando.nacionalidad} 
                  onChange={e => setEditando({...editando, nacionalidad: e.target.value})} 
                  className="w-full p-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent outline-none transition-all text-white" 
                  placeholder="Ej: Británico, Estadounidense"
                />
                <p className="text-xs text-gray-500 mt-1">Opcional</p>
              </div>
              <div className="flex justify-end space-x-2 pt-4 border-t border-gray-700">
                <button 
                  onClick={() => setModalOpen(false)} 
                  className="px-4 py-2 text-gray-400 font-bold hover:text-gray-200 transition-colors duration-200 rounded"
                >
                  Cancelar
                </button>
                <button 
                  onClick={handleSave} 
                  disabled={procesando} 
                  className="px-6 py-2 bg-gray-700 hover:bg-gray-600 text-white font-bold rounded-lg shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed border border-gray-600"
                >
                  {procesando ? "Guardando..." : "Guardar"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}