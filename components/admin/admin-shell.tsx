"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { logoutAction } from "@/app/admin/login/actions";

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/event", label: "Evento" },
  { href: "/admin/ceremony", label: "Ceremonia" },
  { href: "/admin/reception", label: "Recepcion" },
  { href: "/admin/story", label: "Historia" },
  { href: "/admin/agenda", label: "Agenda" },
  { href: "/admin/dress-code", label: "Vestimenta" },
  { href: "/admin/invitations", label: "Invitaciones" },
];

export function AdminShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const pathname = usePathname();

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col gap-4 px-4 py-4 sm:px-6">
      <section className="rounded-[2rem] bg-[#304233] px-5 py-6 text-white shadow-[0_20px_45px_rgba(48,66,51,0.24)]">
        <p className="text-xs uppercase tracking-[0.24em] text-white/70">Administracion</p>
        <h1 className="font-display mt-2 text-4xl">{title}</h1>
        {subtitle ? <p className="mt-2 text-sm text-white/80">{subtitle}</p> : null}
      </section>

      <nav className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-[1.5rem] section-shell px-4 py-3">
        <div className="flex flex-wrap gap-2">
          {links.map((item) => {
            const isActive = item.href === "/admin"
              ? pathname === "/admin" || pathname === "/admin/"
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-4 py-2 text-sm transition-all ${
                  isActive
                    ? "bg-[#304233] text-white font-bold shadow-md ring-2 ring-[#304233]/15 scale-[1.03]"
                    : "border border-[#7d9b76]/20 bg-white/80 text-[#304233] hover:bg-[#7d9b76]/10 font-medium active:scale-[0.98]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
        <form action={logoutAction} className="flex justify-end">
          <button
            type="submit"
            className="rounded-full border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100 hover:border-red-300 transition-all active:scale-[0.98]"
          >
            Cerrar Sesión
          </button>
        </form>
      </nav>

      {children}
    </main>
  );
}

