import { getSession } from "@/lib/auth";
import { logoutAction } from "@/actions/authActions";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function PrincipalPage() {
  // 1. Leemos el JWT desencriptado
  const session = await getSession();

  // Si alguien se salta el middleware, lo regresamos por seguridad
  if (!session) {
    redirect("/");
  }

  return (
    <div className="space-y-8">
      
      {/* --- BANNER DE BIENVENIDA --- */}
      <div className="bg-gradient-to-r from-gray-800 to-gray-900 rounded-2xl p-8 shadow-xl text-white flex flex-col md:flex-row justify-between items-center gap-6 border border-gray-700">
        <div className="text-center md:text-left">
          <h1 className="text-4xl font-bold mb-2">
            Bienvenido, {session.nombre}
          </h1>
          <p className="text-gray-300 text-lg">
            Panel de control principal del sistema.
          </p>
        </div>
        <div className="bg-gray-700/50 p-4 rounded-xl text-center backdrop-blur-sm border border-gray-600">
          <p className="text-sm font-bold uppercase tracking-wider text-gray-300">Tu Perfil</p>
          <p className="text-2xl font-black text-white">
            {session.isAdmin ? "Administrador" : "Usuario Estándar"}
          </p>
        </div>
      </div>

      {/* --- TARJETAS DE ACCESO RÁPIDO --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Tarjeta Usuarios */}
        <div className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700 hover:shadow-xl transition-shadow duration-300">
          <div className="flex items-center space-x-4 mb-4">
            <div className="bg-gray-700 p-3 rounded-lg text-gray-200">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
            </div>
            <h2 className="text-xl font-bold text-white">Directorio de Usuarios</h2>
          </div>
          <p className="text-gray-400 mb-6">Gestiona los accesos, correos y contraseñas de las personas en el sistema.</p>
          <Link href="/usuarios" className="block w-full text-center bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-200">
            Ir a Usuarios →
          </Link>
        </div>

        {/* Tarjeta Perfiles (Solo visible si tiene permisos, aquí asumimos Admin para el ejemplo) */}
        {session.isAdmin && (
          <div className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700 hover:shadow-xl transition-shadow duration-300">
            <div className="flex items-center space-x-4 mb-4">
              <div className="bg-gray-700 p-3 rounded-lg text-gray-200">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
              </div>
              <h2 className="text-xl font-bold text-white">Control de Perfiles</h2>
            </div>
            <p className="text-gray-400 mb-6">Administra los roles y la matriz de permisos de toda la plataforma.</p>
            <Link href="/perfiles" className="block w-full text-center bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-200">
              Ir a Perfiles →
            </Link>
          </div>
        )}

      </div>

      {/* --- BOTÓN DE SALIDA --- */}
      <div className="flex justify-end pt-8 border-t border-gray-700">
        <form action={logoutAction}>
          <button type="submit" className="flex items-center space-x-2 text-gray-300 hover:text-white bg-gray-800 hover:bg-gray-700 font-bold py-2 px-4 rounded-lg transition-colors duration-200 border border-gray-700">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
            <span>Cerrar Sesión</span>
          </button>
        </form>
      </div>

    </div>
  );
}