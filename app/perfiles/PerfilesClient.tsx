"use client";
import { useState, useMemo, useRef } from "react";
// Ya no importamos savePerfilAction de authActions, usaremos Fetch API

export default function PerfilesClient({ perfilesIniciales, permisos }: any) {
  const [perfiles, setPerfiles] = useState(perfilesIniciales || []);
  const [filtro, setFiltro] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editando, setEditando] = useState({ id: 0, strNombrePerfil: "", bitAdministrador: false });
  const [procesando, setProcesando] = useState(false);

  // --- 1. OBJETO DOM PARA NOTIFICACIONES ---
  const notificadorRef = useRef<HTMLDivElement>(null);

  const mostrarNotificacionDOM = (mensaje: string, tipo: "success" | "error") => {
    const el = notificadorRef.current;
    if (el) {
      el.innerText = mensaje;
      // Manipulamos las clases CSS en tiempo real con el DOM
      el.className = `fixed top-20 right-5 z-[100] p-4 rounded-lg shadow-xl text-white font-bold transition-opacity duration-500 ${
        tipo === "success" ? "bg-green-500" : "bg-red-500"
      }`;
      el.style.opacity = "1";
      
      // Lo desaparecemos a los 3 segundos
      setTimeout(() => { el.style.opacity = "0"; }, 3000);
    }
  };

  const filtrados = useMemo(() => {
    return perfiles.filter((p: any) => 
      p.strNombrePerfil.toLowerCase().includes(filtro.toLowerCase())
    );
  }, [filtro, perfiles]);

  // --- 2. FETCH API PARA GUARDAR ---
  const handleSave = async () => {
    setProcesando(true);
    try {
      // Enviamos los datos a la nueva API
      const response = await fetch("/api/perfiles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editando),
      });

      if (response.ok) {
        mostrarNotificacionDOM("¡Perfil guardado correctamente!", "success");
        
        // Recargamos silenciosamente los datos (GET) sin que la pantalla parpadee
        const resGet = await fetch("/api/perfiles");
        const nuevosPerfiles = await resGet.json();
        setPerfiles(nuevosPerfiles);
        
        setModalOpen(false);
      } else {
        const dataError = await response.json();
        mostrarNotificacionDOM(dataError.error || "Error al guardar el perfil", "error");
      }
    } catch (error) {
      mostrarNotificacionDOM("Error de red al conectar con la API", "error");
    } finally {
      setProcesando(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 relative">
      
      {/* CONTENEDOR CONTROLADO POR EL DOM DIRECTAMENTE */}
      <div ref={notificadorRef} style={{ opacity: 0 }} className="pointer-events-none"></div>

      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-800">Gestión de Perfiles</h1>
        
        {permisos.bitAgregar && (
          <button onClick={() => { setEditando({id: 0, strNombrePerfil: "", bitAdministrador: false}); setModalOpen(true); }}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg hover:bg-blue-700 transition-colors">
            + Nuevo Perfil
          </button>
        )}
      </div>

      <input 
        type="text" placeholder="Buscar perfil..." 
        className="w-full p-3 border rounded-lg shadow-sm outline-none focus:ring-2 focus:ring-blue-500"
        onChange={(e) => setFiltro(e.target.value)}
      />

      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-800 text-white">
            <tr>
              <th className="p-4">Perfil</th>
              <th className="p-4 text-center">Admin</th>
              <th className="p-4 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtrados.map((p: any) => (
              <tr key={p.id} className="border-b hover:bg-slate-50 transition-all">
                <td className="p-4 font-medium">{p.strNombrePerfil}</td>
                <td className="p-4 text-center">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${p.bitAdministrador ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                    {p.bitAdministrador ? 'SÍ' : 'NO'}
                  </span>
                </td>
                <td className="p-4 text-center">
                  {permisos.bitEditar ? (
                    <button onClick={() => { setEditando(p); setModalOpen(true); }} 
                            className="text-blue-600 font-bold hover:underline">Editar</button>
                  ) : (
                    <span className="text-slate-400 text-xs italic">Lectura</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center backdrop-blur-sm p-4 z-50">
          <div className="bg-white p-6 rounded-2xl shadow-2xl w-full max-w-md">
            <h2 className="text-xl font-bold mb-6 text-slate-800">{editando.id === 0 ? 'Crear' : 'Editar'} Perfil</h2>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold uppercase text-slate-500">Nombre</label>
                <input value={editando.strNombrePerfil} className="w-full border p-2 rounded-lg outline-none focus:border-blue-500"
                       onChange={(e) => setEditando({...editando, strNombrePerfil: e.target.value})} />
              </div>
              <label className="flex items-center space-x-3 cursor-pointer p-3 bg-slate-50 rounded-lg">
                <input type="checkbox" checked={editando.bitAdministrador} className="w-5 h-5 accent-blue-600"
                       onChange={(e) => setEditando({...editando, bitAdministrador: e.target.checked})} />
                <span className="text-sm font-bold">¿Es Administrador?</span>
              </label>
              <div className="flex justify-end space-x-3 pt-4 border-t">
                <button onClick={() => setModalOpen(false)} className="text-slate-500 font-bold hover:bg-slate-100 px-4 py-2 rounded-lg">Cancelar</button>
                <button onClick={handleSave} disabled={procesando} className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold disabled:opacity-50 shadow-md">
                  {procesando ? 'Guardando...' : 'Guardar'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}