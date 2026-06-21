"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/admin/login/actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, undefined);

  return (
    <div className="flex min-h-screen w-full items-center justify-center p-4">
      {/* Background radial gradient */}
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.95),transparent_40%),linear-gradient(135deg,rgba(168,187,163,0.25),rgba(234,216,209,0.35)_45%,rgba(255,253,249,0.9))]" />

      <div className="w-full max-w-md rounded-[2.5rem] bg-white/80 p-8 shadow-[0_20px_50px_rgba(48,66,51,0.12)] backdrop-blur-md border border-[#7d9b76]/10 text-center soft-ring">
        <div className="mb-8">
          <span className="rounded-full bg-[#eef4ec] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#60775c]">
            Acceso Privado
          </span>
          <h1 className="font-display mt-4 text-4xl font-bold text-[#304233]">
            Panel de Control
          </h1>
          <p className="mt-2 text-sm text-[#60775c]">
            Ingresa tus credenciales para administrar la invitación
          </p>
        </div>

        <form action={action} className="space-y-5 text-left">
          {state?.error && (
            <div className="rounded-[1.25rem] bg-red-50 border border-red-100 p-3.5 text-sm font-medium text-red-600 animate-fade-in">
              {state.error}
            </div>
          )}

          <div className="space-y-2">
            <label
              htmlFor="username"
              className="text-xs font-semibold uppercase tracking-[0.15em] text-[#425345] block pl-1"
            >
              Usuario
            </label>
            <input
              id="username"
              name="username"
              type="text"
              required
              className="w-full h-12 px-4 rounded-[1.25rem] border border-[#7d9b76]/20 bg-white/70 text-sm text-[#304233] focus:border-[#7d9b76] focus:ring-2 focus:ring-[#7d9b76]/10 outline-none transition-all"
              placeholder="Ej. admin"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="password"
              className="text-xs font-semibold uppercase tracking-[0.15em] text-[#425345] block pl-1"
            >
              Contraseña
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              className="w-full h-12 px-4 rounded-[1.25rem] border border-[#7d9b76]/20 bg-white/70 text-sm text-[#304233] focus:border-[#7d9b76] focus:ring-2 focus:ring-[#7d9b76]/10 outline-none transition-all"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={pending}
            className="w-full h-14 mt-6 flex items-center justify-center rounded-full bg-[#7d9b76] text-base font-semibold text-white transition-all hover:bg-[#6c8766] active:scale-[0.98] disabled:opacity-50"
          >
            {pending ? "Iniciando sesión..." : "Iniciar Sesión"}
          </button>
        </form>
      </div>
    </div>
  );
}
