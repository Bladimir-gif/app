import { NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, Package, UtensilsCrossed, ClipboardList, Users, Ticket, LogOut } from "lucide-react";
import { useAuth } from "../lib/auth";
import Logo from "./Logo";

const items = [
  { to: "/admin", label: "Panel", icon: LayoutDashboard, end: true },
  { to: "/admin/pedidos", label: "Pedidos", icon: ClipboardList, badge: true },
  { to: "/admin/cenas", label: "Menú de Cenas", icon: UtensilsCrossed },
  { to: "/admin/inventario", label: "Inventario", icon: Package },
  { to: "/admin/lealtad", label: "Lealtad", icon: Users },
  { to: "/admin/rifas", label: "Rifas", icon: Ticket },
];

export default function AdminLayout({ children, pendingCount = 0 }) {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  return (
    <div className="min-h-screen bg-leonel-cream flex">
      <aside className="hidden lg:flex w-64 flex-col bg-leonel-ink text-white">
        <div className="p-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="" className="w-10 h-10 rounded-full ring-2 ring-leonel-yellow" />
            <div>
              <div className="font-display font-bold text-base">Panel Leonel</div>
              <div className="text-xs text-white/60">Administración</div>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {items.map((it) => (
            <NavLink
              key={it.to}
              to={it.to}
              end={it.end}
              data-testid={`adminnav-${it.to.split("/").pop() || "panel"}`}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  isActive ? "bg-leonel-blue text-white shadow" : "text-white/75 hover:bg-white/5 hover:text-white"
                }`
              }
            >
              <it.icon size={18} strokeWidth={1.7} />
              <span>{it.label}</span>
              {it.badge && pendingCount > 0 && (
                <span className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-leonel-red px-1.5 text-[11px] font-bold text-white animate-pulse-ring">
                  {pendingCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-white/10">
          <div className="px-3 py-2 text-xs text-white/60 truncate">{user?.email}</div>
          <button
            onClick={async () => { await logout(); nav("/admin/login"); }}
            data-testid="admin-logout-btn"
            className="w-full inline-flex items-center gap-2 px-3 py-2 rounded-md text-sm font-semibold text-white/80 hover:bg-leonel-red hover:text-white transition-colors"
          >
            <LogOut size={16} /> Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="lg:hidden fixed top-0 inset-x-0 z-40 bg-leonel-ink text-white px-4 py-3 flex items-center justify-between">
        <Logo size={32} withText={false} />
        <span className="text-sm font-semibold">Panel Leonel</span>
        <button onClick={async () => { await logout(); nav("/admin/login"); }} className="text-white/80" data-testid="admin-logout-mobile">
          <LogOut size={18} />
        </button>
      </div>

      <main className="flex-1 pt-14 lg:pt-0">
        <div className="p-4 sm:p-6 lg:p-8">{children}</div>
        {/* Mobile bottom nav */}
        <div className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-leonel-line grid grid-cols-6 z-40">
          {items.map((it) => (
            <NavLink
              key={it.to}
              to={it.to}
              end={it.end}
              data-testid={`adminbottom-${it.to.split("/").pop() || "panel"}`}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-2 text-[10px] font-semibold ${
                  isActive ? "text-leonel-blue" : "text-leonel-slate"
                }`
              }
            >
              <it.icon size={18} />
              {it.label.split(" ")[0]}
              {it.badge && pendingCount > 0 && (
                <span className="absolute mt-[-26px] ml-6 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-leonel-red px-1 text-[10px] font-bold text-white">
                  {pendingCount}
                </span>
              )}
            </NavLink>
          ))}
        </div>
        <div className="lg:hidden h-16" />
      </main>
    </div>
  );
}
