"use client";
import { useActionState } from "react";
import { loginAction } from "@/actions/authActions";

export default function LoginPage() {
  // useActionState es el hook moderno de React 19 para manejar formularios
  const [state, formAction, isPending] = useActionState(loginAction, null);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <div className="w-full max-w-md p-8 bg-gray-800 shadow-2xl rounded-xl border border-gray-700">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-100 to-gray-300 bg-clip-text text-transparent">
            SISTEMA CORPORATIVO
          </h1>
          <p className="text-gray-400 text-sm mt-2">Panel de Gestión Administrativa</p>
        </div>

        <form action={formAction} className="space-y-6">
          {state?.error && (
            <div className="p-3 text-sm text-red-400 bg-red-950/50 rounded-lg border border-red-800 backdrop-blur-sm">
              {state.error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase mb-2 tracking-wide">
              Email
            </label>
            <input
              name="email"
              type="email"
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent outline-none transition-all text-white placeholder-gray-400"
              placeholder="admin@empresa.com"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase mb-2 tracking-wide">
              Contraseña
            </label>
            <input
              name="password"
              type="password"
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent outline-none transition-all text-white placeholder-gray-400"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full py-3 px-4 bg-gray-700 hover:bg-gray-600 text-white font-bold rounded-lg shadow-lg transition-all duration-200 disabled:bg-gray-800 disabled:text-gray-500 disabled:cursor-not-allowed border border-gray-600"
          >
            {isPending ? "Validando..." : "Entrar al panel"}
          </button>
        </form>
      </div>
    </div>
  );
}