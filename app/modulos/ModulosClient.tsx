"use client";
import { useState, useRef } from "react";

export default function ModulosClient({ modulosIniciales }: { modulosIniciales: any[] }) {
  const [modulos, setModulos] = useState(modulosIniciales);
  const [modalOpen, setModalOpen] = useState(false);
  const [editando, setEditando] = useState({ id: 0, strNombreModulo: "" });
  const [procesando, setProcesando] = useState(false);

  // --- OBJETOS DOM ---
  // Usamos una referencia para manipular el contenedor de notificaciones directamente
  const notificadorRef = useRef<HTMLDivElement>(null);

  // Función para manipular el DOM directamente (estilo vanilla JS)
  const mostrarNotificacionDOM = (mensaje: string, tipo: "success" | "error") => {
    const el = notificadorRef.current;
    if (el) {
      el.innerText = mensaje;
      el.className = `p-4 mb-4 rounded-lg text-white font-bold transition-opacity duration-500 ${
        tipo === "success" ? "bg-green-500" : "bg-red-500"
      }`;
      el.style.opacity = "1";
      
      // Desvanecer después de 3 segundos usando el objeto Window
      setTimeout(() => {
        el.style.opacity = "0";
      }, 3000);
    }
  };

  // --- FETCH API ---
  const handleSave = async () => {
    setProcesando(true);
    try {
      // Reemplazamos la Server Action por una petición Fetch manual
      const response = await fetch("/api/modulos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editando),
      });

      if (response.ok) {
        mostrarNotificacionDOM("¡Módulo guardado mediante Fetch!", "success");
        
        // Actualizamos la lista local volviendo a pedir los datos (GET)
        const resGet = await fetch("/api/modulos");
        const nuevosModulos = await resGet.json();
        setModulos(nuevosModulos);
        
        setModalOpen(false);
      } else {
        mostrarNotificacionDOM("Error en la petición Fetch", "error");
      }
    } catch (error) {
      mostrarNotificacionDOM("Error de red", "error");
    } finally {
      setProcesando(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto mt-4 animate-in fade-in duration-500">
      
      {/* Contenedor controlado por DOM directamente */}
      <div ref={notificadorRef} style={{ opacity: 0 }} className="fixed top-20 right-5 z-50"></div>

      <div className="flex justify-between items-center border-b pb-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Gestión de Módulos</h2>
          <p className="text-slate-500 mb-0">Usando Fetch API y Manipulación de DOM.</p>
        </div>
        <button 
          onClick={() => { setEditando({ id: 0, strNombreModulo: "" }); setModalOpen(true); }}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-full shadow-md"
        >
          + Nuevo Módulo
        </button>
      </div>

      <div className="bg-white shadow-sm border border-slate-200 rounded-xl overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50 border-b-2 border-slate-100">
            <tr>
              <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase">Nombre</th>
              <th className="py-4 px-6 text-right text-xs font-bold text-slate-500 uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {modulos.map((mod: any) => (
              <tr key={mod.id} className="border-b hover:bg-blue-50/30">
                <td className="py-3 px-6 font-semibold text-slate-700">{mod.strNombreModulo}</td>
                <td className="py-3 px-6 text-right">
                  <button onClick={() => { setEditando(mod); setModalOpen(true); }} className="text-blue-600 mr-4">Editar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm z-50">
          <div className="bg-white p-6 rounded-2xl shadow-2xl w-full max-w-md">
            <h2 className="text-xl font-bold mb-6 text-slate-800">Configurar Módulo</h2>
            <div className="space-y-4">
              <input 
                autoFocus
                value={editando.strNombreModulo} 
                className="w-full border-2 p-3 rounded-lg outline-none focus:border-blue-500"
                onChange={(e) => setEditando({...editando, strNombreModulo: e.target.value})} 
              />
              <div className="flex justify-end space-x-3">
                <button onClick={() => setModalOpen(false)} className="text-slate-500 font-bold">Cancelar</button>
                <button 
                  onClick={handleSave} 
                  disabled={procesando}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold"
                >
                  {procesando ? 'Enviando Fetch...' : 'Guardar Cambios'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}