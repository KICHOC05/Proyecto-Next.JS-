"use client";
import { useState, useMemo, useRef, useEffect } from "react";

export default function SalasClient({ datosIniciales, permisos }: any) {
  const [salas, setSalas] = useState(datosIniciales);
  const [busqueda, setBusqueda] = useState("");
  const [paginaActual, setPaginaActual] = useState(1);
  const registrosPorPagina = 5;

  const [modalOpen, setModalOpen] = useState(false);
  const [editando, setEditando] = useState({ id: 0, nombre: "", capacidadAsientos: 50, esVIP: false });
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

  const filtradas = useMemo(() => {
    return salas.filter((s: any) => 
      s.nombre.toLowerCase().includes(busqueda.toLowerCase())
    );
  }, [busqueda, salas]);

  const totalPaginas = Math.max(1, Math.ceil(filtradas.length / registrosPorPagina));
  const paginadas = filtradas.slice((paginaActual - 1) * registrosPorPagina, paginaActual * registrosPorPagina);

  // Refrescar la tabla desde la API
  const refreshSalas = async () => {
    try {
      const response = await fetch("/api/salas");
      if (response.ok) {
        const datos = await response.json();
        setSalas(datos);
      }
    } catch (error) {
      console.error("Error refrescando salas:", error);
    }
  };

  const handleSave = async () => {
    setProcesando(true);
    try {
      const response = await fetch("/api/salas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editando),
      });

      const result = await response.json();

      if (result.success) {
        mostrarNotificacion(editando.id === 0 ? "Sala creada con éxito." : "Sala actualizada con éxito.", "success");
        await refreshSalas(); // Recargar datos
        setModalOpen(false);
        setEditando({ id: 0, nombre: "", capacidadAsientos: 50, esVIP: false });
      } else {
        mostrarNotificacion(result.error || "Error al guardar la sala.", "error");
      }
    } catch (error) {
      mostrarNotificacion("Error de red al conectar con el servidor.", "error");
    } finally {
      setProcesando(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("¿Deseas eliminar esta sala del complejo?")) return;
    
    setProcesando(true);
    try {
      const response = await fetch(`/api/salas?id=${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (result.success) {
        mostrarNotificacion("Sala eliminada con éxito.", "success");
        await refreshSalas(); // Recargar datos
      } else {
        mostrarNotificacion(result.error || "Error al eliminar la sala.", "error");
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

      <div className="flex justify-between items-center border-b border-gray-700 pb-4 mb-6">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-100 to-gray-300 bg-clip-text text-transparent">
          💺 Gestión de Salas
        </h2>
        {permisos.bitAgregar && (
          <button 
            onClick={() => { setEditando({ id: 0, nombre: "", capacidadAsientos: 50, esVIP: false }); setModalOpen(true); }}
            className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 border border-gray-600"
          >
            + Nueva Sala
          </button>
        )}
      </div>

      <input 
        type="text" 
        placeholder="Buscar sala..." 
        className="w-full md:w-1/2 p-3 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent outline-none transition-all text-white placeholder-gray-400 mb-4"
        value={busqueda}
        onChange={(e) => { setBusqueda(e.target.value); setPaginaActual(1); }}
      />

      <div className="bg-gray-800 rounded-xl shadow-2xl overflow-hidden border border-gray-700">
        <table className="w-full text-left">
          <thead className="bg-gray-900 text-gray-100">
            <tr>
              <th className="p-4">Nombre de la Sala</th>
              <th className="p-4 text-center">Capacidad</th>
              <th className="p-4 text-center">Formato</th>
              <th className="p-4 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {paginadas.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center py-10 text-gray-400">
                  No hay salas registradas.
                </td>
              </tr>
            ) : (
              paginadas.map((s: any) => (
                <tr key={s.id} className="border-b border-gray-700 hover:bg-gray-700/50 transition-colors duration-200">
                  <td className="p-4 font-bold text-gray-200">{s.nombre}</td>
                  <td className="p-4 text-center text-gray-300">{s.capacidadAsientos} asientos</td>
                  <td className="p-4 text-center">
                    {s.esVIP ? 
                      <span className="bg-yellow-600/20 text-yellow-400 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border border-yellow-500/30">
                        🌟 VIP
                      </span> : 
                      <span className="bg-gray-700 text-gray-300 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border border-gray-600">
                        Estándar
                      </span>
                    }
                  </td>
                  <td className="p-4 text-center space-x-2">
                    {permisos.bitEditar && (
                      <button 
                        onClick={() => { setEditando(s); setModalOpen(true); }}
                        className="text-blue-400 hover:text-blue-300 font-bold px-3 py-1 bg-blue-950/50 rounded-lg transition-all duration-200 border border-blue-500/30"
                      >
                        Editar
                      </button>
                    )}
                    {permisos.bitEliminar && (
                      <button 
                        onClick={() => handleDelete(s.id)}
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
      {totalPaginas > 1 && (
        <div className="flex justify-center gap-2 pt-4">
          <button
            onClick={() => setPaginaActual(p => Math.max(1, p - 1))}
            disabled={paginaActual === 1}
            className="px-3 py-1 bg-gray-700 text-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-600 transition-all duration-200"
          >
            Anterior
          </button>
          <span className="px-3 py-1 text-gray-300">
            Página {paginaActual} de {totalPaginas}
          </span>
          <button
            onClick={() => setPaginaActual(p => Math.min(totalPaginas, p + 1))}
            disabled={paginaActual === totalPaginas}
            className="px-3 py-1 bg-gray-700 text-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-600 transition-all duration-200"
          >
            Siguiente
          </button>
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 backdrop-blur-md z-50">
          <div className="bg-gray-800 p-6 rounded-2xl w-full max-w-md shadow-2xl border border-gray-700 animate-in fade-in zoom-in duration-200">
            <h2 className="text-2xl font-bold mb-4 bg-gradient-to-r from-gray-100 to-gray-300 bg-clip-text text-transparent">
              {editando.id === 0 ? "Nueva Sala" : "Editar Sala"}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold uppercase text-gray-400 tracking-wide">Nombre de la Sala</label>
                <input 
                  value={editando.nombre} 
                  onChange={e => setEditando({...editando, nombre: e.target.value})} 
                  className="w-full p-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent outline-none transition-all text-white" 
                  placeholder="Ej: Sala 1 3D" 
                  autoFocus 
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase text-gray-400 tracking-wide">Capacidad (Asientos)</label>
                <input 
                  type="number" 
                  value={editando.capacidadAsientos} 
                  onChange={e => setEditando({...editando, capacidadAsientos: Number(e.target.value)})} 
                  className="w-full p-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent outline-none transition-all text-white" 
                />
              </div>
              <label className="flex items-center space-x-3 cursor-pointer p-3 bg-gray-700/50 border border-gray-600 rounded-lg hover:bg-gray-700 transition-colors duration-200">
                <input 
                  type="checkbox" 
                  checked={editando.esVIP} 
                  onChange={e => setEditando({...editando, esVIP: e.target.checked})} 
                  className="w-5 h-5 accent-yellow-500 rounded" 
                />
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-gray-200">¿Es sala formato VIP?</span>
                  <span className="text-xs text-gray-400">Incluye butacas reclinables y servicio premium</span>
                </div>
              </label>
              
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