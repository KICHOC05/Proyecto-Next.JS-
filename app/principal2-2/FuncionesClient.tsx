"use client";
import { useState, useMemo, useRef } from "react";

export default function FuncionesClient({ datosIniciales, catalogos, permisos }: any) {
  const [funciones, setFunciones] = useState(datosIniciales);
  const [busqueda, setBusqueda] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [procesando, setProcesando] = useState(false);

  const [editando, setEditando] = useState({ 
    id: 0, idPelicula: 0, idSala: 0, fechaHora: "", precioBoleto: 60 
  });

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
    if (!busqueda.trim()) return funciones;
    return funciones.filter((f: any) => 
      f.PeliculaTitulo?.toLowerCase().includes(busqueda.toLowerCase()) ||
      f.SalaNombre?.toLowerCase().includes(busqueda.toLowerCase())
    );
  }, [busqueda, funciones]);

  // Refrescar las funciones desde la API
  const refreshFunciones = async () => {
    try {
      const response = await fetch("/api/funciones");
      if (response.ok) {
        const datos = await response.json();
        setFunciones(datos);
      }
    } catch (error) {
      console.error("Error refrescando funciones:", error);
    }
  };

  const handleSave = async () => {
    // Validaciones locales
    if (editando.idPelicula === 0) {
      mostrarNotificacion("Debes seleccionar una película.", "error");
      return;
    }
    if (editando.idSala === 0) {
      mostrarNotificacion("Debes seleccionar una sala.", "error");
      return;
    }
    if (!editando.fechaHora) {
      mostrarNotificacion("Debes seleccionar fecha y hora.", "error");
      return;
    }
    if (editando.precioBoleto <= 0) {
      mostrarNotificacion("El precio debe ser mayor a 0.", "error");
      return;
    }
    if (editando.precioBoleto > 500) {
      mostrarNotificacion("El precio máximo permitido es de $500.", "error");
      return;
    }

    setProcesando(true);
    try {
      const response = await fetch("/api/funciones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editando),
      });

      const result = await response.json();

      if (result.success) {
        mostrarNotificacion(
          editando.id === 0 ? "Función creada con éxito." : "Función actualizada con éxito.", 
          "success"
        );
        await refreshFunciones();
        setModalOpen(false);
        setEditando({ id: 0, idPelicula: 0, idSala: 0, fechaHora: "", precioBoleto: 60 });
      } else {
        mostrarNotificacion(result.error || "Error al guardar la función.", "error");
      }
    } catch (error) {
      mostrarNotificacion("Error de red al conectar con el servidor.", "error");
    } finally {
      setProcesando(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("¿Eliminar esta función? Esta acción no se puede deshacer.")) return;
    
    setProcesando(true);
    try {
      const response = await fetch(`/api/funciones?id=${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (result.success) {
        mostrarNotificacion("Función eliminada con éxito.", "success");
        await refreshFunciones();
      } else {
        mostrarNotificacion(result.error || "Error al eliminar la función.", "error");
      }
    } catch (error) {
      mostrarNotificacion("Error de red al conectar con el servidor.", "error");
    } finally {
      setProcesando(false);
    }
  };

  const formatFecha = (fechaStr: string) => {
    if (!fechaStr) return "Fecha no disponible";
    const d = new Date(fechaStr);
    return d.toLocaleString('es-MX', { 
      weekday: 'short', 
      day: '2-digit', 
      month: 'short', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className="space-y-6 relative">
      {/* Notificador */}
      <div ref={notificadorRef} style={{ opacity: 0 }} className="pointer-events-none"></div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-700 pb-4 mb-6">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-100 to-gray-300 bg-clip-text text-transparent">
          🗓️ Programación de Funciones
        </h2>
        {permisos.bitAgregar && (
          <button 
            onClick={() => { 
              setEditando({ id: 0, idPelicula: 0, idSala: 0, fechaHora: "", precioBoleto: 60 }); 
              setModalOpen(true); 
            }}
            className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 border border-gray-600"
          >
            + Nueva Función
          </button>
        )}
      </div>

      <input 
        type="text" 
        placeholder="Buscar por película o sala..." 
        className="w-full md:w-1/3 p-3 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent outline-none transition-all text-white placeholder-gray-400 mb-4"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtradas.length === 0 ? (
          <div className="col-span-full text-center py-10 text-gray-400">
            No hay funciones programadas.
          </div>
        ) : (
          filtradas.map((f: any) => (
            <div key={f.Id} className="bg-gray-800 rounded-2xl shadow-lg border border-gray-700 hover:shadow-xl transition-all duration-300 overflow-hidden group">
              <div className="p-5">
                <div className="flex justify-between items-start mb-3">
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded ${
                    f.EsVIP 
                      ? 'bg-yellow-600/20 text-yellow-400 border border-yellow-500/30' 
                      : 'bg-gray-700 text-gray-300 border border-gray-600'
                  }`}>
                    {f.EsVIP ? '🌟 SALA VIP' : '🎬 ESTÁNDAR'}
                  </span>
                  <span className="text-emerald-400 font-bold text-lg">${f.PrecioBoleto}</span>
                </div>
                <h3 className="text-lg font-bold text-white mb-1 leading-tight line-clamp-2">{f.PeliculaTitulo}</h3>
                <p className="text-gray-400 text-sm mb-4">📍 {f.SalaNombre}</p>
                <div className="bg-gray-900/50 p-3 rounded-xl mb-4 text-center border border-gray-700">
                  <p className="text-indigo-400 font-black text-sm uppercase">{formatFecha(f.FechaHora)}</p>
                </div>
                
                <div className="flex space-x-2">
                  {permisos.bitEditar && (
                    <button 
                      onClick={() => { 
                        const d = new Date(f.FechaHora);
                        const localIso = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
                        setEditando({ 
                          id: f.Id, 
                          idPelicula: f.IdPelicula, 
                          idSala: f.IdSala, 
                          fechaHora: localIso, 
                          precioBoleto: f.PrecioBoleto 
                        }); 
                        setModalOpen(true); 
                      }} 
                      className="flex-1 py-2 text-xs font-bold text-blue-400 bg-blue-950/50 rounded-lg hover:bg-blue-900/50 transition-all duration-200 border border-blue-500/30"
                    >
                      ✏️ Editar
                    </button>
                  )}
                  {permisos.bitEliminar && (
                    <button 
                      onClick={() => handleDelete(f.Id)} 
                      className="flex-1 py-2 text-xs font-bold text-red-400 bg-red-950/50 rounded-lg hover:bg-red-900/50 transition-all duration-200 border border-red-500/30"
                    >
                      🗑️ Borrar
                    </button>
                  )}
                  {!permisos.bitEditar && !permisos.bitEliminar && (
                    <span className="flex-1 text-center text-gray-500 text-xs italic py-2">
                      Solo Lectura
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 backdrop-blur-md z-50">
          <div className="bg-gray-800 p-6 rounded-2xl w-full max-w-md shadow-2xl border border-gray-700 animate-in fade-in zoom-in duration-200">
            <h2 className="text-2xl font-bold mb-4 bg-gradient-to-r from-gray-100 to-gray-300 bg-clip-text text-transparent">
              {editando.id === 0 ? "🎬 Programar Función" : "✏️ Editar Función"}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold uppercase text-gray-400 tracking-wide">Película</label>
                <select 
                  value={editando.idPelicula} 
                  onChange={e => setEditando({...editando, idPelicula: Number(e.target.value)})} 
                  className="w-full p-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent outline-none transition-all text-white"
                >
                  <option value="0" className="bg-gray-800">Seleccionar...</option>
                  {catalogos.peliculas?.map((p: any) => (
                    <option key={p.Id} value={p.Id} className="bg-gray-800">{p.Titulo}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold uppercase text-gray-400 tracking-wide">Sala</label>
                <select 
                  value={editando.idSala} 
                  onChange={e => setEditando({...editando, idSala: Number(e.target.value)})} 
                  className="w-full p-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent outline-none transition-all text-white"
                >
                  <option value="0" className="bg-gray-800">Seleccionar...</option>
                  {catalogos.salas?.map((s: any) => (
                    <option key={s.Id} value={s.Id} className="bg-gray-800">{s.Nombre}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold uppercase text-gray-400 tracking-wide">Fecha y Hora</label>
                <input 
                  type="datetime-local" 
                  value={editando.fechaHora} 
                  onChange={e => setEditando({...editando, fechaHora: e.target.value})} 
                  className="w-full p-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent outline-none transition-all text-white"
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase text-gray-400 tracking-wide">Precio Boleto ($)</label>
                <input 
                  type="number" 
                  value={editando.precioBoleto} 
                  onChange={e => setEditando({...editando, precioBoleto: Number(e.target.value)})} 
                  className="w-full p-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent outline-none transition-all text-white"
                  min="1"
                  max="500"
                  step="5"
                />
                <p className="text-xs text-gray-500 mt-1">Mínimo $1 - Máximo $500</p>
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
                  {procesando ? "Guardando..." : "Confirmar"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}