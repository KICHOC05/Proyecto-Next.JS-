"use client";
import { useState, useRef } from "react";
// Ya no usamos import de actions, todo viaja por Fetch API

export default function PermisosClient({ perfiles }: { perfiles: any[] }) {
  const [idPerfil, setIdPerfil] = useState(0);
  const [matriz, setMatriz] = useState<any[]>([]);
  const [procesando, setProcesando] = useState(false);

  // --- 1. OBJETO DOM PARA NOTIFICACIONES ---
  const notificadorRef = useRef<HTMLDivElement>(null);

  const mostrarNotificacionDOM = (mensaje: string, tipo: "success" | "error") => {
    const el = notificadorRef.current;
    if (el) {
      el.innerText = mensaje;
      el.className = `fixed top-20 right-5 z-[100] p-4 rounded-lg shadow-xl text-white font-bold transition-opacity duration-500 ${
        tipo === "success" ? "bg-green-500" : "bg-red-500"
      }`;
      el.style.opacity = "1";
      setTimeout(() => { el.style.opacity = "0"; }, 3000);
    }
  };

  // --- 2. FETCH API PARA OBTENER LA MATRIZ (GET) ---
  const handlePerfilChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = Number(e.target.value);
    setIdPerfil(id);
    
    if (id > 0) {
      setProcesando(true);
      try {
        const response = await fetch(`/api/permisos?idPerfil=${id}`);
        if (response.ok) {
          const data = await response.json();
          setMatriz(data);
        } else {
          mostrarNotificacionDOM("Error al cargar la matriz de permisos.", "error");
          setMatriz([]);
        }
      } catch (error) {
        mostrarNotificacionDOM("Error de red al conectar con el servidor.", "error");
      } finally {
        setProcesando(false);
      }
    } else {
      setMatriz([]);
    }
  };

  // Función para manejar el cambio individual (no cambia)
  const handleCheckboxChange = (idModulo: number, campo: string, valor: boolean) => {
    setMatriz(prev => prev.map(permiso => 
      permiso.idModulo === idModulo ? { ...permiso, [campo]: valor } : permiso
    ));
  };

  // --- 3. FETCH API PARA GUARDAR LA MATRIZ (POST) ---
  const handleGuardar = async () => {
    if (matriz.length === 0) return;
    
    setProcesando(true);
    try {
      const response = await fetch("/api/permisos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(matriz),
      });

      if (response.ok) {
        // Mostramos notificación de éxito sin necesidad de usar location.reload()
        mostrarNotificacionDOM("Matriz de permisos actualizada correctamente.", "success");
      } else {
        const dataError = await response.json();
        mostrarNotificacionDOM(dataError.error || "Error al actualizar la matriz.", "error");
      }
    } catch (error) {
      mostrarNotificacionDOM("Error de red al conectar con la API.", "error");
    } finally {
      setProcesando(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 relative">
      
      {/* CONTENEDOR CONTROLADO POR EL DOM DIRECTAMENTE */}
      <div ref={notificadorRef} style={{ opacity: 0 }} className="pointer-events-none"></div>

      <div className="bg-white rounded-xl shadow-md border border-slate-100 overflow-hidden animate-in fade-in duration-500">
        <div className="bg-slate-800 text-white p-4 flex justify-between items-center">
          <h5 className="mb-0 text-lg font-bold">Matriz de Permisos por Perfil</h5>
          <span className="bg-yellow-400 text-yellow-900 text-xs font-black uppercase px-2 py-1 rounded">Modo Administrador</span>
        </div>
        
        <div className="p-6">
          <div className="mb-6 max-w-md">
            <label className="block font-bold text-slate-500 text-xs uppercase mb-2">1. Seleccione el Perfil a modificar:</label>
            <select 
              className="w-full border-2 border-blue-200 p-3 rounded-lg outline-none focus:border-blue-500 transition-colors bg-white" 
              value={idPerfil} 
              onChange={handlePerfilChange}
            >
              <option value="0">-- Elija un perfil del sistema --</option>
              {perfiles.map(p => (
                <option key={p.id} value={p.id}>{p.strNombrePerfil}</option>
              ))}
            </select>
          </div>

          {idPerfil > 0 ? (
            <div className="animate-in slide-in-from-bottom-4 duration-500">
              <div className="overflow-x-auto rounded-lg border border-slate-200 shadow-sm">
                <table className="w-full text-left border-collapse bg-white">
                  <thead className="bg-slate-100 text-slate-600 text-sm">
                    <tr>
                      <th className="p-4 border-b font-bold">Módulo del Sistema</th>
                      <th className="p-4 border-b text-center font-bold">Ver</th>
                      <th className="p-4 border-b text-center font-bold">Crear</th>
                      <th className="p-4 border-b text-center font-bold">Editar</th>
                      <th className="p-4 border-b text-center font-bold">Borrar</th>
                      <th className="p-4 border-b text-center font-bold">Detalle</th>
                    </tr>
                  </thead>
                  <tbody>
                    {matriz.map(permiso => (
                      <tr key={permiso.idModulo} className="border-b hover:bg-slate-50 transition-colors">
                        <td className="p-4 font-bold text-blue-600">{permiso.strNombreModulo}</td>
                        <td className="p-4 text-center"><input type="checkbox" checked={permiso.bitConsulta} onChange={(e) => handleCheckboxChange(permiso.idModulo, 'bitConsulta', e.target.checked)} className="w-5 h-5 accent-blue-600 cursor-pointer" /></td>
                        <td className="p-4 text-center"><input type="checkbox" checked={permiso.bitAgregar} onChange={(e) => handleCheckboxChange(permiso.idModulo, 'bitAgregar', e.target.checked)} className="w-5 h-5 accent-blue-600 cursor-pointer" /></td>
                        <td className="p-4 text-center"><input type="checkbox" checked={permiso.bitEditar} onChange={(e) => handleCheckboxChange(permiso.idModulo, 'bitEditar', e.target.checked)} className="w-5 h-5 accent-blue-600 cursor-pointer" /></td>
                        <td className="p-4 text-center"><input type="checkbox" checked={permiso.bitEliminar} onChange={(e) => handleCheckboxChange(permiso.idModulo, 'bitEliminar', e.target.checked)} className="w-5 h-5 accent-blue-600 cursor-pointer" /></td>
                        <td className="p-4 text-center"><input type="checkbox" checked={permiso.bitDetalle} onChange={(e) => handleCheckboxChange(permiso.idModulo, 'bitDetalle', e.target.checked)} className="w-5 h-5 accent-blue-600 cursor-pointer" /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-6 text-right">
                <button 
                  onClick={handleGuardar} 
                  disabled={procesando}
                  className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-8 rounded-lg shadow-lg disabled:opacity-50 transition-colors"
                >
                  {procesando ? 'Guardando...' : 'Actualizar Matriz de Seguridad'}
                </button>
              </div>
            </div>
          ) : (
            <div className="border-2 border-dashed border-slate-300 rounded-xl text-center py-12 text-slate-500 bg-slate-50 animate-in fade-in">
              <p className="font-bold">Seleccione un perfil arriba para cargar sus permisos actuales.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}